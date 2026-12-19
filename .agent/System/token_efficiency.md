# Eficiência de tokens: entrada, navegação e saída

> Política de economia de tokens para agentes (Claude Code, Codex, subagentes).
> Conceitos adaptados de três projetos: **RTK** (compressão da saída de comandos),
> **Graphify** (grafo de código consultável) e **Ponytail** (escrever só o necessário).
> Complementa [context_engineering_principles.md](../Prompts/_meta/context_engineering_principles.md).

O custo de uma sessão vem de três lugares. Cada ferramenta ataca um:

| Camada    | Onde o token vaza                                               | Conceito                                     | Ferramenta               |
| --------- | --------------------------------------------------------------- | -------------------------------------------- | ------------------------ |
| Entrada   | Saída de `git diff`, testes, lint, `ls` lida pelo agente        | Comprimir antes de entrar no contexto        | `rtk` (hook global)      |
| Navegação | `grep` amplo + `Read` de arquivo inteiro para achar uma relação | Consultar um grafo em vez de varrer arquivos | `graphify` (por projeto) |
| Saída     | Código, abstração e prosa que ninguém pediu                     | Menor mudança completa                       | Regra Ponytail (abaixo)  |

E um quarto, que nenhuma das três resolve: **contexto sempre carregado** (`CLAUDE.md`, `AGENTS.md`, regras importadas). Cada byte ali é pago em toda sessão e em todo subagente. Ver [Contexto sempre carregado](#contexto-sempre-carregado).

---

## 1. Entrada: RTK

`rtk` é um proxy de CLI. Um hook `PreToolUse` (matcher `Bash`) reescreve `git status` para `rtk git status`, e o agente lê o resumo.

**Promessas que tornam seguro deixar ligado:** nunca bloqueia (filtro falhou → saída crua, exit code preservado), nunca imprime mais que o comando original, e saída cortada indica onde está a versão completa (`rtk recall <id>`).

| Comando                                      | O que o agente recebe                                 |
| -------------------------------------------- | ----------------------------------------------------- |
| `git log` / `git status` / `git diff --stat` | Uma linha por commit, status compacto, resumo do diff |
| `jest` / `vitest` / `tsc` / `eslint`         | Só falhas, agrupadas por regra/arquivo                |
| `ls` / `tree`                                | Árvore com contagens                                  |
| `grep` / `rg`                                | Agrupado por arquivo, linhas longas cortadas          |

**Lacunas conhecidas:** `nx` / `pnpm nx` passam sem filtro, e é ali que está a saída pesada desta stack. Não troque `nx affected` por runner direto para economizar: delegue a validação ao `qa-runner`, que devolve só as falhas. Um filtro próprio em `filters.toml` (`rtk verify` testa) é o caminho para cobrir `nx`, ainda não criado.

**`git diff` completo não é reescrito** (o wrapper só entrega `--stat`/`--name-only`/`--shortstat`). O RTK corta diff para cerca de 1/4 das linhas, e quem revisa (`code-reviewer`, auditores) precisa do diff inteiro. Para reduzir o diff sem truncar, limite o escopo (`git diff -- <caminho>`). Saída integral de qualquer comando reescrito: `rtk bypass <comando>`; recuperar o que foi cortado: `rtk recall <id>`.

### Instalação (uma vez por máquina)

```bash
scripts/setup-token-tools.sh          # idempotente; --dry-run para só mostrar
```

O que o script faz, e por quê:

- `brew install rtk` e `rtk init -g --agent claude --hook-only`: no Claude Code, só o hook, sem `RTK.md` importado no `CLAUDE.md`
- **Hook atrás de wrapper** (`scripts/rtk-guarded.sh`, copiado para `~/.claude/hooks/` a cada execução do setup). Só são entregues ao RTK comandos de **leitura de uma lista fechada**: `git status|log|show|blame|ls-files`, `git branch` sem flags de escrita, `git diff` de resumo, `ls`, `tree`, `grep`, `rg`, `find` sem `-delete`/`-exec`, `jest`, `vitest`, `tsc`, `eslint` (sem `--fix`, `-u`, `--pre`). Todo segmento de um composto (`&&`, `;`, `|`) precisa estar na lista. Substituição (`$(`, crase), redirecionamento e prefixo `VAR=` bloqueiam. Qualquer outro comando segue **sem reescrita e sem decisão**.
  **Motivo:** o `rtk hook claude` devolve `permissionDecision: "allow"` sempre que os settings têm uma regra `allow` que casa (ex.: `Bash(git *)`), inclusive em compostos como `git status && <deploy>`. A doc do Claude Code diz que um `allow` de hook pode pular o classificador do auto mode. Regras `deny`/`ask` dos settings continuam valendo, mas as travas do auto mode e os hooks com `if:` precisam ver o comando original. Uma lista de termos proibidos foi testada e falhou (`git -C "<dir>" push`, `git -c ... commit`, `git pull --rebase`, tab no lugar de espaço).
- `hooks.exclude_commands` em `config.toml`: camada fraca (compara só o **prefixo** do comando), para o caso de alguém registrar o hook sem o wrapper rodando `rtk init` à mão. Não cobre compostos nem flags.
- **Codex:** `rtk init -g --codex` cria `~/.codex/RTK.md` (~0,5 KB, importado no `AGENTS.md` global) e um hook `rtk hook codex`. No Codex o RTK age só por instrução (o modelo prefixa `rtk`): o hook não devolve nada, então o setup o remove para não deixar aprovação pendente em `/hooks`. O wrapper não se aplica, e a aprovação de comandos fica com a política do próprio Codex.
- `pro_hint = false`, telemetria desligada (padrão)
- **Não** instala pipelines nem `rtk-proxy`: ambos enviam conteúdo a outros modelos, o que é decisão explícita do usuário

### Medir

```bash
rtk gain              # economia acumulada (tokens ≈ bytes/4: percentual confiável, absoluto aproximado)
rtk gain --history    # comandos recentes
rtk discover          # comandos frequentes que ainda passam sem filtro
```

90% a menos de saída de comando **não** é 90% a menos de custo: a saída de comando é só parte dos tokens de entrada.

---

## 2. Navegação: Graphify

`graphify` transforma o código em um grafo (`graphify-out/graph.json`) via tree-sitter, local e sem LLM. O agente consulta relações em dezenas a centenas de tokens, em vez de `grep -rn` + vários `Read`.

### Regra de uso

Se `graphify-out/graph.json` existe no repositório:

| Pergunta                       | Use                                                          | Em vez de                 |
| ------------------------------ | ------------------------------------------------------------ | ------------------------- |
| Onde X é definido?             | `graphify def X`                                             | `grep -rn "class X"`      |
| Quem usa/importa X?            | `graphify explain X --all` ou `graphify importers <arquivo>` | `grep -rn X` + `Read`     |
| Que símbolos tem este arquivo? | `graphify outline <arquivo>`                                 | `Read` do arquivo inteiro |
| Como A chega em B?             | `graphify path "A" "B"`                                      | Ler a cadeia de arquivos  |
| Pergunta ampla                 | `graphify query "<pergunta>" --budget 1500`                  | Explorar pastas           |

**Armadilha Angular/NestJS:** `graphify callers X` registra _chamadas_. Injeção (`inject(X)`, construtor do Nest) não é chamada, então `callers` sub-reporta facades e services. Para dependência por DI, use `explain --all` (arestas `imports`) ou `importers`. Sem `--all`, `explain` mostra só as 20 conexões de maior grau.

O grafo **orienta**, o arquivo **confirma**: depois de localizar, leia só o trecho necessário (`Read` com `offset`/`limit`). Toda aresta tem tag `EXTRACTED` (lida da fonte) ou `INFERRED` (resolvida). Não afirme uma relação `INFERRED` sem conferir.

### Configuração por projeto

```bash
GRAPHIFY_BACKEND=none graphify extract . --code-only --no-viz   # primeira vez
GRAPHIFY_BACKEND=none graphify update .                         # incremental (cache AST)
```

- **`--code-only` + `GRAPHIFY_BACKEND=none` sempre.** Sem isso, o autodetect escolhe um provedor LLM pela API key presente no ambiente e envia documentação do projeto para fora.
- `.graphifyignore` na raiz (modelo no `_base`): exclui `package.json`, lockfiles e gerados. Sem ele, manifestos dominam o resultado de `query`.
- `graphify-out/` fica no `.gitignore` e no `.claudeignore`. O grafo é derivado, é reconstruído em segundos e pesa dezenas de MB.
- Hook `SessionStart` em `.claude/settings.json` roda `graphify update .` em background quando o grafo existe, com lock contra execução simultânea e log em `graphify-out/.refresh.log`. Depois de apagar muito código, o `update` recusa encolher o grafo: rode `GRAPHIFY_FORCE=1 graphify update .`. Não use `graphify hook install` em repositórios com husky: ele grava hooks git próprios.

### O que **não** usar

- `graphify install` global ou `graphify claude install`: injetam seção em `CLAUDE.md` e hook em `Read`/`Bash` de todos os projetos. A regra acima, carregada sob demanda, cumpre o mesmo papel.
- `--strict`: nega `Read` até haver consulta ao grafo, o que quebra subagentes que leem specs.
- MCP hospedado (`api.graphify.com`): envia o código para fora.
- Grafo no `_base`: este repositório é quase só documentação. Para docs, use `Grep` dirigido + `Read` com `offset`/`limit`.

---

## 3. Saída: regra Ponytail (menor mudança completa)

O agente lê o problema por inteiro e depois escolhe o primeiro degrau que resolve **completamente**:

1. **Precisa existir?** Feature, opção ou flexibilidade que ninguém pediu não entra. Cite em uma linha o que foi deixado de fora.
2. **Já existe no código?** Helper, componente, facade, util: use do jeito que o código ao redor usa.
3. **Plataforma ou framework resolve?** Angular, PrimeNG, NestJS, Web API nativa. Componente da casa vence widget nativo.
4. **Dependência já instalada resolve?** Use. Nunca adicione dependência por poucas linhas.
5. **Cabe em uma linha legível?** Uma linha.
6. Senão: o mínimo que funciona, **dentro da arquitetura** (camadas, facade, repository, boundaries Nx).

**Preguiçoso na solução, nunca na mudança:** atualize todos os chamadores, testes, fixtures e exports que a mudança quebra. Em bug fix, ache todos os chamadores (`graphify explain --all`/`importers`, conferidos com `grep -rn`) e corrija a causa uma vez, no código compartilhado.

**Nunca corte:** validação em fronteira de confiança, tratamento de erro que evita perda de dados, segurança, acessibilidade, os 4 estados de UI (carregando/vazio/erro/cheio), nada que o usuário pediu.

**Lógica não trivial deixa um teste** (branch, loop, parser, dinheiro ou segurança), salvo quando o `project_profile.md` do repositório define outra política de testes: vale a do perfil.

**Atalho consciente:** use `// TODO(<ticket>): <limite> — revisar quando <gatilho>`, que é a forma permitida pela [política de comentários](./typescript_clean_code.md). O `shortcut:` do Ponytail não é usado aqui.

**Fim de resposta:** uma ou duas linhas com o que não foi feito ou verificado e o risco que o usuário precisa saber.

**Prosa:** responda com o resultado. Sem repetir o pedido, sem narrar passos que o diff já mostra, sem resumo do que acabou de ser dito.

> O plugin Ponytail (`/plugin install ponytail@ponytail`) não é instalado por padrão: traz prompt sempre ligado e uma faixa própria no terminal. A regra acima é a versão destilada que já chega a todo subagente pelo context pack ([critical_rules](../Prompts/_context/critical_rules.md)).

---

## Contexto sempre carregado

Tudo que é importado em toda sessão compete com o trabalho. Ponytail aplicado à documentação: **remover vence adicionar**.

- **Um arquivo de instrução por agente.** O Claude Code carrega `./CLAUDE.md` **e** `./.claude/CLAUDE.md`. O canônico é `.claude/CLAUDE.md`. O Ruler não gera `CLAUDE.md` na raiz (`[agents.claude] enabled = false` em `.ruler/ruler.toml`). Se houver cópia na raiz, ela duplica milhares de tokens por sessão e diverge com o tempo.
- **`CLAUDE.md` é índice, não manual.** Regras ✅/❌ curtas carregadas sempre; o detalhe fica em `.agent/System/` e é lido sob demanda.
- **`AGENTS.md` aponta, não copia.** Cópias integrais das regras em `AGENTS.md` dobram o custo no Codex.
- **Subagente recebe o context pack** (`.agent/Prompts/_context/`, poucos KB), não o `CLAUDE.md` inteiro colado no prompt.
- **Resultado de subagente volta destilado** (1k–2k tokens), conforme os [princípios de context engineering](../Prompts/_meta/context_engineering_principles.md).

### Migrar um projeto que já usa a base

Use `scripts/propagar-docs.mjs` (ver `scripts/README.md`): ele propaga `.claude/CLAUDE.md`, `.ruler/RULES.md` e `.agent/` com mesclagem de três vias, preservando o que é do projeto. O `sync-context.sh` não serve para isso, porque mantém sem atualizar `.claude/CLAUDE.md`, `.ruler/*` e `AGENTS.md`. O que nenhum dos dois cobre continua manual:

1. Em `.ruler/ruler.toml`: tirar `claude` de `default_agents` e adicionar `[agents.claude]` com `enabled = false`. Mover para fora do repositório o `CLAUDE.md` da raiz gerado pelo Ruler.
2. Em `.claude/CLAUDE.md` e `.ruler/RULES.md`: trocar as seções copiadas de `.agent/System/` (barrel, escopos/libs, matriz, facade, comentários) pelo resumo do `_base`. Manter tudo o que for específico do projeto.
3. `AGENTS.md` grande: deixar só ponteiros para as fontes.
4. Copiar `.graphifyignore`, `.claude/hooks/graphify-refresh.sh`, o hook `SessionStart` e as entradas `graphify-out/` de `.gitignore`/`.claudeignore`.

### Verificar

```bash
wc -c CLAUDE.md .claude/CLAUDE.md AGENTS.md 2>/dev/null   # existe duplicata? qual o tamanho carregado?
rtk gain                                                   # economia de entrada
ls graphify-out/graph.json 2>/dev/null && GRAPHIFY_BACKEND=none graphify update . # grafo presente e atualizado
```

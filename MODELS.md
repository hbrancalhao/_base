# MODELS.md — Modelos, Effort e Orquestração

> **Fonte da verdade** deste repo para *qual modelo* e *qual effort* cada agente, skill e
> comando usa. Mudança de tier acontece AQUI primeiro, depois nos frontmatters de
> `.claude/agents/*.md` e `.claude/skills/*/SKILL.md`.
> Sincronizado com a doc oficial do Claude Code em 2026-08-05
> ([sub-agents](https://code.claude.com/docs/en/sub-agents),
> [skills](https://code.claude.com/docs/en/skills),
> [model-config](https://code.claude.com/docs/en/model-config)).
> Modelos, preços e effort conferidos em 2026-12-07 na doc da API
> ([effort](https://platform.claude.com/docs/en/build-with-claude/effort),
> [models overview](https://platform.claude.com/docs/en/models/overview)).

---

## 1. Duas dimensões, dois diagnósticos

| Dimensão | O que controla | Onde se ajusta |
|---|---|---|
| **`model`** | *Capacidade*: quanto o modelo sabe e consegue raciocinar | frontmatter de agent **e de skill**, `model` no spawn, `/model`, env |
| **`effort`** | *Quanto trabalho*: arquivos lidos, verificações feitas, se termina a tarefa | frontmatter de agent **e de skill**, `/effort`, `--effort`, `effortLevel`, env |

Quando algo falha, a pergunta é uma só: **não sabia o bastante (model) ou não se esforçou o
bastante (effort)?**

- Pulou arquivos, não rodou teste, abandonou no meio → **sobe effort**, mesmo modelo.
- Errou por não entender o domínio, o trade-off ou o bug sutil → **sobe model**.
- Ficou perdido com contexto ruim → **conserta o prompt/contexto antes**; nem model nem effort resolvem.

Subir effort no mesmo tier custa menos que trocar de tier. Escale nessa ordem.

---

## 2. A pirâmide (função → model + effort)

| Tier | Função | `model` | `effort` padrão | Quando |
|---|---|---|---|---|
| 👑 T1 | **Decidir** — sessão lead | `opus` + advisor `fable` | `high` | Sessão lead |
| 👑 T1 | **Planejar e sintetizar** — PRD, orquestração | `fable` | `high` | `orchestrator`, `prd-writer` |
| 👑 T1-gate | **Aprovar** — gate de qualidade antes do merge | `opus` | `xhigh` | Code review de merge |
| 🧠 T2 | **Investigar** — root cause, auditoria, análise adversarial | `opus` | `xhigh` | Bug investigation, security/perf/arch audit, pentest |
| ⚙️ T3 | **Executar** — implementa o que já foi decidido | `sonnet` | `high` | Implementação de spec, testes, migração, docs |
| 🔧 T4 | **Mecânico** — roda comando, formata, coleta | `haiku` | *(não declarado; vale o `high` do projeto)* | Pipeline CI local, git, generators, greps em massa |

**Regra de decisão** — aplique a cada etapa antes de escolher:

```
DECIDE na sessão lead?                        → T1  opus + high (advisor fable)
PLANEJA ou SINTETIZA coleta de subagentes?    → T1  fable + high
APROVA qualidade no gate final?               → T1-gate  opus + xhigh
Exige INVESTIGAÇÃO profunda / adversarial?    → T2  opus  + xhigh
EXECUTA instrução já decidida (spec/padrão)?  → T3  sonnet + high
É MECÂNICO (rodar, formatar, contar)?         → T4  haiku (sem effort declarado)
```

Na dúvida entre dois tiers: escolha o mais barato e ponha um gate no tier acima
(`qa-runner` em T4 roda; `code-reviewer` em T1 aprova).

**Por que auditoria é `xhigh` e implementação é `high`:** effort não é "pensar mais", é
*trabalhar mais* — quantos arquivos o agente abre antes de concluir. Auditoria é
recall-bound (um falso-negativo passa direto para produção); implementação é dirigida por
uma spec que já delimita o escopo.

### 2.1 Advisor: por que o lead é Opus e não Fable

O Opus 5.5 custa metade do Fable 5.2 por token, é o ponto de partida que a Anthropic recomenda para a maioria das cargas, e o Fable tem cota semanal própria. O lead é quem mais consome tokens (lê, delega, consolida), então rodá-lo em Fable gasta a cota cara em trabalho de coordenação.

Configuração (`.claude/settings.json`): `"model": "opus"`, `"effortLevel": "high"`, `"advisorModel": "fable"`. O advisor recebe a sessão inteira a cada consulta e devolve orientação; o Opus aplica. Consultas:

- antes de fechar plano que toca ≥ 3 libs ou muda arquitetura;
- quando o mesmo erro aparece pela segunda vez;
- antes de declarar concluída uma tarefa longa.

Custo: cada consulta relê a conversa inteira em tarifa Fable. Em sessão longa, compacte antes de consultar.

**Fable é exclusivo para planejar e sintetizar** o que outros subagentes coletaram: `orchestrator`, `prd-writer` e o advisor da sessão lead. Nada de revisão em Fable: o gate final (`code-reviewer`) roda `opus` + `xhigh`.

**`max` não entra como padrão**: ganho marginal com propensão a overthinking. Use pontual,
numa chamada específica, quando `xhigh` comprovadamente não fechou a tarefa.

### 2.2 Cota semanal do Fable no planejamento

`prd-writer` e `orchestrator` começam em `fable` + `high` pelo frontmatter. O comando
`/orchestrate` roda na sessão lead (Opus) e delega as PRDs ao `prd-writer`. O agente
`orchestrator` usa Fable quando chamado diretamente.

Se o runtime ou o painel de uso confirmar que **a cota semanal do Fable se esgotou**,
o lead registra o motivo e reenvia só a etapa interrompida. Faça uma nova chamada
da ferramenta `Agent` com o mesmo `subagent_type` (`prd-writer` ou `orchestrator`),
`model: opus` e `effort: high`. Reenvie o prompt original e acrescente o estado da etapa:
IDs e descrições das tasks, análises concluídas, feedback e caminhos dos artefatos
existentes, quando houver. Aproveite o trabalho já concluído e retome a partir dele.
Se a sessão inteira rodava com `--agent`, encerre-a e retome da mesma worktree com
`claude --resume <id-da-sessão> --agent <nome> --model opus --effort high`. No próximo
turno, peça para continuar a etapa pendente. Para trabalho novo, use Fable por padrão
e aplique a contingência enquanto houver evidência de que a cota segue esgotada.

Um HTTP 429 genérico, indisponibilidade, erro de configuração ou recusa de segurança
fica no tratamento de erro original. O `fallbackModel` do Claude Code não é acionado
por rate limits. O override de `effort` por chamada requer Claude Code v2.1.292 ou
posterior. Confira o modelo e o effort do subagente em `/tasks`.
[Fallback no Claude Code](https://code.claude.com/docs/en/model-config#fallback-model-chains) ·
[Modelo por chamada](https://code.claude.com/docs/en/sub-agents#choose-a-model) ·
[Effort por chamada](https://code.claude.com/docs/en/sub-agents#choose-an-effort-level) ·
[Retomada da sessão](https://code.claude.com/docs/en/model-config#which-model-a-resumed-session-uses).

---

## 3. Onde cada campo existe (e o que ele NÃO faz)

### Agente — `.claude/agents/<nome>.md`

```yaml
---
name: bug-investigator
description: >
  Quando o Claude deve delegar para este agente.
tools: Read, Glob, Grep, Bash      # superfície mínima
model: opus                        # fable | opus | sonnet | haiku | ID completo | inherit
effort: xhigh                      # low | medium | high | xhigh | max
permissionMode: default            # ou acceptEdits quando edita/commita
maxTurns: 25
memory: project
---
```

Outros campos aceitos: `disallowedTools`, `skills` (preload de conteúdo de skill no
startup), `mcpServers`, `hooks`, `background`, `isolation: worktree`, `color`,
`initialPrompt`.

### Skill — `.claude/skills/<nome>/SKILL.md`

```yaml
---
name: security-auditor
description: |
  O que faz + TRIGGERS.
model: opus        # ⚠️ vale pelo RESTO DO TURNO, não só enquanto a skill "roda"
effort: xhigh      # sobrescreve o effort da sessão enquanto a skill está ativa
---
```

Outros campos: `when_to_use`, `arguments`, `argument-hint`, `allowed-tools` (pré-aprovação
por turno), `disallowed-tools`, `disable-model-invocation`, `user-invocable`, `paths`,
`hooks`, `context: fork` + `agent:` + `background:`.

> **Correção de um erro comum:** skills **têm** `model:` e `effort:` próprios. Não é
> preciso "promover a skill a agente" só para fixar o tier. Promova a agente quando quiser
> **isolar o contexto** (janela própria, `tools` restrito, `maxTurns`, `memory`) — não pelo
> modelo.

### Isolar uma skill em subagente

```yaml
---
name: arch-doctor
description: Auditoria profunda de arquitetura
context: fork          # a skill vira o prompt de um subagente
agent: architecture-reviewer   # o AGENTE define model, tools e permissões do fork
background: false      # espere o resultado no mesmo turno
---
```

Com `context: fork` quem manda em model/tools/permissões é o `agent:`. Sem `agent:`, cai em
`general-purpose` (que herda o modelo da sessão — ou seja, **não economiza nada**).

---

## 4. Precedência (a parte em que se erra)

**Model de subagente** — vence o primeiro que existir:

1. `model` passado na chamada da ferramenta `Agent`
2. `model:` do frontmatter do agente
3. `CLAUDE_CODE_SUBAGENT_MODEL` (env)
4. Modelo da sessão principal

`CLAUDE_CODE_SUBAGENT_MODEL_FORCE=1` aplica o modelo global antes dessa lista.

**Effort de subagente** — vence o primeiro que existir:

1. `CLAUDE_CODE_EFFORT_LEVEL` (env)
2. `effort` passado na chamada da ferramenta `Agent`
3. `effort:` no frontmatter do agente
4. Effort herdado ou default do modelo, conforme as [regras do Claude Code](https://code.claude.com/docs/en/sub-agents#when-a-subagent-has-no-effort-field-or-parameter)

**Níveis por modelo:** Fable 5.2/5.1/5, Opus 5.5/5, Sonnet 5.5/5, Haiku 5.5, Opus 4.8/4.7 → `low`…`max`. O default muda conforme o canal: na API, `high` na maioria e `medium` no Opus 5.5 e no Haiku 5.5; no Claude Code, `medium` em Fable 5.2, Opus 5.5, Sonnet 5.5 e Haiku 5.5. Por isso o projeto fixa `effortLevel: high`, que vale como default para todos os modelos.
Opus 4.6 / Sonnet 4.6 → sem `xhigh`. Nível não suportado cai para o maior nível abaixo dele.

**Haiku 5.5** (recomendação oficial): `medium` na maior parte do trabalho, `low` para volume
simples, `high` para agentes longos e seguimento estrito de instruções. Agentes/skills T4 aqui
não declaram `effort`, então neste repo vale o `high` do projeto, não o `medium` do modelo.

**`xhigh`** é indicado pela Anthropic para tarefas de agente longas (mais de 30 min).

### Modelos atuais

| Modelo | ID | Preço por MTok (entrada/saída) | Thinking |
|---|---|---|---|
| Claude Fable 5.2 | `claude-fable-5-2` | $8 / $40 | adaptativo, sempre ativo |
| Claude Opus 5.5 | `claude-opus-5-5` | $4 / $20 | adaptativo, sempre ativo |
| Claude Sonnet 5.5 | `claude-sonnet-5-5` | $2 / $10 | adaptativo |
| Claude Haiku 5.5 | `claude-haiku-5-5` | a partir de $0,10 / $0,50 | adaptativo |

Todos têm 1M de contexto e 128K de saída.

---

## 5. Armadilhas

1. **`general-purpose` + "leia a definição em `.claude/agents/x.md`"** — não aplica `model`,
   `effort`, `tools`, `permissionMode` nem `maxTurns` do agente. Spawne sempre pelo
   `subagent_type` real.
2. **`model:` em skill vale o turno inteiro.** Uma skill T4 invocada no meio de um turno
   caro rebaixa o *resto* do turno. Regra prática: **downgrade** (haiku/sonnet) só quando a
   skill É o turno (`/qa-runner` disparado direto); dentro de um fluxo maior, use o
   **agente** correspondente ou `context: fork`. **Upgrade** (opus) inline é seguro —
   custa mais, não piora. `fable` não vai em skill: é só planejamento e síntese (§2.1).
3. **`disable-model-invocation: true` bloqueia o preload** da skill via campo `skills:` de
   um agente. Não marque skills que servem de material de referência.
4. **`ultracode` não é nível de effort** — é setting de sessão (`xhigh` + orquestração de
   workflows). Não vale em frontmatter nem em `effortLevel`.
5. **`ultrathink`** dentro do conteúdo da skill pede raciocínio profundo pontual sem mexer
   no effort da sessão. "think hard"/"think more" não fazem nada.
6. **Effort não é comparável entre modelos** — a escala é calibrada por modelo. `high` no
   sonnet ≠ `high` no opus.

---

## 6. Agentes deste repo (`.claude/agents/`)

| Agente | Tier | `model` | `effort` | Papel | Por quê |
|---|---|---|---|---|---|
| `code-reviewer` | 👑 T1-gate | `opus` | `xhigh` | Gate final de qualidade sobre o diff | Último ponto antes do merge; recall importa mais que custo |
| `orchestrator` | 👑 T1 | `fable` | `high` | Team lead multi-task: classifica, dispatcha, coordena o ciclo | Planeja o trabalho e sintetiza o retorno dos analistas; erro aqui multiplica downstream |
| `prd-writer` | 👑 T1 | `fable` | `high` | PRD legível por dev — artefato que o humano aprova | Sintetiza as análises coletadas; ambiguidade na PRD vira retrabalho em spec + implementação |
| `architecture-reviewer` | 🧠 T2 | `opus` | `xhigh` | Tradeoffs, confiabilidade, contingência (DR) | Julgamento adversarial sobre desenho, não checklist |
| `bug-investigator` | 🧠 T2 | `opus` | `xhigh` | Causa raiz (GATHER→TRACE), fluxo de dados | Hipótese + refutação; precisa varrer muito arquivo (effort alto) |
| `enhancement-analyst` | 🧠 T2 | `opus` | `high` | Impacto de melhoria contra a base de regras de negócio | Análise de impacto com contexto de domínio |
| `pentester` | 🧠 T2 | `opus` | `xhigh` | Red team OWASP (web/api/mobile/supply-chain) | Adversarial por definição; recall é o produto |
| `performance-auditor` | 🧠 T2 | `opus` | `xhigh` | N+1, race conditions, memory leaks | Detecção depende de rastrear caminhos, não de ler um arquivo |
| `security-auditor` | 🧠 T2 | `opus` | `xhigh` | SAST, secret scan, SCA, pinagem | Falso-negativo é caro; effort alto = mais cobertura |
| `implementer` | ⚙️ T3 | `sonnet` | `high` | Implementa UMA spec end-to-end (teammate) | Segue spec já decidida; sonnet entrega no orçamento certo |
| `spec-writer` | 🧠 T2 | `opus` | `high` | Converte PRD aprovada em spec executável | A spec decide o que o executor faz: erro aqui vira retrabalho barato só na aparência (decisão do dono, 2026-12-18) |
| `qa-runner` | 🔧 T4 | `haiku` | — | Roda lint/test/build e reporta — nunca corrige | Roda comando e extrai falha — zero julgamento |

Spawne pelo `subagent_type` e use o frontmatter por padrão. Passe `model` explicitamente
para a contingência da [cota semanal do Fable](#22-cota-semanal-do-fable-no-planejamento)
ou para downgrade consciente em sub-tarefa mecânica.

### 6.1 Mão de obra no Antigravity (worker Orca)

Decisão do dono, 2026-12-18. Quando o executor roda como **worker Orca** (sessão própria em
worktree, e não como subagente dentro da sessão), ele inicia no Antigravity com Gemini 4, para
poupar a cota da Anthropic. Subagentes nativos dentro de uma sessão Claude seguem a tabela §6/§7.

**O Antigravity só faz o braçal.** Jamais roda plano, spec, debugger, investigação ou gate.
Nunca `--agent antigravity` com `--model claude-*`: Claude dentro do Antigravity consome a cota
rápido demais. Plano e orquestração ficam em Fable, a spec em Opus `high`, a investigação e a
as exceções de alto risco abaixo em Opus e o gate em Opus `xhigh`.

| Trabalho (depois da spec) | Agente equivalente | Worker Orca |
|---|---|---|
| Mecânico: scaffold, docs, imports, config pontual, bump | `domain-scaffolder`, `docs-writer`, `import-fixer` | `--agent antigravity --model gemini-4-neon-low` |
| Simples: 1 lib, causa conhecida, spec óbvia | `coder`, `test-writer`, `implementer` | `--agent antigravity --model gemini-4-neon-medium` |
| Médio: 2–3 libs, teste novo, e2e, migração mecânica | `implementer`, `e2e-tester`, `migration-assistant` | `--agent antigravity --model gemini-4-neon-high` |
| Investigação de causa | `bug-investigator` | Claude, `opus` `high` (`xhigh` após falha) |
| Alta com spec executável do Opus (arquivos, ações, aceite, gate) | `implementer` | `--agent antigravity --model gemini-4-neon-high` + gate `code-reviewer` Opus `xhigh` |
| Exceções: decisão aberta, P0/hotfix em produção, segredo, pagamento real, migration destrutiva sobre dado de produção, falha em `neon-high` e `carbon-high` | `implementer` | Claude, `opus` `xhigh` + gate `code-reviewer` |

**Classifique pela spec, não pela feature** (dono, 2026-12-18). A complexidade da feature fica
na spec do Opus; executá-la é braçal. Testes, docs e e2e da mesma spec vão ao Antigravity mesmo
quando o implementer fica em Claude.

O effort vai no id do modelo (`agy models`). Se o `worker-start` recusar `--effort` com
`antigravity`, omita-o.

**Por que Neon e não Hydrogen.** No Terminal-Bench 4.1 da Vals (mesmo harness para todos,
dez/2026), o Neon fez 63,6% a $6,42 por teste, empatado com o Claude Sonnet 5.5 (63,6% a $10,75).
O Hydrogen fez 53,5% a $7,56: pontua menos e custa mais por tarefa que o Neon, apesar do preço de
lista ser metade, porque gasta mais tokens. Hydrogen fica fora até um teste no nosso fluxo provar
o contrário. Ressalvas: o harness muda muito o resultado e o Antigravity não publica a cota do
plano (janela de 5 h com teto semanal). Meça com `/usage` e `/credits`.

**Escalada no Antigravity:** trabalho devolvido ruim duas vezes sobe `neon-low` → `neon-medium`
→ `neon-high` → `gemini-4-carbon-high`. Se ainda falhar, ou se o trabalho exigir decisão, sai do
Antigravity para Claude. Registre o motivo.

**O Antigravity não executa os hooks do Claude Code nem lê `.claude/skills`.** A spec do worker
manda ler `AGENTS.md` e `.agent`, repete a proibição de `--no-verify` e copia as regras do repo
que importam. Os hooks do Git continuam valendo.

---

## 7. Skills deste repo (`.claude/skills/`)

| Skill | Tier | `model` | `effort` | O que faz | Por quê |
|---|---|---|---|---|---|
| `code-reviewer` | 👑 T1-gate | `opus` | `xhigh` | Checklist de review de diff | Fonte do checklist do gate final |
| `arch-doctor` | 🧠 T2 | `opus` | `xhigh` | Auditoria profunda contra a base de arquitetura (19 docs) | Julgamento sobre compliance de camadas — recall-bound |
| `architecture-reviewer` | 🧠 T2 | `opus` | `xhigh` | Review de decisão arquitetural (tradeoff, DR) | Mesma classe de julgamento do agente homônimo |
| `debugger` | 🧠 T2 | `opus` | `xhigh` | Investigação exploratória de bug | Root cause = hipótese + refutação |
| `pattern-advisor` | 🧠 T2 | `opus` | `high` | Recomenda padrão do catálogo | Escolha errada de padrão custa caro downstream |
| `pentest-backend-nestjs` | 🧠 T2 | `opus` | `xhigh` | OWASP API Top 10 no backend | Adversarial, recall-bound |
| `pentest-mobile-react-native` | 🧠 T2 | `opus` | `xhigh` | OWASP MASVS / Mobile Top 10 | Adversarial, recall-bound |
| `pentest-supply-chain` | 🧠 T2 | `opus` | `xhigh` | SCA/CVE, CI/CD, Docker, SBOM | Adversarial, recall-bound |
| `pentest-web-angular` | 🧠 T2 | `opus` | `xhigh` | OWASP Top 10 Web, DOM security | Adversarial, recall-bound |
| `performance-auditor` | 🧠 T2 | `opus` | `xhigh` | N+1, race, leak | Detecção depende de rastrear caminhos |
| `security-auditor` | 🧠 T2 | `opus` | `xhigh` | SAST, secrets, SCA | Falso-negativo é caro |
| `arch-validator` | ⚙️ T3 | `sonnet` | `low` | Valida tags, boundaries e matriz de dependências via Nx | Checagem determinística contra regra escrita |
| `coder` | ⚙️ T3 | `sonnet` | `high` | Gera/refatora código seguindo padrões definidos | Execução a partir de padrão já decidido |
| `docs-writer` | ⚙️ T3 | `sonnet` | `medium` | Documenta decisão já tomada | Redação, não decisão |
| `domain-scaffolder` | ⚙️ T3 | `sonnet` | `low` | Vertical slice completo (domain→feature) | Boilerplate determinístico com tags/paths |
| `e2e-tester` | ⚙️ T3 | `sonnet` | `high` | Teste E2E em browser real | Fluxo longo, muitos passos, precisa persistir |
| `migration-assistant` | ⚙️ T3 | `sonnet` | `high` | Migra padrão legado → moderno | Execução mecânica com armadilhas semânticas |
| `test-writer` | ⚙️ T3 | `sonnet` | `high` | Testes unitários a partir de spec | Execução |
| `type-safety-auditor` | ⚙️ T3 | `sonnet` | `medium` | Varre `any`, generics ausentes, casts | Varredura por padrão + recomendação simples |
| `explorer` | 🔧 T4 | `haiku` | — | Mapeia estrutura/implementações | Busca mecânica — prefira o agente `Explore` |
| `git-operator` | 🔧 T4 | `haiku` | — | Diff, status, commit convencional | Operação de toolchain |
| `import-fixer` | 🔧 T4 | `haiku` | — | Ordem de imports e barrels | Transformação por regra fixa |
| `nx-operator` | 🔧 T4 | `haiku` | — | Generators, affected, graph | Wrapper de CLI |
| `qa-runner` | 🔧 T4 | `haiku` | — | Pipeline lint/test/build | Mecânico puro |

### Skill ou agente? (estas têm par)

`architecture-reviewer` → `architecture-reviewer`, `code-reviewer` → `code-reviewer`, `coder` → `implementer`, `debugger` → `bug-investigator`, `pentest-backend-nestjs` → `pentester`, `pentest-mobile-react-native` → `pentester`, `pentest-supply-chain` → `pentester`, `pentest-web-angular` → `pentester`, `performance-auditor` → `performance-auditor`, `qa-runner` → `qa-runner`, `security-auditor` → `security-auditor`, `test-writer` → `implementer`

| Você quer | Use |
|---|---|
| Rodar isso **como o turno inteiro** (`/nome`, resultado direto na conversa) | a **skill** |
| Uma **etapa dentro de um fluxo** (`/task`, `/validate`, `/audit-report`) | o **agente** — janela de contexto própria, `tools` restrito, `maxTurns`, `memory`, e sem contaminar o modelo do turno |
| Material de referência dentro de outro agente | preload via campo `skills:` do agente |

O conteúdo (checklist, comandos, formato de output) mora na `SKILL.md`; o agente referencia, não duplica.

---

## 8. Roteamento por comando (`.claude/commands/`)

| Comando | Executor(es) | Tier | Gate final |
|---|---|---|---|
| `/plan` | `bug-investigator` ou `enhancement-analyst` → `prd-writer` | T2 xhigh → T1 high | humano aprova a PRD |
| `/orchestrate` | lead (Opus) → analistas em paralelo → `prd-writer` | T1 → T2 → T1 | humano aprova as PRDs |
| `/spec` | `spec-writer` | T2 opus high | lead revisa cada spec |
| `/task` | `implementer` → `qa-runner` (sempre) → revisão do lead (diff ≤ ~300 linhas em `origin/[base]...HEAD`) ou `code-reviewer` (diff maior) | T3 → T4 → T1 (lead) ou T1 xhigh | review do diff |
| `/task-team` | `implementer` × N (worktree) → `qa-runner` → `code-reviewer` | T3 → T4 → T1 | integração do sprint |
| `/review` | `code-reviewer` | T1 xhigh | — |
| `/validate` | `qa-runner` → `code-reviewer` → `arch-validator` | T4 → T1 → T3 low | consolidação |
| `/audit-report` | `performance-auditor` + `security-auditor` + `architecture-reviewer` (fan-out) | T2 xhigh | lead consolida |
| `/pentest` | `pentester` (+ skills `pentest-*`) | T2 xhigh | relatório com PoC e CVSS |
| `/debug` | `bug-investigator` | T2 xhigh | hipótese confirmada com evidência |
| `/arch-audit` | skill `arch-doctor` | T2 xhigh | score + plano de correção |
| `/type-audit` | skill `type-safety-auditor` | T3 medium | lista priorizada |
| `/commit` | skill `git-operator` | T4 | — |
| `/scaffold` | skill `domain-scaffolder` | T3 low | `qa-runner` valida o build |
| `/fix-imports` | skill `import-fixer` | T4 | lint |
| `/migrate` | skill `migration-assistant` | T3 high | `qa-runner` → `code-reviewer` |
| `/e2e` | skill `e2e-tester` | T3 high | — |
| `/affected` | skill `nx-operator` | T4 | — |
| `/suggest-pattern` | skill `pattern-advisor` | T2 high | — |

Sem rota fixa (rodam no lead ou delegam conforme o caso): `/pr`, `/update_docs`.

---

## 9. Fan-out, team e escalação

| Situação | Padrão |
|---|---|
| N análises read-only independentes | **Fan-out**: N spawns em UMA mensagem, sem coordenação |
| N specs a implementar, com ou sem dependência | **Team**: teammates `implementer` + task list compartilhada + `isolation: worktree`; dependência via `blockedBy` |
| 1 unidade de trabalho | **Agente único** do tier certo, sem overhead |
| Qualquer implementação concluída | **Gate obrigatório**: `qa-runner` (T4) → `code-reviewer` (T1); no `/task`, diff ≤ ~300 linhas (`origin/[base]...HEAD`) é revisado pelo lead (decisão do mantenedor), com o `qa-runner` rodando sempre |

**Escalação** — o agente falhou 2× na mesma etapa:

1. Primeiro **sobe o effort** um nível no mesmo model (T3 `high`→`xhigh`).
2. Só então **sobe um tier** de model, reenviando a tarefa com o histórico do erro anexado.
3. Nunca escale silenciosamente: registre o motivo na task (`TaskUpdate`) ou no resumo.
4. Nunca comece um tier acima "por garantia" — o gate no tier superior existe para isso.
5. Worker no Antigravity escala pela trilha do §6.1 (Neon → Carbon → Claude).

## 10. Contrato de spawn

1. **`subagent_type` real** — nunca `general-purpose` para agente que existe.
2. **Contexto pleno** — o subagente não vê a conversa. Injete a task/spec/análise na íntegra
   + o context pack em UM batch: `.agent/Prompts/_context/tech_stack.md`,
   `critical_rules.md`, `doc_references.md`. Arquivos do repo vão por path, não colados.
3. **Concisão no retorno** — termine o prompt com *"Retorne SOMENTE o bloco estruturado da
   sua diretiva — sem preâmbulo, sem repetir o input."*

## 11. Manutenção

- [ ] Novo agente → `model:` + `effort:` explícitos no frontmatter e linha na tabela §6.
- [ ] Nova skill → `model:` + `effort:` explícitos e linha na tabela §7.
- [ ] Novo command → linha na tabela §8 (roteamento) com executores, tiers e gate final.
- [ ] `grep -rn "subagent_type: general-purpose" .claude/commands/` deve voltar vazio (só é aceitável para skill sem agente próprio, e aí com `model`/`effort` explícitos no spawn).
- [ ] Agente/skill com `model: haiku` **não** declara `effort` (convenção do repo, não limitação do modelo).

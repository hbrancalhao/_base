# Eficiência de tokens

O que mais custa token no Claude Code é o que entra em **toda** sessão e em **todo** subagente: `CLAUDE.md`, a lista de skills, comandos e agentes, e o context pack. Arquivo em disco que ninguém abre não custa nada. Por isso a regra é enxugar o que é carregado sempre e escrever só a mudança necessária.

## 1. Contexto sempre carregado

Tudo que é importado em toda sessão compete com o trabalho. Ponytail aplicado à documentação: **remover vence adicionar**.

- **Um arquivo de instrução por agente.** O Claude Code carrega `./CLAUDE.md` **e** `./.claude/CLAUDE.md`. O canônico é `.claude/CLAUDE.md`. O Ruler não gera `CLAUDE.md` na raiz (`[agents.claude] enabled = false` em `.ruler/ruler.toml`). Se houver cópia na raiz, ela duplica milhares de tokens por sessão e diverge com o tempo.
- **`CLAUDE.md` é índice, não manual.** Regras ✅/❌ curtas carregadas sempre; o detalhe fica em `.agent/System/` e é lido sob demanda.
- **`AGENTS.md` aponta, não copia.** Cópias integrais das regras em `AGENTS.md` dobram o custo no Codex.
- **Subagente recebe o context pack** (`.agent/Prompts/_context/`, poucos KB), não o `CLAUDE.md` inteiro colado no prompt.
- **Resultado de subagente volta destilado** (1k–2k tokens), conforme os [princípios de context engineering](../Prompts/_meta/context_engineering_principles.md).

- **Skill, comando e agente sem uso saem.** A descrição de cada um entra no prompt de toda sessão. Antes de criar um, confira se algum existente resolve.

## 2. Saída: menor mudança completa

O agente lê o problema por inteiro e depois escolhe o primeiro degrau que resolve **completamente**:

1. **Precisa existir?** Feature, opção ou flexibilidade que ninguém pediu não entra. Cite em uma linha o que foi deixado de fora.
2. **Já existe no código?** Helper, componente, facade, util: use do jeito que o código ao redor usa.
3. **Plataforma ou framework resolve?** Angular, PrimeNG, NestJS, Web API nativa. Componente da casa vence widget nativo.
4. **Dependência já instalada resolve?** Use. Nunca adicione dependência por poucas linhas.
5. **Cabe em uma linha legível?** Uma linha.
6. Senão: o mínimo que funciona, **dentro da arquitetura** (camadas, facade, repository, boundaries Nx).

**Preguiçoso na solução, nunca na mudança:** atualize todos os chamadores, testes, fixtures e exports que a mudança quebra. Em bug fix, ache todos os chamadores e corrija a causa uma vez, no código compartilhado.

**Nunca corte:** validação em fronteira de confiança, tratamento de erro que evita perda de dados, segurança, acessibilidade, os 4 estados de UI (carregando/vazio/erro/cheio), nada que o usuário pediu.

**Lógica não trivial deixa um teste** (branch, loop, parser, dinheiro ou segurança), salvo quando o `project_profile.md` do repositório define outra política de testes: vale a do perfil.

**Atalho consciente:** use `// TODO(<ticket>): <limite> — revisar quando <gatilho>`, que é a forma permitida pela [política de comentários](./typescript_clean_code.md). O `shortcut:` do Ponytail não é usado aqui.

**Fim de resposta:** uma ou duas linhas com o que não foi feito ou verificado e o risco que o usuário precisa saber.

**Prosa:** responda com o resultado. Sem repetir o pedido, sem narrar passos que o diff já mostra, sem resumo do que acabou de ser dito.

---

## Migrar um projeto que já usa a base

Use `scripts/propagar-docs.mjs` (ver `scripts/README.md`). O que ele não cobre continua manual:

1. Em `.ruler/ruler.toml`: tirar `claude` de `default_agents` e adicionar `[agents.claude]` com `enabled = false`. Mover para fora do repositório o `CLAUDE.md` da raiz gerado pelo Ruler.
2. Em `.claude/CLAUDE.md` e `.ruler/RULES.md`: trocar as seções copiadas de `.agent/System/` pelo resumo do `_base`, mantendo o que é do projeto.
3. `AGENTS.md` grande: deixar só ponteiros para as fontes.
4. Se o projeto ainda tem o Graphify: remover o hook `SessionStart` de `graphify-refresh.sh`, o script, `.graphifyignore` e a pasta local `graphify-out/`.

## Verificar

- `/context` no Claude Code mostra quantos tokens a memória (`CLAUDE.md`) e as listas de skills e agentes ocupam.
- `wc -c CLAUDE.md .claude/CLAUDE.md AGENTS.md 2>/dev/null` mostra se há cópia duplicada na raiz.

## Testado e descartado (dezembro de 2026)

- **RTK** (compressão da saída de comandos via hook): 2,5% de economia em 802 comandos. O Claude Code lê arquivos e busca com as ferramentas nativas (`Read`, `Grep`), que não passam pelo hook. O ganho grande (`git diff` completo) precisou ser bloqueado, porque os revisores precisam do diff inteiro. E o hook cru auto-aprovava comandos no auto mode.
- **Graphify** (grafo de código consultado antes do `grep`): 2 consultas fora da sessão de instalação. O trabalho acontece em worktrees, onde o grafo (ignorado pelo git) não existe, e o hook de `SessionStart` regenerava o grafo sem que ninguém o consultasse.

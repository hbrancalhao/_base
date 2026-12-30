# Perfil do projeto

> **Template.** O `_base` não descreve nenhum projeto. Cada repositório que usa este contexto copia este arquivo para `.agent/System/project_profile.md` e preenche os campos com a própria realidade.
>
> Agentes, bots e skills leem daqui tudo o que muda de um projeto para outro. Skill descreve **habilidade**; perfil descreve **projeto**.

## Como ler

1. O perfil vale na revisão em que o trabalho acontece (worktree ou ref), não na memória do agente.
2. Se o perfil divergir do código, do lint ou de uma SOP do repositório, vale o repositório. Reporte a divergência.
3. **Campo vazio ou perfil ausente não é permissão.** Para ler, explorar, revisar ou escrever código, infira do repositório e declare a suposição. Para mergear, publicar, criar tag, aplicar migration, mexer em produção ou apagar algo, pare e pergunte ao dono.
4. `não se aplica` é resposta válida e diferente de vazio.

## 1. Identidade

| Campo | Valor |
|---|---|
| Nome do projeto | `<nome>` |
| Repositório | `<owner/repo>` |
| Apelido curto (usado em chaves e mensagens dos bots) | `<apelido>` |
| Projeto no orquestrador (se houver) | `<nome do projeto>` |
| O que o produto faz, em uma frase | `<descrição>` |
| Dono (quem autoriza exceções) | `<papel ou handle>` |
| Fuso horário de negócio | `<fuso>` |
| Documentos de domínio e regras de negócio | `<caminhos>` |
| Métricas e blueprints de dados | `<caminhos>` |

## 2. Stack e comandos

| Campo | Valor |
|---|---|
| Gerenciador de pacotes e instalação congelada (o prefixo dos comandos `nx g`, `nx affected` etc. vem daqui) | `<comando>` |
| Runner de testes por tipo de projeto (`--unitTestRunner` dos geradores) | `<runner por tipo: lib Angular, lib Nest ou js, app web, app mobile>` |
| Lint, test e build (afetado) | `<comandos>` |
| Checagem de tipos (afetado) | `<comando>` (`[base]` vira a base da task) ou `nenhum` (só o build compila; erro de tipo em teste pode passar) |
| Projetos fora do build afetado (o `build` afetado os exclui; lint e test não) | `<projetos Nx, separados por vírgula>` ou `nenhum`; por exemplo, app cujo build publica ou roda em serviço externo. Só os comandos e agentes dos fluxos leem o campo: o CI não o lê e ainda roda o build desses projetos a cada PR para a branch de produção |
| E2E e smoke | `<comandos e projetos>` |
| Banco e ORM | `<banco, ORM>` |
| Local dos DTOs com class-validator | `data-source` (`libs/[scope]/data-source/src/lib/dtos/` ou, por módulo, `libs/[scope]/data-source/src/lib/<módulo>/dtos/`; siga a que o projeto usa) ou `domain` (`libs/[scope]/domain/src/lib/dtos/`); sem registro, vale a que predomina no código |
| Recursos compartilhados entre worktrees (banco local, portas) | `<recurso e cuidado>` |
| Limites de máquina (paralelismo, memória) | `<limites>` |

## 3. Fluxo Git

| Campo | Valor |
|---|---|
| Base das PRs (feature) | `<branch>` |
| Base das PRs (bugfix) | `<branch>` |
| Base das PRs (release) | `<branch>` ou `não se aplica` |
| Base das PRs (hotfix) | `<branch>` ou `não se aplica` |
| Branch de produção | `<branch>` ou `não se aplica` |
| O merge na base já publica? | `<sim, em qual ambiente>` ou `<não>` |
| Método de merge (feature, release, backmerge) | `<método por tipo>` |
| Checks obrigatórios antes do merge | base de integração: `<lista>`, `nenhum` ou `não se aplica`; branch de produção: `<lista>` ou `nenhum` |
| Checks vermelhos conhecidos na base | `<lista com motivo>` |
| Quem pode commitar, abrir PR e mergear | `<papéis>` |
| O fluxo automático de bots atende este repositório? | `<sim, com quais limites>` ou `<não>` |
| Limites da automação (PRs simultâneas, issues por dia, prioridade entre projetos) | `<limites>` |
| Agenda das rodadas automáticas (fila, varreduras, revisão do painel) | `<rotina, horário e fuso>` |

**Base por tipo de trabalho.** O agente usa a linha do tipo da tarefa: `bug` da spec → bugfix; `enhancement` e `feature` → feature; `refactor` e `chore` (não são tipo de spec) → feature; release e hotfix quando a task ou o PRD os declara (não são tipo de spec). Linha vazia: pergunte ao dono, sem inferir pela branch padrão nem pelo nome da branch. Perfil antigo com uma linha só, "Base das PRs", vale para feature; bugfix, release e hotfix, sem linha própria, continuam perguntando.

## 4. Ambientes e deploy

Uma linha por ambiente.

| Ambiente | Provedor, projeto e serviços | O que dispara o deploy | URL e health check | O que agentes podem fazer |
|---|---|---|---|---|
| `<nome>` | `<provedor / projeto / serviços>` | `<gatilho>` | `<url>` | `<somente leitura / ações>` |

| Campo | Valor |
|---|---|
| Janela de publicação em produção (com fuso) | `<janela>` ou `sem restrição` |
| Ordem de deploy entre serviços | `<ordem>` |
| Hibernação de ambiente (horário e fuso) | `<janela>` ou `não se aplica` |
| Ruídos conhecidos nos logs | `<assinaturas e motivo>` |
| Sinais que abrem incidente, com severidade | `<sinais>` |

## 5. Schema e migrations

| Campo | Valor |
|---|---|
| Mecanismo | `<migration versionada / synchronize / outro>` |
| Diretório das migrations e do SQL manual | `<caminhos>` |
| Como gerar, testar e conferir o estado | `<comandos>` |
| Quem aplica em cada ambiente, e como | `<papel e procedimento>` |
| Operações que exigem o dono | `<lista; na dúvida, toda operação destrutiva ou que altere dados>` |
| SOP | `<caminho>` |

## 6. Aplicativo mobile

| Campo | Valor |
|---|---|
| Tem app? Caminho e stack | `<caminho, stack>` ou `não se aplica` |
| Caminhos cuja mudança exige build novo | `<globs>` |
| Onde fica a versão e o número de build | `<arquivos e campos>` |
| Formato da tag de teste e da tag final | `<formatos>` |
| Como gerar e validar o build | `<comandos>` |
| Identificadores por ambiente (package, bundle id) | `<ids>` |
| Emuladores e simuladores para o smoke | `<AVD, simulador>` |
| Pasta dos artefatos e canais de teste | `<caminho, canais>` |
| Quem autoriza o envio às lojas | `<papel>` |

## 7. QA

| Campo | Valor |
|---|---|
| Ambiente de teste e como confirmar o SHA em uso | `<ambiente e método>` |
| Jornadas críticas | `<lista>` |
| Como obter conta e dados de teste (nunca a credencial) | `<procedimento>` |
| O resultado do QA bloqueia a release? | `<sim / só avisa>` |

## 8. Segurança, dados e áreas críticas

| Campo | Valor |
|---|---|
| Áreas críticas do produto | `<auth, pagamento, dados pessoais etc.>` |
| Modelo de tenancy e onde o escopo é aplicado | `<modelo e arquivos>` |
| Provedores externos críticos | `<lista>` |
| Auditorias próprias do repositório | `<comandos>` |
| Política de atualização de dependências | `<política ou SOP>` |

## 9. Travas e referências

| Campo | Valor |
|---|---|
| Travas do dono (o que nunca é automático) | `<lista>` |
| SOPs por assunto (incidente, rollback, migration, segredos) | `<caminhos>` |
| ADRs e decisões que limitam mudanças | `<caminhos>` |

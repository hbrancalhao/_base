import type { ViewProps } from '../ui/props';

export const GUIDE_MARKDOWN = [
  '## Guia rápido — Painel Dev',
  '',
  '### Fluxo por comando',
  '- Mudança de produto: `/plan` → `/spec` → `/task`',
  '- Pequena e sem PRD: `/task <descrição>`',
  '- Bug: `/debug` antes de corrigir',
  '- Depois de implementar: `/validate` → `/commit` → `/pr`',
  '- Revisão do diff: `/review`',
  '',
  '### Modelo por função',
  '- Fable decide e aprova · Opus investiga · Sonnet executa · Haiku faz o braçal',
  '- A aba Fluxo lê `.claude/painel-dev.json` do repo ou `~/.claude/painel-dev.json`; sem arquivo, usa o fluxo embutido',
  '',
  '### Antes do commit',
  '- lint, test e build passando (a aba Fluxo → QA local preenche o comando certo do projeto)',
  '- Nunca cole credencial, token ou chave de API; se aparecer, rotacione',
  '',
  '### Comandos do painel',
  '- `/painel [aba|cheio|normal]` · `/painel-sessao` · `/painel-tamanho`',
  '- `/painel-status` resumo de branch, PR e CI para colar na conversa',
  '- `/painel-guia` este guia',
  '',
  '### Atalhos (`~/.claude/keybindings.json`)',
  '- `ctrl+x p` painel · `ctrl+x h` guia · `ctrl+x v` validate',
  '- `ctrl+x c` commit · `ctrl+x r` review · `ctrl+x t` task',
  '- `ctrl+x s` aba Sessão · `ctrl+x e` tamanho do painel',
].join('\n');

export function GuideView({ ui }: ViewProps): JSX.Element {
  const { Markdown } = ui;
  return <Markdown key="guide" text={GUIDE_MARKDOWN} />;
}

# Explicação visual em HTML autocontido

Use quando o tema tem fluxo, camadas ou comparação que markdown não mostra bem (onboarding, review assíncrono, pós-bug, comparação de padrões). Um tópico por arquivo — três tópicos são três HTMLs.

## Entradas
- **Tópico** específico (nunca genérico: vira texto de Wikipedia).
- **Nível** do leitor: iniciante / intermediário / avançado.
- **Foco** opcional: segurança, performance, arquitetura, onboarding, bug-investigation.
- **Arquivos** opcionais com linhas. Mais de ~5 → mande um sub-agente explorer mapear e use só os sumários.

## Requisitos técnicos
- 1 arquivo, `<!DOCTYPE html>`, `lang="pt-BR"`, charset utf-8, viewport.
- `<style>` e `<script>` inline, vanilla; sem CDN, sem imagens externas (SVG inline).
- Cores como CSS vars (`--surface-0..950`, `--accent`, success/warning/danger); dark mode por `prefers-color-scheme` + botão de toggle com `aria-label`.
- Funciona em 360 px e 1440 px; system-ui / ui-monospace.
- Acessibilidade: contraste AA, cor nunca é o único sinal, `<button>` real, `<details>/<summary>` para accordion, foco visível, hierarquia h1→h2→h3.
- Syntax highlight por spans manuais.
- Se for publicar como Artifact, siga também o contrato da skill `artifact-design` (que prevalece sobre estas regras).

## Conteúdo (nesta ordem)
1. Título + meta (data, nível, tempo de leitura)
2. TL;DR em 3 bullets
3. Por que importa neste projeto
4. Explicação principal com ≥ 1 SVG (fluxo ou camadas)
5. Código mínimo comentado, com `arquivo:linha`
6. Armadilhas observadas no código do projeto
7. Quando aplicar / quando NÃO aplicar
8. Próximos passos (`.agent/System/*.md` relevantes)
9. Quiz opcional (2–3 perguntas com resposta revelável)

Escolha 3–5 blocos visuais: fluxo SVG, diagrama de camadas, antes/depois, tabs (TS/template/teste), accordion, glossário em tooltip, quiz.

## Exemplos de pedido
- Pós-bug: "issue #<n>: webhook com status não previsto → 500" · intermediário · bug-investigation → timeline, hipóteses, evidência, fix, teste de regressão.
- Arquitetura: "Facade vs Service no Angular" · avançado → lado a lado, quando usar cada um, exemplos reais do repo.

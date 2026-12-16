---
name: release-impact
description: Compare as métricas de um app 48 h antes e 48 h depois de uma release e aponte regressões. Use ao
  receber "Release <repo> publicada" ou quando o dono pedir o impacto de uma versão.
---

# Impacto de release

## 1. Entrada

Mail `Release <repo> publicada` com PRs, SHA e horário do merge em produção. Espere 48 h após o merge antes de concluir; uma leitura antecipada só sai como "parcial".

## 2. Métricas

- Use as métricas definidas no blueprint do app em `reports/<app>/`. Projeto sem produção (perfil do projeto (`.agent/System/project_profile.md` do repositório atendido, §3 e §4): esta skill não se aplica; mapear o modelo de dados é pedido de `app-data-insights`. Sem blueprint para a área tocada pela release, diga que não há métrica definida e pare; não invente métrica nova nesta skill (use `metric-design` em outro pedido).
- Prefira as métricas que as PRs da release tocam (tela, endpoint, fluxo). Inclua sempre as de guarda do app (conversão de pagamento, erros, login), se definidas.

## 3. Comparação

- Janelas: 48 h antes e 48 h depois do merge, mesmo dia da semana quando der; registre o fuso usado nas duas.
- Limiar explícito por métrica, escrito antes de olhar o resultado: padrão 10% de queda relativa em conversão e 20% de alta em taxa de erro, com volume mínimo de 100 eventos por janela. Abaixo do volume → "inconclusivo".
- Aplique `analytical-pitfalls` (sazonalidade, campanha, mudança de denominador) antes de atribuir a queda à release.

## 4. Saída

- Queda acima do limiar: se `orca bot list` mostrar "Triagem", mande `orca orchestration send --to bot:Triagem --type handoff --subject "Insight <repo>"` com métrica, antes, depois, SQL e janela; senão, relatório ao dono no chat.
- Sem queda: uma linha no chat e o relatório em `reports/<app>/`.

## 5. Acesso

Leitura do banco só por `bin/dbq.py` (somente leitura) ou dados que o dono passar. Sem acesso, reporte a lacuna ("sem acesso de leitura ao banco de <app>; impacto não medido") e não estime números.

---
name: app-data-insights
description: Planeje métricas e dashboards a partir do código de uma aplicação. Use para mapear entidades TypeORM,
  migrations e regras de negócio ou entregar SQL e contrato de API ao implementador.
---

# App data insights

O cliente final desta skill é o **implementador**: a entrega tem de ser construível sem reinterpretação.

## When to use
- "O que dá para extrair dos dados do app X?"
- "Quero um dashboard/visualizador de Y no app X."
- Revisar a especificação ou implementação de um dashboard (consistência de números, performance).

## Process

### 1. Inventário do modelo de dados (sem banco)
- Quando o helper do Data Analytics estiver disponível, rode `bin/typeorm_catalog.py` com o Python do bot e saída no scratchpad. Confira a contagem por busca de entidades. Em outro runtime, derive o inventário dos data sources, schema e migrations. O parser só auxilia.
- Leia `AGENTS.md`, `.agent/System`, ADRs e specs da revisão. Use `DESIGN.md` e os critérios de UI locais para uma especificação de painel. Registre os limites de domínio: lógica que mora em serviço externo ao monorepo e ADRs próprios de tenancy e dados (perfil do projeto, `.agent/System/project_profile.md`, §8 e §9).
- Leia migrations SQL, enums de status e os services que mudam status (é lá que mora a regra de negócio real: quem muda o quê, quando).
- Identifique o banco de cada entidade (data-source), multi-tenant (coluna de escopo), soft delete, timezone das colunas de data, dinheiro (decimal x centavos inteiros).

### 2. Mapa do domínio
- Entidades centrais, ciclo de vida de cada uma (máquina de estados com transições e quem as dispara).
- **Fatos** (eventos datados: pedido, pagamento, login, cancelamento) x **dimensões** (usuário, tenant, plano, categoria).
- Grão de cada fato (uma linha = o quê).

### 3. Perguntas que os dados respondem (e as que não respondem)
- Liste perguntas de negócio por público (gestão, operação, cliente final) e marque: **respondível hoje** / **respondível com ajuste de query** / **exige nova instrumentação**.
- Lacunas típicas: status sem histórico (sem funil nem tempo entre etapas), `updated_at` sobrescrito, ausência de `created_at`, eventos não persistidos (só logs), JSON opaco, hard delete apagando histórico, dinheiro em float.

### 4. Catálogo de métricas
Para cada métrica, a ficha da `metric-design` §4 (fórmula, grão, população e exclusões, janela/timezone, fonte = tabela.coluna, direção, casos de borda) **+ a SQL de referência** no dialeto do banco (Postgres ou MySQL). Rode `analytical-pitfalls` nas definições (denominador, censura de coortes, fan-out de join, soft delete).

### 5. Camada de dados para os dashboards (regras para o implementador)
- **Uma definição por métrica**: a SQL/view da métrica é a única fonte; tela e export usam a mesma.
- Não agregar pesado no OLTP em toda requisição: view materializada ou tabela de resumo com refresh agendado (cron/BullMQ), ou réplica de leitura. Diga o volume esperado e a frequência de refresh.
- Índices necessários para os filtros (período + tenant primeiro).
- Escopo de tenant e permissão aplicados no backend, nunca no front.
- Timezone de negócio do projeto explícito no corte de dia/mês. Se ele não estiver documentado, pergunte; não assuma o do servidor.
- Dinheiro sempre em centavos inteiros ou decimal no contrato; formatação só no front.

### 6. Especificação de dashboard (entregável ao implementador)
Use o template em `references/dashboard-spec-template.md`. Por painel: pergunta que responde, métrica (link para a ficha), visual, filtros, drill-down, estados vazio/carregando/erro, contrato de API (endpoint, query params, `interface` TypeScript da resposta), SQL de referência, critério de aceite numérico (valor esperado em um fixture ou query de conferência).
- Para o desenho do painel e dos visuais: `dashboard-specification`, `data-visualization`; revisão final: `business-intelligence` (dashboard_reviewer).

### 7. Recomendações de instrumentação
O que o app precisa começar a gravar para responder as perguntas marcadas como "exige nova instrumentação" (ex.: tabela `<entidade>_status_history`, tabela de eventos de produto), com o DDL/entidade proposta e o custo de não ter.

## Inputs the skill needs
- Caminho do repositório (ou da lib/app dentro do monorepo).
- Público e decisões que o dashboard apoia (se não houver, propor por público e marcar como hipótese).

## Output
`reports/<app>/blueprint.md` com: inventário, mapa do domínio, perguntas respondíveis/não, catálogo de métricas com SQL, lacunas e instrumentação recomendada, top 5 dashboards propostos com especificação.

## Regras
- Somente leitura nos repositórios: nunca editar arquivos do app, abrir PR ou comentar sem autorização do dono.
- Nunca copiar credenciais/segredos de `.env` para relatórios.
- Afirmação sobre o dado exige referência a arquivo:linha.

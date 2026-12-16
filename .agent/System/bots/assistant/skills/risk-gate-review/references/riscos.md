# Checagens de review por risco

| Mudança | Evidência a conferir |
|---|---|
| Migration, SQL, entidade ou schema | Rastreie classificação, geração, up/down e ordem pela SOP da revisão e pelo perfil do projeto §5. DDL destrutiva, DML, backfill ou pré-check pendente exigem o dono para produção. |
| Pagamento, desconto ou webhook | Autorização por recurso, idempotência, estado, valor vindo do servidor, check de assinatura pela integração documentada e teste de regressão com mock. Consulte a SOP de pagamento do repositório (perfil §9) e a skill de review do provedor, se existirem e couberem na revisão. |
| Guards, auth, JWT, controllers e DTOs | Autorização por recurso, escopo de tenant, validação de entrada/saída e testes unitários de controles. |
| Templates, storage e redirects | Sanitização, política de conteúdo, storage e destino permitido. |
| Mobile, configuração, env e deep links | Perfil de release, URL e dados sensíveis, allowlist de destino. URL ou ambiente de desenvolvimento no build de release é bloqueante. Compare documentação, contratos e config no ref. Pressuposto de produção vai à ressalva ou ao bloqueio segundo o risco. |
| Dependências, Actions e Docker | Versões resolvidas, scripts de ciclo de vida, permissões e proveniência. Em workflows, avalie entrada não confiável e pinagem por SHA com análise estática. |
| Regra de negócio, boundaries ou design | Use índice de regras quando existir, matriz Nx, ADRs da revisão e critérios de UI do projeto. |

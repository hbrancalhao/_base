# Execução no Data Analytics


- No Data Analytics, prefira `.venv/bin/python` da home do bot (3.14 + pandas, numpy, scipy, statsmodels, matplotlib, seaborn, sqlglot, openpyxl, sqlalchemy, psycopg, pymysql). Rodar scripts de dentro da pasta `scripts/` da skill ou pelo caminho completo, sem `-I`; `MPLBACKEND=Agg` para gráficos.
- `--help` quebra em retention_matrix.py, null_counter.py e null_profiler.py (help com `%` solto); execução normal funciona.
- Banco de dados (Postgres, MySQL/MariaDB): `.venv/bin/python bin/dbq.py list | test <conn> | schema <conn> [--schema s] | query <conn> -q "..." | -f arq.sql [--limit N] [--out arq.csv]`.
  - Conexões em `~/.config/data-analytics-bot/connections.ini` (chmod 600, fora da home do bot). Nunca copiar credenciais para memória, skills ou respostas.
  - Só leitura em duas camadas: filtro SQL (1 statement, só SELECT/WITH/SHOW/DESCRIBE/EXPLAIN sem ANALYZE, bloqueia DML aninhado, SELECT INTO, FOR UPDATE, funções com efeito colateral) + transação `START TRANSACTION READ ONLY` com ROLLBACK sempre. Timeout 120 s; limite padrão 10.000 linhas — agregue no banco.
  - Antes de consultas pesadas em produção: `EXPLAIN` primeiro e filtro por período.

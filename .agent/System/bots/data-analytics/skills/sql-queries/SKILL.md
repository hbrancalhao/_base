---
name: sql-queries
description: Choose dialect-appropriate SQL for analytics on PostgreSQL, BigQuery, Snowflake, Databricks, and
  other supported engines. Use for syntax, performance, or translation.
user-invocable: false
---

<!-- Adaptado para o catálogo dos bots em 2026-12-04. Fonte original: anthropics/knowledge-work-plugins/data (93a4bd1, Apache-2.0). -->

# SQL Queries Skill

Identify the database engine before using a pattern. Keep the query read-only for analytics, check nulls and join cardinality, and validate estimates with an engine-specific plan where available. For MySQL or MariaDB, confirm syntax with that engine instead of applying PostgreSQL examples directly.

## References

Open the reference for the part of the workflow you are performing. Paths shown in its commands are relative to the skill directory.

- Scope and prerequisites. [Reference](references/01-scope-and-prerequisites.md)
- Dialect-Specific Reference. [Reference](references/02-dialect-specific-reference.md)
- Common SQL Patterns, Error Handling and Debugging. [Reference](references/03-common-sql-patterns.md)

---
name: explore-data
description: Explore the grain, types, missing values, keys, and distributions of a new dataset or warehouse
  table. Use before drawing conclusions from unfamiliar data.
argument-hint: <table or file>
---

<!-- Adaptado para o catálogo dos bots em 2026-12-04. Fonte original: anthropics/knowledge-work-plugins/data (93a4bd1, Apache-2.0). -->

# /explore-data - Profile and Explore a Dataset

Confirm the dataset and its likely grain. Inspect shape, nulls, keys, distributions, and representative slices. Record unexpected values and which data limitations impact later analysis.

## References

Open the reference for the part of the workflow you are performing. Paths shown in its commands are relative to the skill directory.

- Usage, Workflow, Quality Assessment Framework. [Reference](references/01-usage.md)
- Pattern Discovery Techniques, Schema Understanding and Documentation, Table: [schema.table_name], Tips. [Reference](references/02-pattern-discovery-techniques.md)

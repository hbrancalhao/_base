---
name: scaffold
description: Scaffold a complete Nx domain vertical slice with correct layers, tags, aliases, and validation. Use for "$scaffold" requests.
---

# Domain scaffold workflow

Parse `$scaffold <entity> [--scope=<scope>] [--layers=all|frontend|backend] [--features=a,b]`.

1. Validate a kebab-case entity name, the intended scope, and current path aliases before changes.
2. Invoke `domain-scaffolder` to create only the requested domain, data-access, data-source, and feature layers.
3. Require correct Nx tags, public API exports, and direct-import path aliases.
4. Run lint for generated projects and inspect the dependency graph or affected constraints.
5. Show the created structure and files. Do not generate a duplicate existing domain without explicit user direction.

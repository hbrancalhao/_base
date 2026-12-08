# Codex project base

This repository keeps its versioned skills alongside the shared architecture and workflow documentation in `.agent/`.

| Capability | Canonical location | Codex use |
|---|---|---|
| Project instructions | `AGENTS.md` | Loaded automatically for this repository. |
| Reusable skills | `.agent/skills/` | For `$skill-name`, read `.agent/skills/<skill-name>/SKILL.md` as directed by `AGENTS.md`. |
| Former Claude commands | `.agent/skills/{affected,arch-audit,audit-report,commit,debug,e2e,fix-imports,migrate,orchestrate,pentest,plan,pr,review,scaffold,spec,suggest-pattern,task,task-team,type-audit,update-docs,validate}` | Resolve `$name` through `AGENTS.md`. |
| Specialized subagents | `.codex/agents/*.toml` | Spawn by the profile name, such as `implementer` or `code-reviewer`. |
| MCP servers | `.codex/config.toml` | Inspect after restart with `/mcp verbose` or `codex mcp list`. |
| Lifecycle hooks | `.codex/hooks.json` | Review and trust with `/hooks` before relying on them. |

Codex's native project skill discovery scans `.agents/skills/`. This repository
resolves its versioned skills through `AGENTS.md`. For native skill matching,
you may link an individual skill directory to `$HOME/.agents/skills/<name>`.
Check that the destination is free before creating a user-scoped link.

## Model routing

`gpt-6-sol` is used for planning, implementation, reviews, and adversarial audits. `gpt-6-luna` is reserved for the mechanical QA runner. The equivalent role, effort, sandbox, and shared `.agent/Prompts/_context/` pack are defined in every custom agent profile.

## MCP credentials

Codex reads `CONTEXT7_API_KEY` only from the local environment and forwards `FIRECRAWL_API_KEY` only when it is set. Figma and Linear use their MCP OAuth flow. The OpenAI developer-docs MCP is available as `openaiDeveloperDocs` for current Codex and OpenAI API guidance.

After pulling these files, restart Codex, trust this project, review hooks with `/hooks`, and verify the tool catalog with `/mcp verbose`.

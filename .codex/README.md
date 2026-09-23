# Codex project base

This repository uses the Codex-native locations below. `.agent/` remains the shared architecture and workflow source of truth; it is not duplicated or reorganized here.

| Capability | Canonical location | Codex use |
|---|---|---|
| Project instructions | `AGENTS.md` | Loaded automatically for this repository. |
| Reusable skills | `.agents/skills/` | Use `$skill-name`; Codex can also select a matching skill automatically. |
| Former Claude commands | `.agents/skills/{affected,arch-audit,audit-report,commit,debug,e2e,fix-imports,migrate,orchestrate,pentest,plan,pr,review,scaffold,spec,suggest-pattern,task,task-team,type-audit,update-docs,validate}` | Invoke as `$name`; Codex custom prompts are deprecated. |
| Specialized subagents | `.codex/agents/*.toml` | Spawn by the profile name, such as `implementer` or `code-reviewer`. |
| MCP servers | `.codex/config.toml` | Inspect after restart with `/mcp verbose` or `codex mcp list`. |
| Lifecycle hooks | `.codex/hooks.json` | Review and trust with `/hooks` before relying on them. |

## Model routing

`gpt-6-sol` is used for planning, implementation, reviews, and adversarial audits. `gpt-6-luna` is reserved for the mechanical QA runner. The equivalent role, effort, sandbox, and shared `.agent/Prompts/_context/` pack are defined in every custom agent profile.

## MCP credentials

Codex reads `CONTEXT7_API_KEY` only from the local environment and forwards `FIRECRAWL_API_KEY` only when it is set. Figma and Linear use their MCP OAuth flow. The OpenAI developer-docs MCP is available as `openaiDeveloperDocs` for current Codex and OpenAI API guidance.

After pulling these files, restart Codex, trust this project, review hooks with `/hooks`, and verify the tool catalog with `/mcp verbose`.

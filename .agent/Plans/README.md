# Plans Directory

This directory manages the planning workflow for Claude Code sessions, integrated with the PRD system in `.agent/Tasks/`.

## Structure

```
.agent/Plans/
├── README.md           # This file
├── *.md                # Active plans (current session)
├── archive/            # Archived plans (dated folders)
│   └── YYYY-MM-DD/     # Plans archived by date
│       └── *_TIMESTAMP.md
└── reviews/            # Plan reviews by subagents
    └── *_review_TIMESTAMP.md
```

## Integrated Workflow

1. The user asks for a feature and Claude enters Plan Mode.
2. The plan is written to `.agent/Plans/*.md`.
3. The user approves the plan (ExitPlanMode). The `plan-approved.mjs` hook finds the plan, reserves the next PRD ID and reminds Claude of the next steps. It does not write the PRD.
4. Claude investigates the context with subagents and writes the PRD to `.agent/Tasks/PRD-YYYY-MM-###_name.md`, following `.agent/Tasks/README.md`.
5. The plan is archived in `.agent/Plans/archive/YYYY-MM-DD/`.
6. Implementation follows the PRD, which tracks progress and acceptance criteria.

## Hooks Configuration

Located in `.claude/settings.json`:

| Hook | Trigger | Purpose |
|------|---------|---------|
| `plan-approved.mjs` | PostToolUse: ExitPlanMode | Points to the approved plan and the PRD path to create |
| `prompt-router.mjs` | UserPromptSubmit | Adds the workflow reminder that fits the request |

`archive-plan.sh` is not registered as a hook; run it by hand.

## Manual Commands

### Archive Plans
Moves every plan in `.agent/Plans/` to the dated folder.
```bash
.claude/hooks/archive-plan.sh
```

### List Archived Plans
```bash
ls -la .agent/Plans/archive/
```

### Search Plans
```bash
grep -r "feature-name" .agent/Plans/archive/
```

### View Generated PRDs
```bash
ls -la .agent/Tasks/PRD-*.md
```

## Best Practices

### Writing Plans for Good PRD Generation

Include in your plans:
- Clear title with feature name (e.g., `# Feature: User Authentication`)
- Scope reference (e.g., `scope: auth` or `libs/auth/`)
- File paths you'll create/modify
- Acceptance criteria

Example plan structure:
```markdown
# Feature: User Profile Settings

## Scope
- Scope: user
- Type: feature

## Implementation Plan
1. Create libs/user/feature-settings/
2. Add UserSettingsComponent
3. Integrate with UserFacade

## Files to Create
- libs/user/feature-settings/src/lib/pages/settings-page.component.ts
- libs/user/data-access/src/lib/facades/user-settings.facade.ts

## Acceptance Criteria
- [ ] User can view profile settings
- [ ] User can update email/password
- [ ] Changes persist after refresh
```

## Integration with Templates

The PRD generation follows the template defined in:
- `.agent/Tasks/README.md` - Full PRD template (legacy)
- `.agent/Tasks/TEMPLATE_dev_prd.md` - Developer PRD template (orchestration pipeline)
- `.agent/Tasks/TEMPLATE_spec.md` - Executable spec template
- `.agent/Prompts/README.md` - Prompt library

Generated PRDs are ready for:
- AI agent implementation (structured YAML context)
- Progress tracking (Definition of Done)
- Code review verification

## Alternative: Orchestration Pipeline

For structured multi-task workflows, use the orchestration pipeline instead of Plan Mode:

```
/orchestrate WORK-1234 WORK-1235  → Creates DEV_PRDs via specialized agents
/spec                              → Converts approved PRDs to executable specs
/task-team                         → Implements specs in parallel
```

See `.agent/SOPs/orchestration_workflow.md` for the complete workflow documentation.

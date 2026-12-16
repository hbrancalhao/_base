# SOPs - Standard Operating Procedures

Step-by-step procedures for recurring tasks. Anything that changes from one project to another (branches, environments, deploy) lives in `.agent/System/project_profile.md`, not here.

## 📂 Available SOPs

| SOP | Covers | When to use |
|-----|--------|-------------|
| [git_commit_instructions.md](./git_commit_instructions.md) | Conventional commits, branch names, commitlint | Every commit |
| [pr_quality_gate.md](./pr_quality_gate.md) | CI workflow, runners, required checks | Setting up or changing the PR gate |
| [orchestration_workflow.md](./orchestration_workflow.md) | `/orchestrate`, `/spec`, `/task`, `/task-team`, DEV_PRD lifecycle | Working on several tasks or reviewing DEV_PRDs |

Prompt templates live in [../Prompts/README.md](../Prompts/README.md).

---

## 📝 Template for New SOPs

When creating a new SOP, use the structure below:

```markdown
# How to [Do Something] - SOP

**Last update**: YYYY-MM-DD
**Version**: X.Y.Z
**Owner**: Name
**Estimated time**: XX minutes

---

## 📌 Objective

[Brief description of what this SOP teaches]

---

## 🎯 Prerequisites

- [ ] Prerequisite 1
- [ ] Prerequisite 2
- [ ] Prerequisite 3

---

## 🚀 Step by Step

### Step 1: [Step Name]

**Description**: [What to do in this step]

**Commands**:
```bash
# Command here
```

**Expected result**: [What should happen]

**Troubleshooting**:
- Problem X → Solution Y

---

### Step 2: [Step Name]

...

---

## ✅ Final Verification

After completing all steps, verify:
- [ ] Verification 1
- [ ] Verification 2
- [ ] Verification 3

---

## ⚠️ Common Problems

### Problem 1
**Symptom**: [Problem description]
**Cause**: [Why it happens]
**Solution**: [How to solve]

### Problem 2
...

---

## 📚 References

- [Link to related doc]
- [Link to tool]

---

## 📝 Additional Notes

[Important notes, tips, warnings]

---

**Last update**: YYYY-MM-DD
**Version**: X.Y.Z
```

---

## 🔄 SOP Creation Workflow

```
1. Identify repetitive/important task
   ↓
2. Execute task documenting each step
   ↓
3. Create SOP using template
   ↓
4. Test SOP with new person
   ↓
5. Adjust based on feedback
   ↓
6. Publish SOP (commit)
   ↓
7. Update this README
```

---

## 📚 References

- [.agent/README.md](../README.md) - Main index
- [Tasks/README.md](../Tasks/README.md) - PRDs and specs
- [System/README.md](../System/README.md) - Technical documentation
- [Unit testing guide](../System/angular_unit_testing_guide.md)
- [Playwright e2e in Nx](../System/playwright_e2e_nx.md)

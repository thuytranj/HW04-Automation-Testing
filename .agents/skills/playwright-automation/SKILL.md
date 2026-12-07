---
name: playwright-automation
description: Use when a web SUT needs Playwright Test design, data-driven UI automation, critical review of generated tests, or attributable multi-browser results and defect evidence.
---

# Playwright Automation

Derive expected behavior from the specification. Distinguish source predictions from observations. Use actual evidence and mark gaps. Keep SUT code and configuration outside this workflow.

Open only the reference for the current phase:

- [Design and settings](references/design.md) for requirements, UI inspection and case design.
- [Test code and review](references/implementation.md) for external data, fixtures, generation and approved test changes.
- [Execution and evidence](references/results.md) for runs, triage, reporting and defects.

Count a case as UI coverage when it reaches its target through the UI and checks a decisive UI outcome. Navigation or inspection suffices when the requirement concerns rendering, a control, or visible state. Track API-only coverage separately.

## Human checkpoints

| Before | Present for approval |
| --- | --- |
| Writing tests or runner configuration | Traceable cases, UI eligibility and fixture plan. A design-only request ends at design. |
| Setup or execution with side effects | Target, run matrix and permitted installs, service startup, data writes or resets. |
| Applying review fixes | Specific test-only changes, why they are needed and how to verify them. |
| Publishing evidence or issues | Destination, artifacts and redactions. |

Record the reviewer, decision source and exact approved scope once. Reuse approval already given for that scope. Continue authorized read-only work while waiting. When audit is required, start capture with `ai-audit` if available, or use the project's authorized log. Link approvals, changes and runs by ID.

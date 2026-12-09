# Requirements, UI inspection and case design

Read the approved specification, assignment and existing analysis. Resolve settings from those sources or the user only when the current phase needs them. Keep settings in the project source of truth.

| Setting | Project supplies |
| --- | --- |
| Authority and scope | Requirement and source revisions, features, roles, UI surfaces, dependencies and exclusions. |
| Runtime and data | Test directory, base URLs, test language, browser projects, locale, readiness checks, fixture source, credentials by reference and cleanup owner. |
| Acceptance and evidence | UI minimum per feature, assertion patterns, browser matrix, data format, reporter, attribution, artifact destinations and publication scope. |

1. Map business flows, inputs, state transitions, guards and outputs to requirement IDs. Identify specification ambiguities and conflicting sources. Confirm the affected oracle before claiming compliance.
2. Inspect the authorized UI for accessible names, controls, forms, rows and visible states. Exercise state-changing actions only on approved fixtures. If the UI is unavailable, label source-derived locator candidates and behavior unverified.
3. Select a design technique per case: equivalence partitions, boundary values, decision tables, state transitions, or a UI checklist. Give each case an ID, requirement, technique, fixture, UI steps, expected outcome, source prediction or observation, and feasibility. Name the target checkpoint apart from its prerequisites.
4. Check feasibility per feature and browser. A counted case restores its own preconditions and can run independently. Keep prerequisite-limited cases and their reasons visible, and distinguish a blocked full workflow from an independently verifiable rule when runtime evidence supports it. For browser/OS-sensitive behavior (such as Tab focus), plan a neutral runtime control instead of branching on browser name. Use another observable SRS rule to close a coverage shortfall. [Triage](results.md#triage) defines the runtime verdicts.

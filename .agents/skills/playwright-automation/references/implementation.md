# Test code, fixtures and critical review

## Generate tests

- For HW04 or another AI-first assignment, have the student guide AI through separate prompts per feature. Confirm requirement links, case IDs and expected outcomes first. Then inspect the UI and agree data and fixtures before prompting for test code. Review the generated slice before accepting it. Link each actual prompt, output and human decision in the audit. Read required counts and assertion patterns from the assignment or approved analysis.
- Reuse project Playwright configuration and test helpers within the approved paths. Use one named test instance per external JSON case row. Validate the JSON shape and unique IDs. Keep inputs and expected values outside scripts. Resolve runtime IDs and credentials with fixtures, and derive expected data independently from actual SUT output.
- Use a fresh context and owned fixture data per case. Namespace mutable data by run, browser, case and attempt as needed. Verify setup independently and clean up only data the run owns. Choose worker isolation based on shared state. Use APIs for setup or read-back and keep the decisive UI check in the browser.
- Scope locators by observed roles, labels or stable attributes. Register event observation before the action and wait for the relevant outcome. Use meaningful assertion patterns, including checks before reload when it could hide a UI defect. Avoid forced clicks, repeated business actions, fixed sleeps and broad catches that mask observed failures.

## Review and apply approved fixes

Compare the generated test with its approved case and observed UI. Check locator stability, synchronization, isolation, data coverage, assertion strength and false-pass paths. For each finding, capture the case ID, original output or diff, evidence, likely cause when supported, proposed test-only fix and verification. Use the entrypoint approval checkpoint, apply the approved diff and link the actual change and rerun when in scope. Preserve the specification oracle.

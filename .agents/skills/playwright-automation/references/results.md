# Execution, reporting and defects

## Run and reconcile

- Preflight the approved revision, runtime, browser binaries, target, authentication, fixtures and isolation. Check discovery against the feature/browser matrix. If a check fails, log which run units it prevents.
- Record actual run start time, runner status, exit code, revision, browser/project, selected cases and retries. Use distinct artifact paths per required run unit. Open each resulting report and verify visible attribution, counts and evidence links using the configured reporter. Reconcile distinct case IDs across JSON, HTML summary and HTML detail by unique case ID rather than positional array order, and track actual case × browser outcomes separately. Verify SHA-256 hashes of all execution inputs (SUT source, lockfiles, runner, data, fixtures and specs) against the target revision before reusing pre-commit run evidence. Identify units that never started and cases without a business verdict.

## Triage

| Verdict | Use when |
| --- | --- |
| Passed | The target was reached and the specification assertions held. |
| Failed | The target was reached and observation violates the specification, including absence of a control when its presence is the target. |
| Blocked | A prerequisite prevented reaching the target. Record the checkpoint and link the root failure if known. |
| Environment issue | Runner, browser, target readiness or fixture environment prevented a valid observation. |
| Automation issue | Test code, synchronization or fixture logic prevented a reliable observation. |

Record this verdict alongside raw runner status. Keep the first failure and retry outcomes. Treat a timeout as a symptom and use the last valid checkpoint to classify it.

## Defect evidence

For a confirmed mismatch, draft one defect per supported root cause with case and requirement IDs, revision, browser, environment, reproduction, expected, observed actual, severity and evidence links. Keep static suspicions separate. Review logs, HTML reports, screenshots, `results.json` and trace archives for credential or token leaks before review or publication. Obtain missing evidence through an authorized reproduction or record the gap. Preserve genuine runner artifacts and label any redacted excerpts.

## Artifact retention

Preserve `runs/`, browsers, logs, isolated DBs, manifests, source copies and private audit records. Only after human approval, reclaim disk space by removing copied dependencies (`node_modules`) inside finished isolated SUT copies—never follow symlinks, use `git clean`, or touch workspace dependencies—then re-verify retained evidence, report reconciliation and hashes.

## HW04 submission check

Apply this section only for HW04. Use the assignment and existing analysis for quotas, report matrix and remaining submission deliverables.

- Verify each required feature × browser HTML report visibly shows `Run by: <StudentID>` and the ISO 8601 timestamp from that actual run. Record which cases could not be automated and why.
- Record verified defects in the Markdown report and GitHub Issues. Each issue needs a screenshot from the actual defect, with trace as supporting evidence if useful. Before publication use the entrypoint approval checkpoint. Mark unapproved publication or missing screenshots as pending deliverables.

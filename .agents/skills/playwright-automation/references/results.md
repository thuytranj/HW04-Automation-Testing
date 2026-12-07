# Execution, reporting and defects

## Run and reconcile

- Preflight the approved revision, runtime, browser binaries, target, authentication, fixtures and isolation. Check discovery against the feature/browser matrix. If a check fails, log which run units it prevents.
- Record actual run start time, runner status, exit code, revision, browser/project, selected cases and retries. Use distinct artifact paths per required run unit. Open each resulting report and verify visible attribution, counts and evidence links using the configured reporter. Reconcile distinct case IDs and actual case × browser outcomes separately. Identify units that never started and cases without a business verdict.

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

For a confirmed mismatch, draft one defect per supported root cause with case and requirement IDs, revision, browser, environment, reproduction, expected, observed actual, severity and evidence links. Keep static suspicions separate. Review logs, screenshots and traces for disclosure. Obtain missing evidence through an authorized reproduction or record the gap. Preserve genuine runner artifacts and label any redacted excerpts.

## HW04 submission check

Apply this section only for HW04. Use the assignment and existing analysis for quotas, report matrix and remaining submission deliverables.

- Verify each required feature × browser HTML report visibly shows `Run by: <StudentID>` and the ISO 8601 timestamp from that actual run. Record which cases could not be automated and why.
- Record verified defects in the Markdown report and GitHub Issues. Each issue needs a screenshot from the actual defect, with trace as supporting evidence if useful. Before publication use the entrypoint approval checkpoint. Mark unapproved publication or missing screenshots as pending deliverables.

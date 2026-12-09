# Audit records and provenance

Use the current log's conventions. If none exist, use stable IDs and linked entries for `ai_interaction`, `human_feedback`, `decision`, `change` and `correction`. Capture each interaction as it happens. Backfill in source order from authorized visible transcript, tool or artifact records. Deduplicate by transcript and turn ID plus record kind.

| Field | Record |
| --- | --- |
| Identity and source | Entry ID, stage, related IDs and exact source turn, range, artifact version or diff reference. |
| Tool and actor | Actual AI tool/platform, visible operation and model/version if known. Identify the author or operator for feedback and changes. |
| Datetime | Source event date/time with ISO 8601 offset or `Z` when known. Preserve source precision. Record capture time separately. Mark a missing event time `unknown` and attribute any recollection. |
| Prompt and output | Verbatim user prompt and user-visible AI output, including relevant actual tool results or stable references to the exact content. Preserve line breaks and attachment/version identity. A summary is optional and explicitly labeled. |
| Human feedback and decision | Feedback or attributed summary, reviewer, scope and dated source. Record the disposition as `proposed`, `approved`, `rejected`, `deferred` or `unconfirmed` as supported. |
| Change | Actor, actual files or artifacts, diff/revision, related decision ID and verification references. A proposal without evidence of application stays `pending`. |
| Completeness and visibility | Authorized audience, source access and any `missing`, `partial`, `unverified` or `redacted` fields. |

Check that cited sources resolve to the exact record, and verify SHA-256 hashes of all execution inputs when linking pre-commit run evidence to a committed revision. Append corrections with the changed field and supporting source. Keep prior records under the approved retention policy. Use an explicit `[REDACTED]` marker for publishable excerpts, and confirm no credentials or tokens appear in retained HTML reports, screenshots, trace archives, attachments or logs. Never copy a secret into the log to populate a verbatim field.

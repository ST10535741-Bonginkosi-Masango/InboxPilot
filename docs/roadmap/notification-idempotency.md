# Proposal: Plan duplicate-notification recovery after interrupted runs

Gmail notification delivery and Script Properties completion writes are not transactional. If execution stops after Gmail accepts a notification but before InboxPilot records completion, a retry can send a duplicate.

## Proposed implementation
- Add a deterministic notification event identifier derived from the Gmail message ID and classification fingerprint.
- Include the identifier in notification metadata/body in a way that can be searched in the Sent mailbox.
- Before retrying an ambiguous send, perform a bounded Sent-mail reconciliation check.
- Record the send state as pending/sent/unknown and retain the current explicit limitation that Gmail search is eventually consistent.
- Add tests for sent, not-sent, ambiguous and reconciliation-failure cases.

## Acceptance criteria
- A retry checks for a prior notification before sending again after an ambiguous interruption.
- Reconciliation is bounded and cannot scan the whole mailbox.
- Failures remain visible and do not silently mark a message complete.
- Documentation describes best-effort deduplication, not exactly-once delivery.

## Status
Planning proposal only. This branch records the scope and acceptance criteria; implementation and tests will be added in a follow-up change after the current blocking fixes are reviewed.

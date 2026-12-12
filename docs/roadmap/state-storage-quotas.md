# Proposal: Plan bounded processing state and Apps Script quota protection

Completed-message markers are retained indefinitely to prevent replay. Script Properties have finite storage and property-count limits, so a busy inbox can eventually exhaust the state store and stop processing.

## Proposed implementation
- Measure property count and approximate serialized storage before and after each run.
- Add threshold warnings and a clear health status before quotas are reached.
- Design a safe retention policy tied to the Gmail search lookback window, not arbitrary age alone.
- Consider moving durable processing state to a store designed for larger datasets if the target user volume requires it.
- Test quota-boundary behaviour and ensure a failed state write never advances the cursor.

## Acceptance criteria
- Storage usage and warning thresholds are visible in diagnostics.
- State-write failures stop cursor advancement.
- No retention policy can silently reprocess eligible old mail.
- Limits and migration options are documented.

## Status
Planning proposal only. This branch records the scope and acceptance criteria; implementation and tests will be added in a follow-up change after the current blocking fixes are reviewed.

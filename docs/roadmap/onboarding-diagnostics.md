# Proposal: Guided setup, preflight checks and operational diagnostics

## Risk
A typical business owner must manually create an Apps Script project, configure Script Properties, authorize Gmail, test Gemini, and install a trigger. Setup mistakes are difficult to diagnose without developer help.

## Proposed implementation
- Add a preflight function that checks required configuration, model reachability, Gmail authorization, trigger state and state-store health without sending customer notifications.
- Add a clear setup report with pass/warn/fail statuses and safe remediation steps.
- Provide a guided first-run sequence and a rollback/removal checklist.
- Ensure diagnostic output never prints API keys or email bodies.
- Add mocked tests for each preflight outcome.

## Acceptance criteria
- A new installer can identify missing configuration before the first production run.
- Diagnostics do not send notifications or mutate message processing state.
- Sensitive values are masked.
- Documentation is understandable to a non-developer owner.

## Status
Planning proposal only. This branch records the scope and acceptance criteria; implementation and tests will be added in a follow-up change after the current blocking fixes are reviewed.

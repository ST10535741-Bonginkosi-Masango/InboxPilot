# Live Gmail and Gemini acceptance matrix

The Node.js end-to-end tests mock Google services. They validate pipeline orchestration, not live Gmail, Gemini, Apps Script permissions, or delivery. This matrix is the required manual acceptance gate in a dedicated test environment.

## Preconditions

- Follow [Dedicated test environment](TEST-ENVIRONMENT.md).
- Use synthetic emails only.
- Keep the Gmail query restricted to `[INBOXPILOT-TEST]` messages.
- Keep message and Gemini budgets at five or fewer.
- Set the notification recipient to an inbox controlled by the tester.
- Keep recurring triggers disabled until manual acceptance is complete.

## Test cases

| ID | Scenario | Procedure | Pass condition |
|---|---|---|---|
| L01 | Configuration | Run `setupInboxPilot()` | Configuration validates; no secret is printed |
| L02 | Apps Script unit suite | Run `runInboxPilotUnitTests()` | Every test passes |
| L03 | Preview | Run `previewInboxPilot()` | Classification preview appears; no notification is sent; processing state and cursor remain unchanged |
| L04 | Basic live classification | Send one synthetic test email, then run `runInboxPilot()` | A valid classification is produced and one notification reaches the configured test recipient |
| L05 | Source-message safety | Inspect the original test email before and after L04 | Original message remains present and unchanged |
| L06 | Duplicate run | Run the pipeline again without adding a new test email | No duplicate alert is generated for the completed message |
| L07 | Gemini authentication failure | Temporarily use an invalid test key, run once, then restore the key | Failure is handled without exposing the key or response body; retry state is retained |
| L08 | Invalid model response | Use a controlled malformed-response test double in automated tests | Response validation rejects the payload; no unsafe notification is sent |
| L09 | Notification failure | Use a controlled test failure in automated tests | Processing does not incorrectly mark the notification complete |
| L10 | Interrupted-send recovery | Simulate interruption after send in a test harness; repeat the run | Sent-reference lookup prevents a duplicate when the reference is visible; eventual-consistency limitation is recorded |
| L11 | Concurrent execution | Start overlapping executions in the test project | Locking prevents simultaneous processing of the same work |
| L12 | State warning threshold | Exercise warning thresholds using test doubles | Warning is logged and processing behaviour matches the implementation |
| L13 | State critical threshold | Exercise critical thresholds using test doubles | Processing fails closed before new work is processed |
| L14 | Pagination/retry | Use synthetic messages across multiple pages and induce a retryable failure | Cursor does not skip failed work; retry resumes safely |
| L15 | Trigger lifecycle | Install and then remove the trigger after manual tests | Trigger is visible when installed and absent after removal |

## Evidence to retain

Record the date, Apps Script deployment version, source commit SHA, test account alias (not its credentials), test IDs, pass/fail result, and sanitized execution-log references. Do not save full email bodies, API keys, OAuth tokens, or screenshots containing personal information.

## Acceptance criteria

- L01–L07 and L11–L15 pass in the dedicated test environment.
- L08–L10 pass in automated fault-injection tests and the corresponding recovery behaviour is understood.
- No unexplained execution errors remain.
- No source email is modified.
- No API key, token, or unnecessary personal data appears in logs.
- Preview mode is proven not to send notifications or write processing state.

A failed case blocks client onboarding. Fix the cause, rerun the affected case and related regression tests, and record the new result. A green GitHub Actions run alone does not satisfy this acceptance matrix.

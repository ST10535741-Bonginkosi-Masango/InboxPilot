# Testing

## Unit tests

Run `runInboxPilotUnitTests()` from the Apps Script editor. The test runner covers classification validation, Gmail cursor decisions, retry-page retention, and notification-fingerprint pruning. It does not call Gmail, Gemini, or send notifications.

Expected result: **13/13 tests passed**.

## Manual integration test

Use a dedicated test Gmail account.

1. Add a small number of harmless test messages.
2. Set `GMAIL_QUERY` to a narrow search that matches only those messages.
3. Confirm the notification destination is your own test address.
4. Run `previewInboxPilot()` and inspect logs. Preview still calls Gemini and may incur API usage.
5. Confirm preview does not write processing state, change the cursor, or send notifications.
6. Run `runInboxPilot()` and confirm only the notification email is sent.
7. Run it again and verify completed messages are not repeatedly notified.
8. Temporarily use an invalid model name or controlled API failure to inspect retry behaviour.
9. Verify pagination with more matching threads than `MAX_THREADS` and more messages than `MAX_MESSAGES`.
10. Force a transient failure and verify the cursor stays on that page until the message is retried successfully.
11. Verify a failure-state persistence error also leaves the cursor on the current page.
12. Use a custom query matching older mail and verify completed messages remain skipped after 90 days.
13. Verify trigger installation and removal.
14. Review Apps Script executions and quotas.

Never test against a customer's live mailbox before obtaining informed permission and agreeing the data-handling terms.

## State-store health

InboxPilot estimates Script Properties usage before each run. It warns at approximately 350 KB or 4,000 properties and pauses processing at approximately 450 KB or 4,700 properties to preserve headroom. These are conservative application thresholds, not a promise about Google's quota enforcement. Individual serialized message-state values are also bounded to 8,000 JavaScript characters. Review the Apps Script project and archive/reset state only after confirming the configured Gmail search lookback will not replay old mail.

## Notification recovery

Before sending an attention notification, InboxPilot searches a bounded number of Sent threads for a deterministic delivery reference. If it finds the reference, it treats the earlier send as completed and avoids sending again. This helps recover from interruption after Gmail accepted a send but before Script Properties recorded completion. Gmail search is eventually consistent, so this remains best-effort deduplication and cannot guarantee exactly-once delivery. If Sent search fails, InboxPilot fails closed and retries later rather than sending blindly.

## Known delivery limitation

Gmail notification sending and Script Properties state persistence are not transactional. If execution stops after Gmail accepts a notification but before the completion marker is saved, a later run may send a duplicate. The application does not claim exactly-once notification delivery.

# End-to-end testing

This repository has two different test layers. The automated pipeline tests execute the real InboxPilot orchestration code in Node.js while replacing Gmail, Gemini, Script Properties and notification boundaries with deterministic test doubles. They verify control flow and safety properties; they do not contact Google services.

## Automated pipeline integration tests

Run:

```sh
npm test
```

The pipeline suite covers:

- A successful message path: candidate retrieval, classification, notification hand-off and completion marking.
- Preview mode: classification is exercised but no notification, processing-state write, cursor update or pruning occurs.
- A provider failure: failure state is recorded and the current Gmail page is retained for retry.

## Live Google-service acceptance test

Perform this only in a dedicated test Google account, never against a client's mailbox during initial validation.

1. Create a standalone Apps Script project for the test account and deploy the current `src/` contents with the manifest.
2. Add `GEMINI_API_KEY` and a test-only `NOTIFICATION_EMAIL` in Script Properties. Never commit either value.
3. Set `GMAIL_QUERY` to a narrow query matching only a harmless test message whose subject contains `[INBOXPILOT-E2E]`.
4. Set small processing budgets (for example `MAX_THREADS=5`, `MAX_MESSAGES=5`, `MAX_GEMINI_CALLS=5`).
5. Run `setupInboxPilot()` and `runInboxPilotUnitTests()`; confirm all checks pass.
6. Run `previewInboxPilot()`; confirm a Gemini classification appears in logs but no notification is sent and no processing cursor/state is changed.
7. Run `runInboxPilot()`; verify the test recipient receives one notification and the original message remains unchanged.
8. Run `runInboxPilot()` again; verify no second notification is sent for the completed message.
9. Inspect Apps Script Executions and logs. Confirm no API key, raw email body or unredacted test identifier is logged.
10. Remove the test trigger and revoke the test project's access when the test is complete.

Record the date, app version, test account type, test cases, pass/fail results and any observed errors in a private test record. Do not publish addresses, message content, API keys, execution identifiers or screenshots containing personal data.

## Release gate

A passing Node.js suite is not evidence that live Gmail authorization, Gemini API access, quotas or Gmail delivery work. Do not onboard a client until the live acceptance test has been completed successfully and the client has agreed to the data flow and access permissions.

# Testing

## Unit tests

Run `runInboxPilotUnitTests()` from the Apps Script editor. These tests cover output validation and safe defaults without calling Gmail or Gemini.

## Manual integration test

Use a dedicated test Gmail account.

1. Add a small number of harmless test messages.
2. Set `GMAIL_QUERY` to a narrow search that matches only those messages.
3. Confirm the notification destination is your own test address.
4. Run `previewInboxPilot()` and inspect logs. Preview still calls Gemini and may incur API usage.
5. Confirm no inbox messages are modified and no notification is sent.
6. Run `runInboxPilot()` and confirm only the notification email is sent.
7. Run it again and verify completed messages are not repeatedly notified.
8. Temporarily use an invalid model name or controlled API failure to inspect retry behaviour.
9. Verify trigger installation and removal.
10. Review Apps Script executions and quotas.

Never test against a customer's live mailbox before obtaining informed permission and agreeing the data-handling terms.

# Dedicated test environment

## Purpose

This runbook creates a separate Apps Script project and Gmail test account for validating InboxPilot without connecting it to a personal or customer mailbox. It is a human-operated setup: this repository does not contain a Google credential, Apps Script script ID, or unattended deployment secret.

## Isolation requirements

- Use a dedicated Google account and Gmail mailbox containing only synthetic test messages.
- Create a new standalone Apps Script project named `InboxPilot-Test`; do not reuse a production or personal project.
- Keep the test project's script ID in a local, ignored `.clasp.json`. Never commit it.
- Use a dedicated Gemini API key where possible, with usage limits/monitoring configured in the provider console.
- Set `NOTIFICATION_EMAIL` to an inbox controlled by the tester.
- Do not use real customer messages, sensitive personal data, or production credentials.
- Do not install a recurring trigger until manual preview and live acceptance have passed.

## Configure local clasp

From the repository root in PowerShell:

```powershell
Copy-Item .clasp.example.json .clasp.json
notepad .clasp.json
```

Replace only the placeholder script ID with the ID of the newly created test Apps Script project. Confirm `rootDir` remains `src`.

```powershell
clasp status
Get-Content .clasp.json
git status --short
```

Before proceeding, confirm:
- `.clasp.json` is ignored by Git and does not appear in `git status`.
- The script ID belongs to `InboxPilot-Test`.
- `clasp status` shows the expected files under `src`.
- No local source changes will be overwritten unexpectedly.

## Configure Script Properties

In the test Apps Script project, open **Project Settings → Script Properties** and add:

| Property | Test value |
|---|---|
| `GEMINI_API_KEY` | Dedicated test API key |
| `NOTIFICATION_EMAIL` | Tester-controlled inbox |
| `GMAIL_QUERY` | `subject:"[INBOXPILOT-TEST]"` |
| `MAX_THREADS` | `5` |
| `MAX_MESSAGES` | `5` |
| `MAX_GEMINI_CALLS` | `5` |
| `REDACT_SENSITIVE_DATA` | `true` |

Send only harmless synthetic messages with the exact test subject marker. Confirm the query returns only those messages before any live run.

## Deploy and verify

Only after checking the target project and working tree:

```powershell
clasp push
clasp open
```

In the Apps Script editor, inspect the uploaded files and manifest. Run `setupInboxPilot()`, review the requested permissions, and authorize only the dedicated test account. Run the unit tests and preview first. Follow [Live acceptance testing](E2E-TESTING.md) before running a live cycle.

## Cleanup

- Remove the time-driven trigger with `removeInboxPilotTrigger()`.
- Remove the test Script Properties, including the API key.
- Revoke the Apps Script project's Google account access when testing is complete.
- Delete the dedicated test Apps Script project and test Gmail messages/account only after retaining any needed non-sensitive test evidence.
- Never copy test credentials or data into a client project.

## Stop conditions

Stop and investigate if the script ID is uncertain, the Gmail query matches non-test messages, the notification destination is not controlled by the tester, the OAuth consent screen requests unexpected access, preview sends an email, or logs contain credentials or unnecessary message content.

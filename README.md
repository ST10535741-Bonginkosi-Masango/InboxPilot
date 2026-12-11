# InboxPilot

**AI-powered email attention assistant** built with Google Apps Script, Gmail and the Gemini API.

InboxPilot scans recent Gmail messages, identifies emails that may need attention, extracts urgency and deadlines, and sends a concise digest to the configured recipient. It is designed to assist the user—not to act as the user.

## Safety boundaries

- Read-only with respect to the user's inbox: InboxPilot does not reply to, forward, archive, label, or delete messages.
- It sends only its own notification email.
- It does not make commitments or take actions on the user's behalf.
- AI output is treated as untrusted data and validated before use.
- Email content may contain sensitive information. Review Google's service terms and your Gemini provider settings before enabling it.

## Architecture

```text
Time-driven trigger
       |
       v
Pipeline.gs ---- StateStore.gs
       |
       +---- GmailService.gs ---- GmailApp (read only)
       |
       +---- GeminiService.gs --- Gemini generateContent API
       |
       +---- Notifications.gs --- GmailApp.sendEmail (notification only)
       |
       +---- Config.gs ---------- Script Properties
```

## Requirements

- A Google account with Gmail.
- A Google Apps Script project.
- A Gemini API key and an available Gemini model.
- Node.js and `clasp` only if you want local development and deployment.

## Local project structure

```text
InboxPilot/
├── .clasp.example.json
├── .gitignore
├── README.md
├── CHANGELOG.md
├── LICENSE
├── appsscript.json
├── src/
│   ├── Config.gs
│   ├── GmailService.gs
│   ├── GeminiService.gs
│   ├── StateStore.gs
│   ├── Notifications.gs
│   ├── Pipeline.gs
│   ├── Triggers.gs
│   └── Tests.gs
├── docs/
│   ├── ARCHITECTURE.md
│   ├── CONFIGURATION.md
│   ├── DEPLOYMENT.md
│   ├── SECURITY.md
│   └── TESTING.md
└── tests/
    └── sample-classifications.json
```

## Quick start

1. Create a standalone Apps Script project at https://script.google.com.
2. In the Apps Script editor, create one `.gs` file for each file in `src/` and paste its contents. Alternatively, use `clasp` as described in `docs/DEPLOYMENT.md`.
3. Set Script Properties as described in `docs/CONFIGURATION.md`.
4. Run `setupInboxPilot()` manually and grant the requested permissions.
5. Run `previewInboxPilot()` and inspect the execution log. Preview does not send notifications or advance processing state, but it **does call Gemini** and may incur API usage.
6. Run `runInboxPilot()` manually to perform a real processing cycle.
7. Run `installInboxPilotTrigger()` to schedule recurring runs.

## Configuration

Required Script Properties:

| Property | Purpose |
|---|---|
| `GEMINI_API_KEY` | Gemini API key |
| `NOTIFICATION_EMAIL` | Address receiving InboxPilot alerts |

Optional properties and defaults are documented in `docs/CONFIGURATION.md`.

Never put API keys in source files, README files, screenshots, commits, or `.clasp.json`.

## Operational limits

InboxPilot uses bounded batches and a processing cursor to avoid attempting to process an unlimited inbox in one execution. Failed messages are retried with backoff. After repeated failures, a message is parked for later manual review. See `docs/ARCHITECTURE.md`.

## Current limitations

- This is a single-user Google Apps Script application, not a multi-tenant SaaS.
- It requires the user to authorize Gmail access.
- The Gemini API may process email text sent to it. Do not use with sensitive mail until the data-handling implications have been reviewed.
- Apps Script quotas and Gemini rate limits apply.
- Live Gmail/Gemini integration must be tested in the owner's account before production use.
- A syntax check or mock test does not prove the external services work correctly.

## Development

Use `clasp` to pull/push Apps Script source. See `docs/DEPLOYMENT.md`.

The pure helper tests can be run in Apps Script with `runInboxPilotUnitTests()`. External Gmail and Gemini integration tests require a real test account and are intentionally not automated by the unit-test runner.

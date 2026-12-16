# InboxPilot

**AI-powered email attention assistant** built with Google Apps Script, Gmail and the Gemini API.

InboxPilot scans recent Gmail messages, identifies emails that may need attention, extracts urgency and deadlines, and sends a concise notification to the configured recipient. It is designed to assist the user—not to act as the user.

## Safety boundaries

- Read-only with respect to source inbox messages: InboxPilot does not reply to, forward, archive, label, or delete them.
- It sends only its own notification email.
- It does not make commitments or take actions on the user's behalf.
- AI output is treated as untrusted data and validated before use.
- Email content may contain sensitive information. Review Google's service terms and Gemini provider settings before enabling it.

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

## Project structure

```text
InboxPilot/
├── .clasp.example.json
├── .gitignore
├── README.md
├── CHANGELOG.md
├── LICENSE
├── appsscript.json                 # Reference copy for manual setup
├── src/
│   ├── appsscript.json             # clasp manifest (rootDir: src)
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
2. Create one `.gs` file for each file in `src/` and paste its contents, or deploy with `clasp` using `docs/DEPLOYMENT.md`.
3. Set Script Properties described in `docs/CONFIGURATION.md`.
4. Run `setupInboxPilot()` and grant the requested permissions.
5. Run `runInboxPilotUnitTests()`.
6. Run `previewInboxPilot()` and inspect the execution log. Preview does not send notifications or change processing state/cursor, but it **does call Gemini** and may incur API usage.
7. Run `runInboxPilot()` manually to perform a real processing cycle.
8. Run `installInboxPilotTrigger()` to schedule recurring runs.

## Configuration

Required Script Properties:

| Property | Purpose |
|---|---|
| `GEMINI_API_KEY` | Gemini API key |
| `NOTIFICATION_EMAIL` | Address receiving InboxPilot alerts |

Optional properties and defaults are documented in `docs/CONFIGURATION.md`.

Never put API keys in source files, README files, screenshots, commits, or `.clasp.json`.

## Operational limits and known behaviour

- Gmail searches are processed in bounded pages; the saved cursor advances after fully scanned pages.
- A thread that is only partially scanned is revisited from that thread on the next run.
- Failed messages are retried with exponential backoff and eventually parked temporarily.
- Completed-message markers are retained so older messages that still match a custom Gmail query are not replayed. The records are compact and contain only completion status and timestamp; notification fingerprints are pruned after 30 days. Retained markers still consume Script Properties storage over time, so monitor Apps Script storage limits.
- Gmail search results can change as new mail arrives. Offset pagination is therefore best-effort over a changing search result set, not a durable Gmail history cursor.
- Before retrying an ambiguous notification, InboxPilot searches Sent mail for a deterministic delivery reference. This reduces duplicate notifications after interrupted runs, but Gmail search is eventually consistent and exactly-once delivery is not guaranteed.
- Script Properties usage is estimated before each run; processing pauses at conservative warning thresholds to avoid approaching storage quotas. These thresholds are guardrails, not Google quota guarantees.

## Current limitations

- This is a single-user Google Apps Script application, not a multi-tenant SaaS.
- It requires the user to authorize Gmail access.
- The Gemini API receives the email text selected for classification. Do not use with sensitive mail until data-handling implications have been reviewed.
- Apps Script quotas and Gemini rate limits apply.
- Live Gmail/Gemini integration must be tested in the owner's account before production use.
- Unit tests and syntax checks do not prove that external services work correctly.

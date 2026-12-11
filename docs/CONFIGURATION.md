# Configuration

In Apps Script, open **Project Settings → Script Properties** and add:

| Key | Required | Default | Description |
|---|---:|---|---|
| `GEMINI_API_KEY` | Yes | — | Gemini API key |
| `NOTIFICATION_EMAIL` | Yes | — | InboxPilot alert destination |
| `GEMINI_MODEL` | No | `gemini-2.0-flash` | Gemini model identifier |
| `GMAIL_QUERY` | No | `newer_than:3d -in:trash -in:spam` | Gmail search query |
| `MAX_THREADS` | No | `30` | Maximum threads searched per run |
| `MAX_MESSAGES` | No | `40` | Maximum messages examined per run |
| `MAX_GEMINI_CALLS` | No | `25` | Maximum new Gemini classifications per run |
| `MAX_RETRIES` | No | `5` | Failures before parking |
| `RETRY_BASE_MINUTES` | No | `15` | Initial retry delay |
| `PARKING_HOURS` | No | `24` | Delay after max retries |
| `SNIPPET_CHARS` | No | `6000` | Maximum email body characters sent for classification |

Keep keys private. Do not commit them. API model availability and pricing can change; verify the selected model in Google's current Gemini documentation.

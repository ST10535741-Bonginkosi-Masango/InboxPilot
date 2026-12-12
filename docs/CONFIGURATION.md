# Configuration

In Apps Script, open **Project Settings → Script Properties** and add:

| Key | Required | Default | Description |
|---|---:|---|---|
| `GEMINI_API_KEY` | Yes | — | Gemini API key |
| `NOTIFICATION_EMAIL` | Yes | — | InboxPilot alert destination |
| `GEMINI_MODEL` | No | `gemini-3.8-flash` | Gemini model identifier |
| `GMAIL_QUERY` | No | `newer_than:3d -in:trash -in:spam` | Gmail search query |
| `MAX_THREADS` | No | `30` | Maximum threads fetched per run |
| `MAX_MESSAGES` | No | `40` | Upper bound for candidate messages per run |
| `MAX_GEMINI_CALLS` | No | `25` | Maximum new Gemini classifications attempted per run |

The effective candidate-message limit is the lower of `MAX_MESSAGES` and `MAX_GEMINI_CALLS`. This ensures a fetched batch cannot contain more unanalysed candidates than the Gemini request budget.

| Key | Required | Default | Description |
|---|---:|---|---|
| `MAX_RETRIES` | No | `5` | Failures before parking |
| `RETRY_BASE_MINUTES` | No | `15` | Initial retry delay; doubles on each retry up to 24 hours |
| `PARKING_HOURS` | No | `24` | Delay before a parked message becomes eligible again |
| `SNIPPET_CHARS` | No | `6000` | Maximum email body characters sent for classification |
| `REDACT_SENSITIVE_DATA` | No | `true` | Redact detected email addresses, phone numbers and long numeric identifiers before Gemini analysis |

PII redaction is enabled by default before email fields are sent to Gemini. Set `REDACT_SENSITIVE_DATA=false` only if you have assessed the privacy implications and explicitly want to send unredacted fields. Pattern-based redaction is not guaranteed anonymisation: it may miss sensitive formats or redact ordinary numbers. Review your data-handling obligations and the provider's terms before using real customer email.

Keep keys private. Do not commit them. The default model is `gemini-3.8-flash`, currently listed as a stable Gemini Developer API model. Google can change model availability and pricing; check the current model lifecycle documentation before changing the configured model.

# Proposal: Plan email data minimization before Gemini analysis

InboxPilot currently sends selected email sender, subject, date and body text to Gemini. The current documentation warns about this, but the application does not minimize or redact personal data before the request.

## Proposed implementation
- Add a configurable redaction layer before prompt construction.
- Start with conservative, documented patterns for email addresses, phone numbers and long numeric identifiers.
- Preserve message structure and useful business context where possible.
- Make the limitation explicit: pattern redaction is not a guarantee of anonymization and can both miss and over-redact data.
- Add unit tests with representative examples and false-positive cases.
- Document provider data handling, user consent and an opt-out path.

## Acceptance criteria
- Raw email body is not passed to the Gemini request builder when redaction is enabled.
- Tests prove configured patterns are redacted and ordinary non-sensitive text is preserved.
- Logs and notifications never contain the unredacted body.
- Documentation clearly explains residual privacy risk.

## Status
Planning proposal only. This branch records the scope and acceptance criteria; implementation and tests will be added in a follow-up change after the current blocking fixes are reviewed.

# Release and demo preparation

## Product description

**InboxPilot is an AI-powered email attention assistant for Gmail.** It reviews a bounded set of recent messages, estimates which may need attention, identifies urgency and deadlines, and sends a concise notification to a configured address. It is designed to support a person—not replace their judgement.

## Claims we can make

- Uses Google Apps Script, Gmail and the Gemini API.
- Provides preview mode and bounded processing budgets.
- Validates model output before using it.
- Redacts selected common personal-data patterns by default.
- Sends its own notifications and does not reply to, forward, archive, label or delete source emails.
- Includes automated tests for core logic and pipeline orchestration.

## Claims we must not make yet

- POPIA compliant or legally certified.
- Production proven or suitable for every business.
- 100% accurate, zero missed emails, or guaranteed delivery.
- Exactly-once notification delivery.
- Fully autonomous email management.
- Secure for highly sensitive or regulated mail without a separate assessment.
- Multi-tenant SaaS or enterprise-ready.

## Safe demo script

Use only synthetic messages in a dedicated demo Gmail account.

1. Explain the problem: important email can be buried in a busy inbox.
2. Show the narrow test query and the configured notification destination.
3. Show a synthetic email marked `[INBOXPILOT-DEMO]`.
4. Run preview and explain that it calls Gemini but does not send notifications or write processing state.
5. Show the classification result and explain that AI output can be wrong.
6. Run a controlled live cycle and show the resulting notification.
7. Open the original synthetic email and confirm it remains unchanged.
8. Run again to demonstrate duplicate suppression behaviour, while explaining that delivery recovery is best-effort.
9. Show the safety boundaries and explain the permissions and data flow.
10. Close by describing the supervised pilot process, not promising automatic deployment.

Never show a real inbox, client email, API key, OAuth token, Apps Script project ID, execution log containing personal data, or private account settings.

## Release gate

- [ ] Security, reliability and test PRs are merged.
- [ ] Main-branch CI is green.
- [ ] Dedicated test environment has passed the live acceptance matrix.
- [ ] Privacy/data-protection review is documented.
- [ ] First-client pilot process and incident procedure are ready.
- [ ] README and configuration docs match the deployed code.
- [ ] Changelog records the release and known limitations.
- [ ] Demo uses synthetic data only.
- [ ] A release tag/version is chosen only after acceptance is complete.

## Release record

Record version, source commit SHA, Apps Script deployment version, date, test evidence, known issues, reviewer and rollback instructions. A GitHub release is not evidence of a successful Apps Script deployment or client pilot.

## Pricing discovery

Do not publish a fixed price until the pilot clarifies support effort, Gemini usage, Apps Script quota constraints, client onboarding time and ongoing maintenance. Gather willingness-to-pay feedback during the pilot and quote only after defining the service scope, support expectations and data-processing responsibilities.

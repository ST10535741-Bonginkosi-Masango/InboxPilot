# First-client pilot operations

## Pilot objective

Validate whether InboxPilot reliably highlights messages that need attention while keeping the mailbox owner in control. This is a limited, supervised pilot—not an unattended email-management service or a multi-tenant SaaS offering.

## Entry criteria

Do not start until:
- The security, reliability and pipeline-test PRs are merged.
- The dedicated test environment has passed the live acceptance matrix.
- The client has received and accepted the privacy/permission explanation.
- The data-protection review has a documented go decision and any legal requirements have been addressed.
- A named client contact and technical operator are available during the pilot.
- The client has approved the Gmail query, notification recipient, processing hours and escalation path.

## Onboarding sequence

1. Hold a short discovery call to define the inbox scope and what counts as important.
2. Explain Gmail read/send permissions, Gemini processing, redaction limits, retention, known failure modes and the fact that classification can be wrong.
3. Provide the privacy notice and written authorisation/operator terms for review.
4. Agree the narrowest useful Gmail query and the alert recipient.
5. Create a dedicated Apps Script project for this client; do not reuse another client's project or credentials.
6. Configure a small message and Gemini-call budget.
7. Test with synthetic messages first, then a small client-approved sample.
8. Review every classification with the client before enabling any recurring trigger.
9. Start with supervised operation and a documented pause/rollback procedure.

## Pilot operating rules

- InboxPilot sends notifications only; it does not reply, forward, archive, label, delete, or otherwise modify source messages.
- A human remains responsible for deciding what to do with each email.
- Do not enable broad mailbox queries or increase budgets without client approval.
- Do not process highly sensitive or regulated mail during the initial pilot.
- Do not promise complete detection, zero missed messages, or exactly-once notifications.
- Pause immediately if the wrong mailbox is connected, the query scope expands unexpectedly, notifications go to an unauthorised address, or credentials/data appear in logs.

## Suggested pilot review cadence

| Checkpoint | Review |
|---|---|
| Before start | Permissions, scope, privacy notice, test results and rollback |
| First supervised session | Relevance, urgency accuracy, false positives and missed items |
| Daily during first week | Delivery, duplicate alerts, errors, state growth and client feedback |
| End of week | Accuracy sample, usefulness, failure history and whether scope should change |
| End of pilot | Written client decision: stop, extend with changes, or proceed to a separately approved rollout |

## Metrics

Track a small, agreed sample:
- Relevant alerts / reviewed alerts.
- False-positive alerts.
- Missed important messages found during manual review.
- Duplicate notifications.
- Notification delivery failures.
- Gemini/API failures and retries.
- Average time from message arrival to alert.
- Client-rated usefulness and trust.

Do not use these metrics to claim universal accuracy from a small sample. Record sample size and review method.

## Pause and exit

To pause: remove the trigger, confirm no further executions are scheduled, and notify the client. To exit: remove client-specific Script Properties, revoke the Apps Script project's Google access, agree how stored state and logs are handled, and document completion. Retain only records required by the agreed contract or law.

# Client data protection review

This is an engineering and operational review aid, not legal advice, a legal opinion, or a claim that InboxPilot is POPIA compliant. Obtain qualified South African privacy/legal advice before processing a client's personal information.

## Data-flow inventory

| Stage | Data involved | Purpose | Control / review question |
|---|---|---|---|
| Gmail search | Message IDs, thread metadata and matching messages | Find candidate mail | Is the query narrow, necessary and approved by the mailbox owner? |
| Message extraction | Selected sender/subject/body fields | Build classification input | Are fields and body length limited to what is needed? |
| Redaction | Detected email addresses, phone numbers and long numeric identifiers | Reduce disclosure | Pattern redaction is incomplete; what sensitive formats remain? |
| Gemini API | Selected, bounded, redacted message fields and prompt | Classify attention and urgency | Has the controller reviewed provider terms, processing location, retention, account settings and transfer implications? |
| State storage | Message identifiers/fingerprints, retry status, timestamps and cursor | Prevent repeat work and recover failures | Is retention proportionate and periodically reviewed? |
| Notification | Classification summary, urgency and selected message context | Alert the configured recipient | Is the recipient authorised and is the content minimised? |
| Logs | Execution and error metadata | Troubleshooting | Are message bodies, secrets and unnecessary identifiers excluded? |

## Before connecting a client mailbox

- [ ] Identify the client and the party determining the purpose and means of processing.
- [ ] Document the specific purpose and lawful basis for processing.
- [ ] Determine whether InboxPilot is acting as an operator/service provider and document the required written arrangement.
- [ ] Provide a clear privacy notice before access is granted.
- [ ] Obtain documented, informed authorisation from an appropriately authorised mailbox owner.
- [ ] Explain Gmail read and send permissions in plain language.
- [ ] Explain that selected email content is sent to the Gemini API and identify the provider.
- [ ] Review provider terms, data retention, data use, processing locations and cross-border transfer implications.
- [ ] Assess whether a privacy impact assessment or other risk assessment is required.
- [ ] Define retention periods for Apps Script state, logs and notification emails.
- [ ] Define access controls, incident contacts, breach escalation and revocation procedures.
- [ ] Agree how the client can pause or terminate processing and how data is deleted.
- [ ] Test with synthetic data before connecting any real mailbox.

## Technical safeguards to verify

- [ ] API keys exist only in Apps Script Script Properties and are not logged.
- [ ] Gemini credentials are sent in the request header, not URL query parameters.
- [ ] Sensitive-data redaction is enabled and tested; it is not described as anonymisation.
- [ ] Gmail search is restricted to the approved mailbox scope.
- [ ] Notifications go only to the approved recipient.
- [ ] Source emails are not replied to, forwarded, archived, labelled or deleted.
- [ ] Logs and stored state contain only the minimum information required.
- [ ] Access to the Apps Script project is limited to authorised operators.
- [ ] A tested procedure exists to remove triggers, revoke OAuth access and remove stored configuration.

## Incident response minimum

If a credential is exposed, unexpected email is processed, a notification is misdirected, or unauthorised access is suspected:

1. Pause processing and remove the time-driven trigger.
2. Revoke or rotate the affected API credential and revoke Google access if needed.
3. Preserve only necessary, access-controlled evidence; do not circulate email contents or secrets.
4. Notify the designated client contact promptly under the agreed incident process.
5. Assess scope, affected data subjects, provider involvement and any applicable notification obligations with qualified counsel.
6. Document the cause, containment, remediation and approval before restarting.

## Decision record

Do not mark this review complete merely because the checklist is filled in. Record the reviewer, date, client/project, evidence, unresolved risks, legal advice obtained where applicable, and explicit go/no-go decision.

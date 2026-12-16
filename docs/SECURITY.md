# Security and privacy

- Gmail read access is used to inspect messages.
- Gmail send access is used only to send InboxPilot notifications.
- Only the configured, bounded email fields are sent to the Gemini API for classification; detected email addresses, phone numbers and long numeric identifiers are redacted by default. Pattern redaction is not anonymisation.
- The Gemini API key is sent in the `x-goog-api-key` request header, not embedded in the request URL.
- API credentials belong in Apps Script Script Properties, never in source code.
- Do not use this project with highly sensitive or regulated email until the data flow, provider retention terms, account controls and applicable legal obligations have been reviewed.
- Treat email text and model output as untrusted input.
- Never add automatic reply, forwarding, deletion, payment, or account-changing actions without a separate security design and explicit user approval.
- Use a dedicated test Gmail account for development.
- Restrict access to the Apps Script project and its execution logs.
- Revoke the Apps Script project's access from Google Account security settings if you stop using it.

## GitHub Actions security

The CI workflow is limited to syntax and unit testing:

- The workflow grants the GitHub token `contents: read` only; it does not need write access.
- Third-party actions are pinned to full commit SHAs rather than mutable version tags.
- Checkout uses `persist-credentials: false`, so the repository token is not left in the local Git configuration for later test commands.
- Automatic package-manager caching is disabled because this project does not need dependency caching.
- The job has a 10-minute timeout to bound runner use.
- The workflow does not receive application secrets and does not deploy to Google Apps Script.

Review workflow permissions and action pins whenever the CI workflow changes. Update pinned SHAs deliberately after checking the upstream release and its security notes.

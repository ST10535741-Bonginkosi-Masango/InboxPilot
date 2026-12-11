# Security and privacy

- Gmail read access is used to inspect messages.
- Gmail send access is used only to send InboxPilot notifications.
- Email bodies are sent to the configured Gemini API for classification.
- API credentials belong in Apps Script Script Properties, never in source code.
- Do not use this project with highly sensitive or regulated email until the data flow, provider retention terms, account controls and applicable legal obligations have been reviewed.
- Treat email text and model output as untrusted input.
- Never add automatic reply, forwarding, deletion, payment, or account-changing actions without a separate security design and explicit user approval.
- Use a dedicated test Gmail account for development.
- Restrict access to the Apps Script project and its execution logs.
- Revoke the Apps Script project's access from Google Account security settings if you stop using it.

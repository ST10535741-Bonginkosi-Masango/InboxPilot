function sendAttentionNotification_(message, analysis, config, fingerprint) {
  if (isFingerprintSent_(fingerprint)) return false;
  const subject = '[' + analysis.priority.toUpperCase() + '] InboxPilot: ' + message.subject;
  const lines = [
    'InboxPilot identified an email that may need your attention.',
    '',
    'From: ' + message.from,
    'Subject: ' + message.subject,
    'Received: ' + message.date,
    'Priority: ' + analysis.priority,
    'Category: ' + analysis.category,
    'Summary: ' + analysis.summary,
    'Suggested next step: ' + analysis.suggested_action,
    'Deadline: ' + (analysis.deadline || 'No explicit deadline detected'),
    'AI confidence: ' + Math.round(analysis.confidence * 100) + '%',
    '',
    'This is an AI-generated suggestion. Review the original email before acting.',
    'InboxPilot does not reply to or modify your emails.'
  ];
  GmailApp.sendEmail(config.notificationEmail, subject, lines.join('\n'), {
    name: 'InboxPilot'
  });
  return true;
}

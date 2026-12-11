function fetchCandidateMessages_(config, start) {
  const threads = GmailApp.search(config.gmailQuery, start, config.maxThreads);
  const candidates = [];
  threads.forEach(thread => {
    thread.getMessages().forEach(message => {
      if (candidates.length >= config.maxMessages) return;
      if (message.isInTrash()) return;
      const id = message.getId();
      const state = getMessageState_(id);
      if (state.status === 'done') return;
      if (state.status === 'parked' && state.nextAttemptAt && Date.now() < state.nextAttemptAt) return;
      if (state.nextAttemptAt && Date.now() < state.nextAttemptAt) return;
      candidates.push({
        id: id,
        threadId: thread.getId(),
        from: safeText_(message.getFrom(), 500),
        subject: safeText_(message.getSubject() || '(no subject)', 500),
        date: message.getDate().toISOString(),
        plainBody: safeText_(message.getPlainBody(), config.includeSnippetChars)
      });
    });
  });
  return { threadsFound: threads.length, candidates: candidates };
}

function getMessageState_(messageId) {
  const raw = PropertiesService.getScriptProperties().getProperty(IP.MESSAGE_PREFIX + messageId);
  if (!raw) return { status: 'new', attempts: 0 };
  try { return JSON.parse(raw); } catch (e) { return { status: 'new', attempts: 0 }; }
}

function safeText_(value, maxLength) {
  return String(value || '').replace(/\u0000/g, '').slice(0, maxLength);
}

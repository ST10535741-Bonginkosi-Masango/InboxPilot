/**
 * Fetches a bounded batch from Gmail.
 *
 * A thread is only counted as fully scanned when every message in it has
 * been considered. If the message limit is reached part-way through a
 * thread, the cursor remains at that thread so the next run can continue it.
 * Messages waiting for retry are reported so the pipeline can hold its page.
 */
function fetchCandidateMessages_(config, start) {
  const threads = GmailApp.search(config.gmailQuery, start, config.maxThreads);
  // Keep the fetched batch within both the message and Gemini-call budgets.
  const candidateLimit = Math.max(1, Math.min(config.maxMessages, config.maxGeminiCalls));
  const candidates = [];
  let threadsScanned = 0;
  let stoppedPartWayThroughThread = false;
  let deferredCount = 0;

  for (const thread of threads) {
    const messages = thread.getMessages();

    for (const message of messages) {
      if (candidates.length >= candidateLimit) {
        stoppedPartWayThroughThread = true;
        break;
      }

      if (message.isInTrash()) continue;

      const id = message.getId();
      const state = getMessageState_(id);
      const nextAttemptAt = Number(state.nextAttemptAt || 0);

      if (state.status === 'done') continue;
      if (nextAttemptAt && Date.now() < nextAttemptAt) {
        deferredCount++;
        continue;
      }

      candidates.push({
        id: id,
        threadId: thread.getId(),
        from: safeText_(message.getFrom(), 500),
        subject: safeText_(message.getSubject() || '(no subject)', 500),
        date: message.getDate().toISOString(),
        plainBody: safeText_(message.getPlainBody(), config.includeSnippetChars)
      });
    }

    if (stoppedPartWayThroughThread) break;
    threadsScanned++;
  }

  return {
    threadsFound: threads.length,
    threadsScanned: threadsScanned,
    stoppedPartWayThroughThread: stoppedPartWayThroughThread,
    deferredCount: deferredCount,
    candidates: candidates
  };
}


function getMessageState_(messageId) {
  const raw = PropertiesService.getScriptProperties()
    .getProperty(IP.MESSAGE_PREFIX + messageId);

  if (!raw) return { status: 'new', attempts: 0 };

  try {
    const state = JSON.parse(raw);
    return state && typeof state === 'object'
      ? state
      : { status: 'new', attempts: 0 };
  } catch (error) {
    Logger.log('Invalid state for message ' + messageId + ': ' + error.message);
    return { status: 'new', attempts: 0 };
  }
}


function safeText_(value, maxLength) {
  return String(value || '').replace(/\u0000/g, '').slice(0, maxLength);
}

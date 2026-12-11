function runInboxPilot() {
  return executeInboxPilot_(false);
}

function previewInboxPilot() {
  return executeInboxPilot_(true);
}

function executeInboxPilot_(previewOnly) {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) {
    Logger.log('Another InboxPilot execution is already running. Exiting.');
    return;
  }

  const started = Date.now();
  const result = { preview: previewOnly, examined: 0, classified: 0, notified: 0, skipped: 0, failed: 0 };
  try {
    const config = getConfig_();
    const cursor = Number(PropertiesService.getScriptProperties().getProperty(IP.CURSOR_KEY) || 0);
    const batch = fetchCandidateMessages_(config, cursor);
    let geminiCalls = 0;

    batch.candidates.forEach(message => {
      result.examined++;
      try {
        let state = getMessageState_(message.id);
        let analysis = state.analysis || null;

        if (!analysis) {
          if (geminiCalls >= config.maxGeminiCalls) {
            result.skipped++;
            return;
          }
          // Persist a processing marker before the external call to reduce duplicate work.
          state.status = 'processing';
          state.updatedAt = Date.now();
          saveMessageState_(message.id, state);
          analysis = classifyEmailWithGemini_(message, config);
          geminiCalls++;
          result.classified++;
          if (!previewOnly) saveAnalysis_(message.id, analysis);
        }

        if (!analysis.needs_attention) {
          if (!previewOnly) markMessageDone_(message.id, makeFingerprint_(message.id, analysis));
          result.skipped++;
          return;
        }

        const fingerprint = makeFingerprint_(message.id, analysis);
        if (previewOnly) {
          Logger.log('[PREVIEW] ' + analysis.priority.toUpperCase() + ' | ' + message.subject +
            ' | ' + analysis.summary + ' | suggested: ' + analysis.suggested_action);
          result.notified++;
          return;
        }

        const sent = sendAttentionNotification_(message, analysis, config, fingerprint);
        markMessageDone_(message.id, fingerprint);
        if (sent) result.notified++;
        else result.skipped++;
      } catch (error) {
        result.failed++;
        Logger.log('Message ' + message.id + ' failed: ' + error.message);
        if (!previewOnly) recordFailure_(message.id, error, config);
      }
    });

    if (!previewOnly) {
      PropertiesService.getScriptProperties().setProperty(IP.CURSOR_KEY, '0');
      PropertiesService.getScriptProperties().setProperty(IP.LAST_RUN_KEY, new Date().toISOString());
      pruneOldState_();
    }
    Logger.log('InboxPilot result: ' + JSON.stringify(result) + ' durationMs=' + (Date.now() - started));
    return result;
  } finally {
    lock.releaseLock();
  }
}

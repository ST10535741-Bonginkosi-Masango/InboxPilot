function runInboxPilot() {
  return executeInboxPilot_(false);
}


/**
 * Read-only preview. It may call Gemini (and use API quota), but it does not
 * write Script Properties, send notifications, or advance the Gmail cursor.
 */
function previewInboxPilot() {
  return executeInboxPilot_(true);
}


function executeInboxPilot_(previewOnly) {
  const lock = LockService.getScriptLock();

  if (!lock.tryLock(5000)) {
    Logger.log('Another InboxPilot execution is already running. Exiting.');
    return { skipped: true, reason: 'lock_unavailable' };
  }

  const started = Date.now();
  const result = {
    preview: previewOnly,
    examined: 0,
    classified: 0,
    notified: 0,
    skipped: 0,
    failed: 0
  };

  try {
    const config = getConfig_();
    const properties = PropertiesService.getScriptProperties();
    const storeHealth = getStateStoreHealth_();
    if (storeHealth.critical) {
      throw new Error('InboxPilot state storage is near its safety limit. Pause processing and review the state-store diagnostics before continuing.');
    }
    if (storeHealth.warning) {
      Logger.log('WARNING: state store is approaching its safety limit: ' + JSON.stringify(storeHealth));
    }
    const cursor = Math.max(0, Number(properties.getProperty(IP.CURSOR_KEY) || 0));
    const batch = fetchCandidateMessages_(config, cursor);
    let geminiCalls = 0;
    let pageHadFailure = false;

    for (const message of batch.candidates) {
      result.examined++;

      try {
        let state = getMessageState_(message.id);
        let analysis = state.analysis || null;

        if (!analysis) {
          if (geminiCalls >= config.maxGeminiCalls) {
            result.skipped++;
            continue;
          }

          // Count attempts, not only successful responses, to enforce the cap.
          geminiCalls++;

          if (!previewOnly) {
            state.status = 'processing';
            state.updatedAt = Date.now();
            saveMessageState_(message.id, state);
          }

          analysis = classifyEmailWithGemini_(message, config);
          result.classified++;

          if (!previewOnly) saveAnalysis_(message.id, analysis);
        }

        if (!analysis.needs_attention) {
          if (!previewOnly) {
            markMessageDone_(message.id, makeFingerprint_(message.id, analysis));
          }
          result.skipped++;
          continue;
        }

        const fingerprint = makeFingerprint_(message.id, analysis);

        if (previewOnly) {
          Logger.log(
            '[PREVIEW] ' + analysis.priority.toUpperCase() +
            ' | ' + message.subject +
            ' | ' + analysis.summary +
            ' | suggested: ' + analysis.suggested_action
          );
          result.notified++;
          continue;
        }

        const sent = sendAttentionNotification_(message, analysis, config, fingerprint);
        markMessageDone_(message.id, fingerprint);

        if (sent) result.notified++;
        else result.skipped++;

      } catch (error) {
        pageHadFailure = true;
        result.failed++;
        Logger.log('Message ' + message.id + ' failed: ' + error.message);

        if (!previewOnly) {
          try {
            recordFailure_(message.id, error, config);
          } catch (stateError) {
            Logger.log(
              'Could not persist failure state for ' + message.id +
              ': ' + stateError.message
            );
          }
        }
      }
    }

    if (!previewOnly) {
      const nextCursor = calculateNextCursor_(
        cursor,
        batch.threadsFound,
        batch.threadsScanned,
        batch.stoppedPartWayThroughThread,
        config.maxThreads,
        batch.deferredCount > 0,
        pageHadFailure
      );

      properties.setProperty(IP.CURSOR_KEY, String(nextCursor));
      properties.setProperty(IP.LAST_RUN_KEY, new Date().toISOString());
      pruneOldState_();
    }

    Logger.log(
      'InboxPilot result: ' + JSON.stringify(result) +
      ' durationMs=' + (Date.now() - started)
    );
    return result;

  } finally {
    lock.releaseLock();
  }
}


/**
 * Calculate the next GmailApp.search() offset.
 * Hold the current page while a message is deferred for retry or a processing
 * failure occurred. This keeps unfinished work discoverable until it is due.
 */
function calculateNextCursor_(currentCursor, threadsFound, threadsScanned,
                              stoppedPartWayThroughThread, pageSize,
                              hasDeferredMessages, pageHadFailure) {
  if (pageHadFailure || hasDeferredMessages) return currentCursor;
  if (threadsFound === 0) return 0;
  if (stoppedPartWayThroughThread) return currentCursor + threadsScanned;
  if (threadsScanned < threadsFound) return currentCursor + threadsScanned;
  if (threadsFound < pageSize) return 0;
  return currentCursor + threadsScanned;
}

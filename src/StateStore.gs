function saveMessageState_(messageId, state) {
  PropertiesService.getScriptProperties().setProperty(
    IP.MESSAGE_PREFIX + messageId,
    JSON.stringify(state)
  );
}


function saveAnalysis_(messageId, analysis) {
  const state = getMessageState_(messageId);
  state.status = 'analyzed';
  state.analysis = analysis;
  state.updatedAt = Date.now();
  saveMessageState_(messageId, state);
}


function markMessageDone_(messageId, fingerprint) {
  const properties = PropertiesService.getScriptProperties();
  const state = getMessageState_(messageId);

  state.status = 'done';
  state.completedAt = Date.now();
  state.updatedAt = Date.now();
  state.fingerprint = fingerprint;

  saveMessageState_(messageId, state);
  properties.setProperty(
    IP.FINGERPRINT_PREFIX + fingerprint,
    String(Date.now())
  );
}


function recordFailure_(messageId, error, config) {
  const state = getMessageState_(messageId);
  state.attempts = Number(state.attempts || 0) + 1;
  state.lastError = safeText_(
    error && error.message ? error.message : error,
    500
  );
  state.updatedAt = Date.now();

  if (state.attempts >= config.maxRetries) {
    state.status = 'parked';
    state.nextAttemptAt =
      Date.now() + config.parkingHours * 60 * 60 * 1000;
  } else {
    state.status = 'retry';
    const delayMinutes = Math.min(
      config.retryBaseMinutes * Math.pow(2, state.attempts - 1),
      1440
    );
    state.nextAttemptAt = Date.now() + delayMinutes * 60 * 1000;
  }

  saveMessageState_(messageId, state);
}


function isFingerprintSent_(fingerprint) {
  return !!PropertiesService.getScriptProperties().getProperty(
    IP.FINGERPRINT_PREFIX + fingerprint
  );
}


function makeFingerprint_(messageId, analysis) {
  const raw = [messageId, analysis.priority, analysis.summary].join('|');
  const digest = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    raw
  );

  return Utilities.base64EncodeWebSafe(digest).replace(/=+$/, '');
}


/**
 * Keep retryable/active records. Prune completed message records after 90 days
 * and notification fingerprints after 30 days to control Script Properties use.
 */
function pruneOldState_() {
  const properties = PropertiesService.getScriptProperties();
  const all = properties.getProperties();
  const now = Date.now();
  const fingerprintCutoff = now - 30 * 24 * 60 * 60 * 1000;
  const messageCutoff = now - 90 * 24 * 60 * 60 * 1000;

  Object.keys(all).forEach(key => {
    if (key.startsWith(IP.FINGERPRINT_PREFIX)) {
      const timestamp = Number(all[key]);
      if (Number.isFinite(timestamp) && timestamp < fingerprintCutoff) {
        properties.deleteProperty(key);
      }
      return;
    }

    if (!key.startsWith(IP.MESSAGE_PREFIX)) return;

    try {
      const state = JSON.parse(all[key]);
      if (state.status !== 'done') return;

      const timestamp = Number(state.completedAt || state.updatedAt || 0);
      if (timestamp && timestamp < messageCutoff) {
        properties.deleteProperty(key);
      }
    } catch (error) {
      // Preserve malformed state for investigation instead of deleting it.
      Logger.log('Could not inspect state record ' + key + ': ' + error.message);
    }
  });
}

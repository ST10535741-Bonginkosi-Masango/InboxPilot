function saveMessageState_(messageId, state) {
  const serialized = JSON.stringify(state);
  if (serialized.length > 8000) {
    throw new Error('Message state exceeds the safe per-property size limit.');
  }
  PropertiesService.getScriptProperties().setProperty(
    IP.MESSAGE_PREFIX + messageId,
    serialized
  );
}


function getStateStoreMetrics_(allProperties) {
  const keys = Object.keys(allProperties || {});
  const estimatedBytes = keys.reduce((total, key) =>
    total + (String(key).length + String(allProperties[key]).length) * 2, 0);
  return { propertyCount: keys.length, estimatedBytes: estimatedBytes };
}


function getStateStoreHealth_() {
  const metrics = getStateStoreMetrics_(PropertiesService.getScriptProperties().getProperties());
  return {
    propertyCount: metrics.propertyCount,
    estimatedBytes: metrics.estimatedBytes,
    warning: metrics.estimatedBytes >= 350000 || metrics.propertyCount >= 4000,
    critical: metrics.estimatedBytes >= 450000 || metrics.propertyCount >= 4700
  };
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
  const completedAt = Date.now();

  // Keep only the marker needed to suppress replay of completed messages.
  saveMessageState_(messageId, {
    status: 'done',
    completedAt: completedAt
  });

  properties.setProperty(
    IP.FINGERPRINT_PREFIX + fingerprint,
    String(completedAt)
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
 * Return expired fingerprint keys only. Completed-message markers are retained
 * so a still-matching older Gmail message cannot be reclassified and notified.
 */
function getExpiredFingerprintKeys_(allProperties, cutoff) {
  return Object.keys(allProperties).filter(key => {
    if (!key.startsWith(IP.FINGERPRINT_PREFIX)) return false;
    const timestamp = Number(allProperties[key]);
    return Number.isFinite(timestamp) && timestamp < cutoff;
  });
}


/**
 * Remove expired notification fingerprints. Completed-message markers are
 * intentionally retained for as long as their Gmail messages remain eligible
 * under the configured search query. This trades some Script Properties
 * storage growth for protection against replaying old matching messages.
 */
function pruneOldState_() {
  const properties = PropertiesService.getScriptProperties();
  const all = properties.getProperties();
  const fingerprintCutoff = Date.now() - 30 * 24 * 60 * 60 * 1000;

  getExpiredFingerprintKeys_(all, fingerprintCutoff).forEach(key => {
    properties.deleteProperty(key);
  });
}

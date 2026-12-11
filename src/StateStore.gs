function saveMessageState_(messageId, state) {
  PropertiesService.getScriptProperties().setProperty(
    IP.MESSAGE_PREFIX + messageId, JSON.stringify(state)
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
  const p = PropertiesService.getScriptProperties();
  const state = getMessageState_(messageId);
  state.status = 'done';
  state.completedAt = Date.now();
  state.fingerprint = fingerprint;
  saveMessageState_(messageId, state);
  p.setProperty(IP.FINGERPRINT_PREFIX + fingerprint, String(Date.now()));
}

function recordFailure_(messageId, error, config) {
  const state = getMessageState_(messageId);
  state.attempts = (state.attempts || 0) + 1;
  state.lastError = safeText_(error && error.message ? error.message : error, 500);
  state.updatedAt = Date.now();
  if (state.attempts >= config.maxRetries) {
    state.status = 'parked';
    state.nextAttemptAt = Date.now() + config.parkingHours * 60 * 60 * 1000;
  } else {
    state.status = 'retry';
    const delay = Math.min(config.retryBaseMinutes * Math.pow(2, state.attempts - 1), 1440);
    state.nextAttemptAt = Date.now() + delay * 60 * 1000;
  }
  saveMessageState_(messageId, state);
}

function isFingerprintSent_(fingerprint) {
  return !!PropertiesService.getScriptProperties().getProperty(IP.FINGERPRINT_PREFIX + fingerprint);
}

function makeFingerprint_(messageId, analysis) {
  const raw = [messageId, analysis.priority, analysis.summary].join('|');
  const digest = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, raw);
  return Utilities.base64EncodeWebSafe(digest).replace(/=+$/, '');
}

function pruneOldState_() {
  const p = PropertiesService.getScriptProperties();
  const all = p.getProperties();
  const cutoff = Date.now() - 30 * 24 * 60 * 60 * 1000;
  Object.keys(all).forEach(key => {
    if (!key.startsWith(IP.FINGERPRINT_PREFIX)) return;
    const timestamp = Number(all[key]);
    if (Number.isFinite(timestamp) && timestamp < cutoff) p.deleteProperty(key);
  });
}

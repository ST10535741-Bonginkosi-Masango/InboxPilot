const IP = Object.freeze({
  VERSION: '1.3.2',
  DEFAULT_MODEL: 'gemini-3.8-flash',
  DEFAULT_QUERY: 'newer_than:3d -in:trash -in:spam',
  DEFAULT_MAX_THREADS: 30,
  DEFAULT_MAX_MESSAGES: 40,
  DEFAULT_MAX_GEMINI_CALLS: 25,
  DEFAULT_MAX_RETRIES: 5,
  DEFAULT_TRIGGER_MINUTES: 15,
  STATE_PREFIX: 'IP_STATE_',
  MESSAGE_PREFIX: 'IP_MESSAGE_',
  FINGERPRINT_PREFIX: 'IP_SENT_',
  CURSOR_KEY: 'IP_CURSOR',
  LAST_RUN_KEY: 'IP_LAST_RUN'
});

function getConfig_() {
  const p = PropertiesService.getScriptProperties();
  const config = {
    apiKey: p.getProperty('GEMINI_API_KEY'),
    notificationEmail: p.getProperty('NOTIFICATION_EMAIL'),
    model: p.getProperty('GEMINI_MODEL') || IP.DEFAULT_MODEL,
    gmailQuery: p.getProperty('GMAIL_QUERY') || IP.DEFAULT_QUERY,
    maxThreads: numberProperty_(p, 'MAX_THREADS', IP.DEFAULT_MAX_THREADS, 1, 100),
    maxMessages: numberProperty_(p, 'MAX_MESSAGES', IP.DEFAULT_MAX_MESSAGES, 1, 100),
    maxGeminiCalls: numberProperty_(p, 'MAX_GEMINI_CALLS', IP.DEFAULT_MAX_GEMINI_CALLS, 1, 100),
    maxRetries: numberProperty_(p, 'MAX_RETRIES', IP.DEFAULT_MAX_RETRIES, 1, 10),
    retryBaseMinutes: numberProperty_(p, 'RETRY_BASE_MINUTES', 15, 1, 1440),
    parkingHours: numberProperty_(p, 'PARKING_HOURS', 24, 1, 720),
    includeSnippetChars: numberProperty_(p, 'SNIPPET_CHARS', 6000, 500, 20000),
    redactSensitiveData: booleanProperty_(p, 'REDACT_SENSITIVE_DATA', true)
  };
  if (!config.apiKey) throw new Error('Missing Script Property: GEMINI_API_KEY');
  if (!config.notificationEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(config.notificationEmail)) {
    throw new Error('Set a valid NOTIFICATION_EMAIL Script Property.');
  }
  return config;
}

function numberProperty_(properties, key, fallback, min, max) {
  const raw = properties.getProperty(key);
  if (raw === null || raw === '') return fallback;
  const n = Number(raw);
  if (!Number.isFinite(n) || n < min || n > max) {
    throw new Error('Invalid Script Property ' + key + ': expected a number from ' + min + ' to ' + max);
  }
  return Math.floor(n);
}

function booleanProperty_(properties, key, fallback) {
  const raw = properties.getProperty(key);
  if (raw === null || raw === '') return fallback;
  if (String(raw).toLowerCase() === 'true') return true;
  if (String(raw).toLowerCase() === 'false') return false;
  throw new Error('Invalid Script Property ' + key + ': expected true or false');
}

function setupInboxPilot() {
  const p = PropertiesService.getScriptProperties();
  const required = ['GEMINI_API_KEY', 'NOTIFICATION_EMAIL'];
  const missing = required.filter(k => !p.getProperty(k));
  if (missing.length) {
    Logger.log('Add these Script Properties before running InboxPilot: ' + missing.join(', '));
    return;
  }
  getConfig_();
  Logger.log('InboxPilot ' + IP.VERSION + ' configuration looks valid.');
}

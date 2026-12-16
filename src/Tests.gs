function runInboxPilotUnitTests() {
  const valid = {
    needs_attention: true, priority: 'urgent', category: 'action',
    summary: 'Reply needed', suggested_action: 'Review and respond',
    deadline: null, confidence: 0.9
  };
  const tests = [
    ['default Gemini model is current supported generation', () =>
      IP.DEFAULT_MODEL === 'gemini-3.8-flash'],
    ['email addresses are redacted before Gemini analysis', () =>
      redactSensitiveText_('Contact jane@example.com today', 100).indexOf('jane@example.com') === -1],
    ['South African phone numbers are redacted', () =>
      redactSensitiveText_('Call 082 123 4567 today', 100).indexOf('082 123 4567') === -1],
    ['long numeric identifiers are redacted', () =>
      redactSensitiveText_('Account 123456789012', 100).indexOf('123456789012') === -1],
    ['ordinary dates are not mistaken for phone numbers', () =>
      redactSensitiveText_('Meeting date 12-12-2026', 100).indexOf('12-12-2026') !== -1],
    ['Gemini receives redacted fields by default', () => {
      const safe = getGeminiSafeMessage_({from:'jane@example.com',subject:'Call 082 123 4567',date:'today',plainBody:'ID 123456789012'}, {});
      return safe.from.indexOf('jane@example.com') === -1 && safe.subject.indexOf('082 123 4567') === -1 && safe.plainBody.indexOf('123456789012') === -1;
    }],
    ['PII redaction can only be disabled explicitly', () => {
      const safe = getGeminiSafeMessage_({from:'jane@example.com',subject:'Subject',date:'today',plainBody:'Body'}, {redactSensitiveData:false});
      return safe.from === 'jane@example.com';
    }],
    ['valid classification is preserved', () =>
      validateClassification_(valid).priority === 'urgent'],
    ['classification rejects arrays', () => {
      try { validateClassification_([]); return false; } catch (e) { return true; }
    }],
    ['classification requires boolean attention flag', () => {
      try { validateClassification_(Object.assign({}, valid, {needs_attention: 'yes'})); return false; } catch (e) { return true; }
    }],
    ['classification rejects unknown priority', () => {
      try { validateClassification_(Object.assign({}, valid, {priority: 'critical'})); return false; } catch (e) { return true; }
    }],
    ['classification rejects unknown category', () => {
      try { validateClassification_(Object.assign({}, valid, {category: 'execute'})); return false; } catch (e) { return true; }
    }],
    ['classification requires a non-empty summary', () => {
      try { validateClassification_(Object.assign({}, valid, {summary: '  '})); return false; } catch (e) { return true; }
    }],
    ['classification requires a string suggested action', () => {
      try { validateClassification_(Object.assign({}, valid, {suggested_action: 12})); return false; } catch (e) { return true; }
    }],
    ['classification rejects non-string deadlines', () => {
      try { validateClassification_(Object.assign({}, valid, {deadline: 123})); return false; } catch (e) { return true; }
    }],
    ['classification rejects confidence outside range', () => {
      try { validateClassification_(Object.assign({}, valid, {confidence: 1.1})); return false; } catch (e) { return true; }
    }],
    ['classification rejects numeric confidence strings', () => {
      try { validateClassification_(Object.assign({}, valid, {confidence: '0.9'})); return false; } catch (e) { return true; }
    }],
    ['classification text fields are bounded', () =>
      validateClassification_(Object.assign({}, valid, {summary: 'x'.repeat(700)})).summary.length === 500],
    ['valid Gemini envelope returns classification', () =>
      parseGeminiClassification_(JSON.stringify({candidates:[{finishReason:'STOP',content:{parts:[{text:JSON.stringify(valid)}]}}]})).priority === 'urgent'],
    ['invalid Gemini envelope JSON is rejected safely', () => {
      try { parseGeminiClassification_('not-json'); return false; } catch (e) { return e.message.indexOf('not-json') === -1; }
    }],
    ['blocked Gemini response is detected', () => {
      try { parseGeminiClassification_(JSON.stringify({promptFeedback:{blockReason:'SAFETY'}})); return false; } catch (e) { return e.message.indexOf('SAFETY') !== -1; }
    }],
    ['missing Gemini candidates are detected', () => {
      try { parseGeminiClassification_('{}'); return false; } catch (e) { return e.message.indexOf('no response candidate') !== -1; }
    }],
    ['truncated Gemini response is detected', () => {
      try { parseGeminiClassification_(JSON.stringify({candidates:[{finishReason:'MAX_TOKENS',content:{parts:[{text:'{}'}]}}]})); return false; } catch (e) { return e.message.indexOf('MAX_TOKENS') !== -1; }
    }],
    ['empty Gemini text is detected', () => {
      try { parseGeminiClassification_(JSON.stringify({candidates:[{finishReason:'STOP',content:{parts:[]}}]})); return false; } catch (e) { return e.message.indexOf('empty classification') !== -1; }
    }],
    ['Gemini API key is sent in a header, never the request URL', () => {
      const request = buildGeminiRequest_({apiKey:'test-secret', model:'gemini-3.8-flash'}, {contents:[]});
      return request.url.indexOf('test-secret') === -1 && request.url.indexOf('?key=') === -1 && request.options.headers['x-goog-api-key'] === 'test-secret';
    }],
    ['HTTP errors do not echo provider response bodies', () => {
      const error = buildGeminiHttpError_(500, '{"error":{"message":"PRIVATE_BODY","status":"INTERNAL"}}');
      return error.indexOf('PRIVATE_BODY') === -1 && error.indexOf('INTERNAL') !== -1;
    }],
    ['cursor advances after a complete full page', () =>
      calculateNextCursor_(0, 30, 30, false, 30) === 30],
    ['cursor resets after a short final page', () =>
      calculateNextCursor_(30, 12, 12, false, 30) === 0],
    ['cursor remains at a partially scanned thread', () =>
      calculateNextCursor_(10, 30, 4, true, 30) === 14],
    ['empty search resets cursor', () =>
      calculateNextCursor_(50, 0, 0, false, 30) === 0],
    ['cursor holds while a message is waiting for retry', () =>
      calculateNextCursor_(30, 30, 30, false, 30, true, false) === 30],
    ['cursor holds after a processing failure', () =>
      calculateNextCursor_(30, 30, 30, false, 30, false, true) === 30],
    ['expired fingerprint pruning excludes message completion records', () => {
      const all = {};
      all[IP.MESSAGE_PREFIX + 'old-message'] = JSON.stringify({status:'done',completedAt:1});
      all[IP.FINGERPRINT_PREFIX + 'expired'] = '1';
      all[IP.FINGERPRINT_PREFIX + 'fresh'] = String(Date.now());
      const expired = getExpiredFingerprintKeys_(all, Date.now() - 1000);
      return expired.length === 1 && expired[0] === IP.FINGERPRINT_PREFIX + 'expired';
    }]
  ];

  const failures = [];
  tests.forEach(test => {
    try {
      if (!test[1]()) failures.push(test[0]);
      else Logger.log('PASS: ' + test[0]);
    } catch (error) {
      failures.push(test[0] + ' — ' + error.message);
    }
  });

  Logger.log('Tests: ' + (tests.length - failures.length) + '/' + tests.length + ' passed.');
  if (failures.length) throw new Error('Unit test failures: ' + failures.join('; '));
}

function runInboxPilotUnitTests() {
  const tests = [
    ['default Gemini model is current supported generation', () =>
      IP.DEFAULT_MODEL === 'gemini-3.8-flash'],

    ['valid priority preserved', () => validateClassification_({
      needs_attention: true, priority: 'urgent', category: 'action',
      summary: 'Reply needed', suggested_action: 'Review and respond',
      deadline: null, confidence: 0.9
    }).priority === 'urgent'],

    ['invalid priority defaults safely', () => validateClassification_({
      needs_attention: true, priority: 'critical', category: 'action',
      summary: 'x', suggested_action: 'y', confidence: 2
    }).priority === 'normal'],

    ['confidence is clamped', () => validateClassification_({
      needs_attention: false, priority: 'low', category: 'other',
      summary: 'x', suggested_action: 'y', confidence: 4
    }).confidence === 1],

    ['unknown category defaults safely', () => validateClassification_({
      needs_attention: false, priority: 'low', category: 'execute',
      summary: 'x', suggested_action: 'y', confidence: 0.5
    }).category === 'other'],

    ['deadline remains null when absent', () => validateClassification_({
      needs_attention: false, priority: 'normal', category: 'other',
      summary: 'x', suggested_action: 'y', confidence: 0.5
    }).deadline === null],

    ['cursor advances after a complete full page', () =>
      calculateNextCursor_(0, 30, 30, false, 30) === 30],

    ['cursor resets after a short final page', () =>
      calculateNextCursor_(30, 12, 12, false, 30) === 0],

    ['cursor remains at a partially scanned thread', () =>
      calculateNextCursor_(10, 30, 4, true, 30) === 14],

    ['cursor advances when the returned page is fully scanned', () =>
      calculateNextCursor_(20, 30, 30, false, 30) === 50],

    ['empty search resets cursor', () =>
      calculateNextCursor_(50, 0, 0, false, 30) === 0],

    ['cursor holds while a message is waiting for retry', () =>
      calculateNextCursor_(30, 30, 30, false, 30, true, false) === 30],

    ['cursor holds after a processing or state-write failure', () =>
      calculateNextCursor_(30, 30, 30, false, 30, false, true) === 30],

    ['expired fingerprint pruning does not select message completion records', () => {
      const all = {};
      all[IP.MESSAGE_PREFIX + 'old-message'] = JSON.stringify({
        status: 'done', completedAt: 1
      });
      all[IP.FINGERPRINT_PREFIX + 'expired'] = '1';
      all[IP.FINGERPRINT_PREFIX + 'fresh'] = String(Date.now());
      const expired = getExpiredFingerprintKeys_(all, Date.now() - 1000);
      return expired.length === 1 &&
        expired[0] === IP.FINGERPRINT_PREFIX + 'expired';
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

  Logger.log(
    'Tests: ' + (tests.length - failures.length) +
    '/' + tests.length + ' passed.'
  );

  if (failures.length) {
    throw new Error('Unit test failures: ' + failures.join('; '));
  }
}

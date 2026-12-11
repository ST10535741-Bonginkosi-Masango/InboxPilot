function runInboxPilotUnitTests() {
  const tests = [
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
      calculateNextCursor_(50, 0, 0, false, 30) === 0]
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

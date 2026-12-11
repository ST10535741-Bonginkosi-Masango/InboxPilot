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
    }).deadline === null]
  ];
  const failures = [];
  tests.forEach(test => {
    try {
      if (!test[1]()) failures.push(test[0]);
      else Logger.log('PASS: ' + test[0]);
    } catch (e) {
      failures.push(test[0] + ' — ' + e.message);
    }
  });
  Logger.log('Tests: ' + (tests.length - failures.length) + '/' + tests.length + ' passed.');
  if (failures.length) throw new Error('Unit test failures: ' + failures.join('; '));
}

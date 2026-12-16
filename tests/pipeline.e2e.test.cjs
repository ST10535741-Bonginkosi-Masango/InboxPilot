const path = require('node:path');
const fs = require('node:fs');
const vm = require('node:vm');
const test = require('node:test');
const assert = require('node:assert/strict');

const sourceDir = path.resolve(__dirname, '..', 'src');
const source = fs.readdirSync(sourceDir).filter(name => name.endsWith('.gs'))
  .map(name => fs.readFileSync(path.join(sourceDir, name), 'utf8')).join('\n\n');

function makeHarness() {
  const properties = { IP_CURSOR: '0' };
  const calls = { sent: 0, done: 0, failures: 0, writes: 0, pruned: 0 };
  const context = vm.createContext({
    Logger: { log: () => {} },
    LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock: () => {} }) },
    PropertiesService: { getScriptProperties: () => ({
      getProperty: key => Object.prototype.hasOwnProperty.call(properties, key) ? properties[key] : null,
      getProperties: () => Object.assign({}, properties),
      setProperty: (key, value) => { properties[key] = String(value); calls.writes++; }
    }) }
  });
  vm.runInContext(source, context, { filename: 'InboxPilot.gs.bundle' });
  context.getConfig_ = () => ({ maxGeminiCalls: 2, maxThreads: 10, retryBaseMinutes: 1, maxRetries: 3 });
  context.fetchCandidateMessages_ = () => ({
    threadsFound: 1, threadsScanned: 1, stoppedPartWayThroughThread: false,
    deferredCount: 0,
    candidates: [{ id: 'test-message-1', threadId: 'test-thread-1', from: 'test@example.com', subject: 'E2E fixture', date: '2026-12-16T10:00:00.000Z', plainBody: 'Please review this test message.' }]
  });
  context.getMessageState_ = () => ({ status: 'new', attempts: 0 });
  context.makeFingerprint_ = () => 'stable-test-fingerprint';
  context.saveMessageState_ = () => { calls.writes++; };
  context.saveAnalysis_ = () => { calls.writes++; };
  context.markMessageDone_ = () => { calls.done++; calls.writes++; };
  context.recordFailure_ = () => { calls.failures++; calls.writes++; };
  context.pruneOldState_ = () => { calls.pruned++; };
  context.classifyEmailWithGemini_ = () => ({ needs_attention: true, priority: 'high', category: 'action', summary: 'Review fixture', suggested_action: 'Review the test message', deadline: null, confidence: 0.95 });
  context.sendAttentionNotification_ = () => { calls.sent++; return true; };
  return { context, properties, calls };
}

test('pipeline end-to-end orchestration classifies, notifies and records completion', () => {
  const h = makeHarness();
  const result = h.context.executeInboxPilot_(false);
  assert.equal(result.examined, 1);
  assert.equal(result.classified, 1);
  assert.equal(result.notified, 1);
  assert.equal(h.calls.sent, 1);
  assert.equal(h.calls.done, 1);
  assert.equal(h.properties.IP_CURSOR, '0');
  assert.equal(h.calls.pruned, 1);
});

test('preview pipeline performs classification but does not send or persist state', () => {
  const h = makeHarness();
  const before = h.calls.writes;
  const result = h.context.executeInboxPilot_(true);
  assert.equal(result.classified, 1);
  assert.equal(result.notified, 1);
  assert.equal(h.calls.sent, 0);
  assert.equal(h.calls.done, 0);
  assert.equal(h.calls.writes, before);
  assert.equal(h.properties.IP_CURSOR, '0');
  assert.equal(h.calls.pruned, 0);
});

test('pipeline records a classification failure and holds the current cursor', () => {
  const h = makeHarness();
  h.context.classifyEmailWithGemini_ = () => { throw new Error('simulated provider failure'); };
  const result = h.context.executeInboxPilot_(false);
  assert.equal(result.failed, 1);
  assert.equal(h.calls.failures, 1);
  assert.equal(h.calls.sent, 0);
  assert.equal(h.properties.IP_CURSOR, '0');
});

const path = require('node:path');
const fs = require('node:fs');
const vm = require('node:vm');
const test = require('node:test');
const assert = require('node:assert/strict');

const sourceDir = path.resolve(__dirname, '..', 'src');
const source = fs.readdirSync(sourceDir).filter(name => name.endsWith('.gs'))
  .map(name => fs.readFileSync(path.join(sourceDir, name), 'utf8')).join('\\n\\n');
const context = vm.createContext({});
vm.runInContext(source, context, { filename: 'InboxPilot.gs.bundle' });

test('notification event reference is deterministic and safe for Gmail search', () => {
  assert.equal(context.buildNotificationEventToken_('abc-123_+/='), 'INBOXPILOT_EVENT_abc-123_');
});

test('state store metrics estimate keys and values without exposing their contents', () => {
  const metrics = context.getStateStoreMetrics_({ IP_A: '1234', IP_B: 'xy' });
  assert.equal(metrics.propertyCount, 2);
  assert.equal(metrics.estimatedBytes, 20);
  assert.equal(Object.prototype.hasOwnProperty.call(metrics, 'values'), false);
});

test('state store metrics handle an empty store', () => {
  assert.deepEqual(JSON.parse(JSON.stringify(context.getStateStoreMetrics_({}))), { propertyCount: 0, estimatedBytes: 0 });
});

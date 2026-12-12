const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const test = require('node:test');
const assert = require('node:assert/strict');

const root = path.resolve(__dirname, '..');
const sourceDir = path.join(root, 'src');
const sourceFiles = fs.readdirSync(sourceDir)
  .filter(name => name.endsWith('.gs'))
  .sort();

const source = sourceFiles
  .map(name => fs.readFileSync(path.join(sourceDir, name), 'utf8'))
  .join('\n\n');

test('all Apps Script source files parse as JavaScript', () => {
  assert.ok(sourceFiles.length > 0, 'Expected Apps Script source files');
  assert.doesNotThrow(() => new vm.Script(source, {
    filename: 'InboxPilot.gs.bundle'
  }));
});

test('InboxPilot pure unit tests pass', () => {
  const logs = [];
  const context = vm.createContext({
    Logger: { log: message => logs.push(String(message)) }
  });

  vm.runInContext(source, context, {
    filename: 'InboxPilot.gs.bundle',
    timeout: 2000
  });

  assert.equal(typeof context.runInboxPilotUnitTests, 'function');
  assert.doesNotThrow(() => context.runInboxPilotUnitTests());
  assert.ok(
    logs.some(line => line.includes('25/25 passed')),
    'Expected all twenty-five Apps Script unit tests to pass'
  );
});

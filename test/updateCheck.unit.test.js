import test from 'node:test';
import assert from 'node:assert/strict';
import { isNewer, watchForUpdates } from '../public/updateCheck.js';
import { appVersion } from '../src/core/platform.js';

// A stand-in for the browser's document: just enough for the "back to this tab" listener.
globalThis.document ??= { visibilityState: 'visible', addEventListener() {}, removeEventListener() {} };

test('a newer build is a different build; blanks never count', () => {
  assert.equal(isNewer('0.1.0+2f5f56a', '0.1.0+9c1d004'), true);
  assert.equal(isNewer('0.1.0+2f5f56a', '0.1.0+2f5f56a'), false);
  assert.equal(isNewer('', '0.1.0+9c1d004'), false);
  assert.equal(isNewer('0.1.0+2f5f56a', undefined), false);
});

test('the build name comes from the commit Railway deployed', () => {
  assert.equal(appVersion({ RAILWAY_GIT_COMMIT_SHA: '9c1d004abcdef' }).endsWith('+9c1d004'), true);
});

test('the watcher tells the page once, when the server reports a different build, and shrugs off no signal', async () => {
  const answers = [new Error('offline'), { version: 'b1' }, { version: 'b2' }, { version: 'b3' }];
  const fetchFn = async (url, opts) => {
    assert.equal(url, '/api/public/version');
    assert.equal(opts.cache, 'no-store');
    const a = answers.shift();
    if (a instanceof Error) throw a;
    return { ok: true, json: async () => a };
  };
  const seen = [];
  const stop = watchForUpdates((b) => seen.push(b), { running: 'b1', every: 5, fetchFn });
  await new Promise((r) => setTimeout(r, 60));
  stop();
  assert.deepEqual(seen, ['b2'], 'told once, about b2; then it stops asking');
  assert.equal(answers.length, 1, 'b3 was never asked for');
});

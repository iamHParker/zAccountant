import test from 'node:test';
import assert from 'node:assert/strict';
import { isNewer, watchForUpdates, DAY } from '../public/updateCheck.js';
import { appVersion } from '../src/core/platform.js';

// A stand-in for the browser's document: just enough for the "back to this tab" listener.
const listeners = new Set();
globalThis.document = { visibilityState: 'visible', addEventListener: (_, f) => listeners.add(f), removeEventListener: (_, f) => listeners.delete(f) };
const comeBack = () => { for (const f of [...listeners]) f(); };
const tick = () => new Promise((r) => setTimeout(r, 5));

test('a newer build is a different build; blanks never count', () => {
  assert.equal(isNewer('0.1.0+2f5f56a', '0.1.0+9c1d004'), true);
  assert.equal(isNewer('0.1.0+2f5f56a', '0.1.0+2f5f56a'), false);
  assert.equal(isNewer('', '0.1.0+9c1d004'), false);
  assert.equal(isNewer('0.1.0+2f5f56a', undefined), false);
});

test('the build name comes from the commit Railway deployed', () => {
  assert.equal(appVersion({ RAILWAY_GIT_COMMIT_SHA: '9c1d004abcdef' }).endsWith('+9c1d004'), true);
});

test('checks at start-up, again on return only after a day, tells the page once, shrugs off no signal', async () => {
  const answers = [new Error('offline'), { version: 'b1' }, { version: 'b2' }];
  let asked = 0;
  const fetchFn = async (url, opts) => {
    asked += 1;
    assert.equal(url, '/api/public/version');
    assert.equal(opts.cache, 'no-store');
    const a = answers.shift();
    if (a instanceof Error) throw a;
    return { ok: true, json: async () => a };
  };
  let clock = 0;
  const seen = [];
  const { check } = watchForUpdates((b) => seen.push(b), { running: 'b1', fetchFn, now: () => clock });
  comeBack(); await tick();
  assert.equal(asked, 0, 'nothing is asked until start-up calls check()');
  clock = 1; await check();                       // start-up (signed in), no signal
  clock = 2; await check();                       // signed in again: same build
  clock = 2 + DAY - 1; comeBack(); await tick();
  assert.equal(asked, 2, 'back to the tab within a day: not asked');
  clock = 2 + DAY; comeBack(); await tick();      // a day later: b2 is out
  assert.deepEqual(seen, ['b2']);
  clock = 3 * DAY; comeBack(); await check();
  assert.equal(asked, 3, 'once told, it stops asking');
  assert.equal(listeners.size, 0);
});

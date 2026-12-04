// "Next phase" [+] on the projects list (Homer, 2026-12-04): 1234 → 1234A → 1234B.
import test from 'node:test';
import assert from 'node:assert/strict';
import { phaseBase, nextPhase } from '../public/projectPhase.js';

const p = (code, name, extra = {}) => ({ code, name, customerId: 'c1', address: '1 Main St', ...extra });

test('phase base: the number without its phase letter', () => {
  assert.equal(phaseBase('1234'), '1234');
  assert.equal(phaseBase('1234B'), '1234');
  assert.equal(phaseBase('26-151A'), '26-151');
  assert.equal(phaseBase('1234AA'), '1234');
});

test('first phase is A; the name follows the number; customer and site address are copied', () => {
  const parent = p('1234', '1234 Smith Residence');
  assert.deepEqual(nextPhase(parent, [parent]), { code: '1234A', name: '1234A Smith Residence', customerId: 'c1', address: '1 Main St' });
});

test('the next unused letter, from the parent or from a phase', () => {
  const list = [p('1234', '1234 Smith Residence'), p('1234A', '1234A Smith Residence')];
  assert.equal(nextPhase(list[0], list).code, '1234B');
  assert.equal(nextPhase(list[1], list).code, '1234B');
  assert.equal(nextPhase(list[1], list).name, '1234B Smith Residence');
  // A gap (1234A deleted, 1234B kept) is filled first; case doesn't matter.
  const gap = [p('1234', '1234 Smith'), p('1234b', '1234b Smith')];
  assert.equal(nextPhase(gap[0], gap).code, '1234A');
});

test('after Z comes AA', () => {
  const list = [p('9', '9 Barn')];
  for (let i = 0; i < 26; i++) list.push(p(`9${String.fromCharCode(65 + i)}`, `9${String.fromCharCode(65 + i)} Barn`));
  assert.equal(nextPhase(list[0], list).code, '9AA');
});

test('number taken from the name, or a name without the number', () => {
  const fromName = p('', '26-151 Richards');
  assert.equal(nextPhase(fromName, [fromName]).code, '26-151A');
  assert.equal(nextPhase(fromName, [fromName]).name, '26-151A Richards');
  const plain = p('2601', 'Smith Residence');
  assert.equal(nextPhase(plain, [plain]).name, 'Smith Residence (phase A)');
  const phaseA = p('2601A', 'Smith Residence (phase A)');
  assert.equal(nextPhase(phaseA, [plain, phaseA]).name, 'Smith Residence (phase B)');
});

test('no number at all: no phase', () => {
  assert.equal(nextPhase(p('', 'Office overhead'), []), null);
});

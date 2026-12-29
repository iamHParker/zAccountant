// Form 940 worksheet: every line worked by hand below, the way the return is filled out.
import test from 'node:test';
import assert from 'node:assert/strict';
import { hasDb, freshDatabase } from './db.js';
import * as ledger from '../src/services/ledgerService.js';
import * as payroll from '../src/services/payrollService.js';

test('Form 940 worksheet', { skip: !hasDb && 'DATABASE_URL not set' }, async (t) => {
  const db = await freshDatabase();
  t.after(() => db.drop());
  const { pool } = db;
  const co = await ledger.createCompany(pool, { name: 'Two State Framing', homeState: 'TX' });
  const accts = await ledger.listAccounts(pool, co.id);
  const checking = accts.find((a) => a.code === '1000').id;
  // Ana (Texas): $3,000 a month, Jan–Mar = $9,000; only the first $7,000 is FUTA wages.
  const ana = await payroll.createEmployee(pool, co.id, { firstName: 'Ana', lastName: 'Diaz', workState: 'TX', payFrequency: 'monthly', payType: 'salary', payRate: '3000', w4: {} });
  for (const d of ['2026-01-31', '2026-02-28', '2026-03-31']) await payroll.postPaycheck(pool, co.id, ana.id, { payDate: d });
  // Ben (California, credit reduction 1.5% for 2026): $2,000 with $100 pre-tax health (section 125).
  // His April paycheck is voided and paid again in May, so it counts once.
  const ben = await payroll.createEmployee(pool, co.id, { firstName: 'Ben', lastName: 'Cho', workState: 'CA', payFrequency: 'monthly', payType: 'salary', payRate: '2000', w4: {} });
  const health = [{ name: 'Health', amountCents: 10_000, kind: 'section125' }];
  const apr = await payroll.postPaycheck(pool, co.id, ben.id, { payDate: '2026-04-30', preTaxDeductions: health });
  await payroll.voidPaycheck(pool, co.id, apr.paycheckId, { reason: 'Wrong period', date: '2026-04-30' });
  await payroll.postPaycheck(pool, co.id, ben.id, { payDate: '2026-05-15', preTaxDeductions: health });
  // Q1 FUTA deposit: 0.6% × $7,000 = $42.00
  await payroll.recordDeposit(pool, co.id, { agency: 'IRS', form: 'Form 940 (FUTA)', periodStart: '2026-01-01', periodEnd: '2026-03-31',
    depositDate: '2026-04-30', paidFromAccountId: checking, reference: 'EFTPS 940' });

  const f = await payroll.get940(pool, co.id, { year: 2026 });
  assert.deepEqual([f.line1a, f.line1b, f.states, f.line2], [null, true, ['CA', 'TX'], true]);
  assert.equal(f.line3, 1_100_000);              // $9,000 + $2,000 (void and re-issue net to one paycheck)
  assert.equal(f.line4, 10_000);                 // $100 section 125
  assert.equal(f.line4a, true);
  assert.equal(f.line5, 200_000);                // Ana's $9,000 − $7,000
  assert.equal(f.line6, 210_000);
  assert.equal(f.line7, 890_000);                // $7,000 + $1,900
  assert.equal(f.line8, 5_340);                  // $8,900 × 0.6% = $53.40
  assert.deepEqual(f.scheduleA, [
    { state: 'CA', wagesCents: 190_000, ratePct: '1.5', creditReductionCents: 2_850 },   // $1,900 × 1.5% = $28.50
    { state: 'TX', wagesCents: 700_000, ratePct: null, creditReductionCents: 0 },
  ]);
  assert.equal(f.line11, 2_850);
  assert.equal(f.line12, 8_190);                 // $53.40 + $28.50
  assert.equal(f.line13, 4_200);                 // the Q1 deposit
  assert.deepEqual([f.line14, f.line15], [3_990, 0]);
  // Q1 $7,000 × 0.6% = $42.00; Q2 $1,900 × 0.6% = $11.40; Q4 carries the $28.50 credit reduction.
  assert.deepEqual(f.line16, { q1: 4_200, q2: 1_140, q3: 0, q4: 2_850 });
  assert.equal(f.line17, f.line12);
  assert.equal(f.partFiveRequired, false);       // $81.90 is not over $500
  // The paychecks accrued the same FUTA (the 1.5% California reduction accrues with each paycheck),
  // so there is no difference to book.
  assert.equal(f.accruedCents, 8_190);
  assert.ok(!f.notes.some((n) => /differs/.test(n)));
  assert.deepEqual(f.deposits.map((d) => [d.depositDate, d.amountCents]), [['2026-04-30', 4_200]]);

  await assert.rejects(payroll.get940(pool, co.id, { year: 'x' }), /tax year/);
  const none = await ledger.createCompany(pool, { name: 'Empty', homeState: 'TX' });
  const empty = await payroll.get940(pool, none.id, { year: 2026 });
  assert.deepEqual([empty.paychecks, empty.line12, empty.line17, empty.scheduleA.length], [0, 0, 0, 0]);
});

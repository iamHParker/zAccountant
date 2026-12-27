// Temporary passwords from the Admin dashboard (migration 046), through HTTP as the restricted runtime role.
import test from 'node:test';
import assert from 'node:assert/strict';
import { hasDb, freshDatabase } from './db.js';
import { createApp } from '../src/app.js';
import { totpCode } from '../src/security/totp.js';
import { temporaryPassword, tidyTemporary } from '../src/services/authService.js';

process.env.AUTH_RATE_LIMIT = '1000';
process.env.DEVELOPER_EMAILS = 'dev@example.com';
process.env.ADMIN_EMAILS = 'admin@example.com';

test('temporary password: 4 groups of 4, no look-alike letters', () => {
  for (let i = 0; i < 50; i++) assert.match(temporaryPassword(), /^[a-hjkmnp-z2-9]{4}(-[a-hjkmnp-z2-9]{4}){3}$/);
});

test('a typed temporary password is forgiven capitals, spaces and dashes', () => {
  for (const typed of ['b6jg-h4jg-ef4s-csyg', 'B6jg-h4jg-ef4s-csyg ', 'B6JGH4JGEF4SCSYG', ' b6jg h4jg ef4s csyg', 'b6jg–h4jg–ef4s–csyg']) {
    assert.equal(tidyTemporary(typed), 'b6jg-h4jg-ef4s-csyg', typed);
  }
  assert.equal(tidyTemporary('a long enough passphrase'), null);
});

test('admin password reset', { skip: !hasDb && 'DATABASE_URL not set' }, async (t) => {
  const db = await freshDatabase({ withAppRole: true });
  const server = createApp(db.appPool, { log: () => {} }).listen(0, '127.0.0.1');
  await new Promise((r) => server.once('listening', r));
  t.after(async () => { server.close(); await db.drop(); });
  const base = `http://127.0.0.1:${server.address().port}`;
  // Each person has their own cookie jar.
  const person = () => {
    let cookie = '';
    return async (method, path, body) => {
      const r = await fetch(base + path, { method, body: body === undefined ? undefined : JSON.stringify(body),
        headers: { 'content-type': 'application/json', ...(cookie ? { cookie } : {}) } });
      const set = r.headers.get('set-cookie');
      if (set) cookie = set.split(';')[0];
      return { status: r.status, body: await r.json().catch(() => null) };
    };
  };
  // A code works once, and only within a step of now: each person's next code is the next 30-second step.
  const secrets = {}; const used = {};
  const code = (email) => totpCode(secrets[email], Date.now() + 30_000 * ((used[email] = (used[email] ?? -2) + 1)));
  const signUp = async (call, email) => {
    await call('POST', '/api/auth/signup', { email, name: email.split('@')[0], password: 'a long enough passphrase' });
    secrets[email] = (await call('POST', '/api/auth/mfa/setup', {})).body.secret;
    await call('POST', '/api/auth/mfa/enable', { code: code(email) });
  };
  const dev = person(); const admin = person(); const owner = person(); const lady = person();
  await signUp(dev, 'dev@example.com');
  await signUp(admin, 'admin@example.com');
  await signUp(owner, 'owner@example.com');
  await signUp(lady, 'lady@example.com');
  await owner('POST', '/api/companies', { name: 'Parker Engr', homeState: 'TX', fiscalYearStartMonth: 1 });

  await t.test('only platform admins and developers can reset', async () => {
    const r = await owner('POST', '/api/admin/password-resets', { email: 'lady@example.com', reason: 'forgot' });
    assert.equal(r.status, 403);
  });

  await t.test('refusals: no reason, unknown email, own password, admin on a developer', async () => {
    assert.match(JSON.stringify((await dev('POST', '/api/admin/password-resets', { email: 'lady@example.com', reason: ' ' })).body), /reason/);
    assert.match(JSON.stringify((await dev('POST', '/api/admin/password-resets', { email: 'nobody@example.com', reason: 'x' })).body), /No zAccountant account/);
    assert.match(JSON.stringify((await dev('POST', '/api/admin/password-resets', { email: 'dev@example.com', reason: 'x' })).body), /your own password/);
    assert.match(JSON.stringify((await admin('POST', '/api/admin/password-resets', { email: 'dev@example.com', reason: 'x' })).body), /Only a developer/);
  });

  let temp;
  await t.test('reset: old sessions end, old password stops working, new one must be chosen first', async () => {
    assert.equal((await lady('GET', '/api/companies')).status, 200);
    const r = await dev('POST', '/api/admin/password-resets', { email: 'Lady@Example.com', reason: 'Forgot password, called 12/27' });
    assert.equal(r.status, 200, JSON.stringify(r.body));
    temp = r.body.temporaryPassword;
    assert.equal(r.body.email, 'lady@example.com');
    assert.equal((await lady('GET', '/api/companies')).status, 401); // signed out
    assert.equal((await lady('POST', '/api/auth/login', { email: 'lady@example.com', password: 'a long enough passphrase' })).status, 401);
    const li = await lady('POST', '/api/auth/login', { email: 'lady@example.com', password: ` ${temp.toUpperCase().replaceAll('-', '')} ` });
    assert.equal(li.status, 200);
    assert.equal(li.body.next, 'mfa_verify'); // the second step still applies
    assert.equal(li.body.user.mustChangePassword, true);
    assert.equal((await lady('POST', '/api/auth/mfa/verify', { code: code('lady@example.com') })).status, 200);
    assert.equal((await lady('GET', '/api/auth/me')).body.next, 'change_password');
    const blocked = await lady('GET', '/api/companies');
    assert.equal(blocked.status, 401);
    assert.equal(blocked.body.next, 'change_password');
    assert.match(JSON.stringify((await lady('POST', '/api/auth/password/new', { newPassword: 'short' })).body), /12 characters/);
    assert.match(JSON.stringify((await lady('POST', '/api/auth/password/new', { newPassword: temp })).body), /different from the temporary/);
    assert.equal((await lady('POST', '/api/auth/password/new', { newPassword: 'my very own passphrase' })).status, 200);
    assert.equal((await lady('GET', '/api/companies')).status, 200);
    assert.equal((await lady('GET', '/api/auth/me')).body.next, null);
    assert.equal((await lady('POST', '/api/auth/password/new', { newPassword: 'yet another passphrase' })).status, 400); // not temporary any more
  });

  await t.test('two-step reset: they set up a new authenticator, then choose a password', async () => {
    const r = await admin('POST', '/api/admin/password-resets', { email: 'lady@example.com', reason: 'Lost phone', twoStep: true });
    assert.equal(r.status, 200, JSON.stringify(r.body));
    const li = await lady('POST', '/api/auth/login', { email: 'lady@example.com', password: r.body.temporaryPassword });
    assert.equal(li.body.next, 'mfa_setup');
    secrets['lady@example.com'] = (await lady('POST', '/api/auth/mfa/setup', {})).body.secret;
    used['lady@example.com'] = -2;
    assert.equal((await lady('POST', '/api/auth/mfa/enable', { code: code('lady@example.com') })).status, 200);
    assert.equal((await lady('GET', '/api/auth/me')).body.next, 'change_password');
    assert.equal((await lady('POST', '/api/auth/password/new', { newPassword: 'a second own passphrase' })).status, 200);
    assert.equal((await lady('GET', '/api/companies')).status, 200);
  });

  await t.test('the log lists each reset, never the password', async () => {
    const r = await dev('GET', '/api/admin/password-resets');
    assert.equal(r.body.length, 2);
    assert.equal(r.body[0].reason, 'Lost phone');
    assert.equal(r.body[0].twoStep, true);
    assert.equal(r.body[1].by, 'dev@example.com');
    assert.ok(!JSON.stringify(r.body).includes(temp));
    assert.equal((await owner('GET', '/api/admin/password-resets')).status, 403);
  });
});

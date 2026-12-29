// Ask the accountant through HTTP, against a stand-in for Anthropic's API (ANTHROPIC_BASE_URL points the SDK at a
// small local server that answers like Claude). Only signed-in people may ask; nothing from the books is sent.
import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { hasDb, freshDatabase } from './db.js';
import { createApp } from '../src/app.js';
import { totpCode } from '../src/security/totp.js';

process.env.AUTH_RATE_LIMIT = '1000';

test('ask the accountant: signed in only, off without a key, answers from the guide', { skip: !hasDb && 'DATABASE_URL not set' }, async (t) => {
  const seen = [];
  const fake = http.createServer((req, res) => {
    let body = '';
    req.on('data', (c) => { body += c; });
    req.on('end', () => {
      seen.push(JSON.parse(body));
      res.setHeader('content-type', 'application/json');
      res.end(JSON.stringify({ id: 'msg_1', type: 'message', role: 'assistant', model: 'claude-opus-5-6', stop_reason: 'end_turn',
        usage: { input_tokens: 30000, output_tokens: 120 }, content: [{ type: 'text', text: '1. Go to **Banking**\n2. Press **Reconcile**' }] }));
    });
  }).listen(0, '127.0.0.1');
  await new Promise((r) => fake.once('listening', r));

  const db = await freshDatabase({ withAppRole: true });
  const server = createApp(db.appPool, { log: () => {} }).listen(0, '127.0.0.1');
  await new Promise((r) => server.once('listening', r));
  const savedKey = process.env.ANTHROPIC_API_KEY; const savedUrl = process.env.ANTHROPIC_BASE_URL;
  t.after(async () => {
    // Close the kept-alive connections too, so nothing holds the test process open.
    server.closeAllConnections(); server.close(); fake.closeAllConnections(); fake.close(); await db.drop();
    if (savedKey === undefined) delete process.env.ANTHROPIC_API_KEY; else process.env.ANTHROPIC_API_KEY = savedKey;
    if (savedUrl === undefined) delete process.env.ANTHROPIC_BASE_URL; else process.env.ANTHROPIC_BASE_URL = savedUrl;
  });
  const base = `http://127.0.0.1:${server.address().port}`;
  let cookie = '';
  const call = async (method, path, body) => {
    const r = await fetch(base + path, { method, body: body === undefined ? undefined : JSON.stringify(body),
      headers: { 'content-type': 'application/json', ...(cookie ? { cookie } : {}) } });
    const set = r.headers.get('set-cookie');
    if (set) cookie = set.split(';')[0].endsWith('=') ? '' : set.split(';')[0];
    return { status: r.status, body: await r.json().catch(() => null) };
  };
  const question = { question: 'How do I reconcile a credit card?', history: [] };

  assert.equal((await call('POST', '/api/ask', question)).status, 401); // not signed in
  await call('POST', '/api/auth/signup', { email: 'homer@example.com', name: 'Homer', password: 'a long enough passphrase' });
  const setup = (await call('POST', '/api/auth/mfa/setup', {})).body;
  await call('POST', '/api/auth/mfa/enable', { code: totpCode(setup.secret, Date.now()) });

  delete process.env.ANTHROPIC_API_KEY;
  assert.equal((await call('GET', '/api/public/features')).body.askAccountant, false);
  assert.equal((await call('POST', '/api/ask', question)).status, 503);

  process.env.ANTHROPIC_API_KEY = 'sk-test';
  process.env.ANTHROPIC_BASE_URL = `http://127.0.0.1:${fake.address().port}`;
  assert.equal((await call('GET', '/api/public/features')).body.askAccountant, true);
  const r = await call('POST', '/api/ask', question);
  assert.equal(r.status, 200, JSON.stringify(r.body));
  assert.deepEqual(r.body, { answer: '1. Go to **Banking**\n2. Press **Reconcile**' });
  assert.equal(seen.length, 1);
  assert.match(seen[0].system[1].text, /Reconcile monthly/); // the User Guide went along
  assert.match(seen[0].messages[0].content, /^How do I reconcile a credit card\?/);
  assert.equal((await call('POST', '/api/ask', { question: '' })).status, 400);
  assert.equal(seen.length, 1);
});

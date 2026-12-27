// Sign-up, sign-in, two-factor (TOTP), sessions and company memberships.
//
// ℹ️ How a sign-in works: the browser sends email + password; we check the scrypt hash and create a
// session. The session id goes into an HttpOnly cookie (JavaScript in the page cannot read it), and
// only its SHA-256 is stored in the database. The session is "half signed in" until the person
// enters the 6-digit code from their authenticator app; only then can it reach any company data.
import { hashPassword, verifyPassword, DUMMY_HASH, passwordProblems, sha256, randomToken, encryptField, decryptField } from '../security/crypto.js';
import { newTotpSecret, verifyTotp, otpauthUri } from '../security/totp.js';
import { verifyRegistration, verifyAssertion, ALGORITHMS, WebAuthnError } from '../security/webauthn.js';
import { LedgerError } from '../core/ledger.js';
import { PRESET_ROLES, PRESET_KEYS } from '../core/permissions.js';

export class AuthError extends Error {
  constructor(message, status = 401) { super(message); this.name = 'AuthError'; this.status = status; }
}

export const ROLES = PRESET_KEYS;
const IDLE_MINUTES = 30;
const ABSOLUTE_HOURS = 12;
const MAX_FAILED = 10;
const LOCK_MINUTES = 15;

const normEmail = (e) => (typeof e === 'string' ? e.trim().toLowerCase() : '');
const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/;
const publicUser = (u) => ({ id: u.id, email: u.email, name: u.name, mfaEnabled: u.totp_enabled, mustChangePassword: Boolean(u.must_change_password) });

async function newSession(db, userId, mfaPassed) {
  const token = randomToken(32);
  await db.query(
    `INSERT INTO sessions (token_hash, user_id, mfa_passed, expires_at) VALUES ($1, $2, $3, now() + interval '${ABSOLUTE_HOURS} hours')`,
    [sha256(token), userId, mfaPassed]);
  return token;
}

export async function signup(db, { email, password, name }) {
  const e = normEmail(email);
  const errors = [];
  if (!EMAIL.test(e) || e.length > 254) errors.push('enter a valid email address');
  if (typeof name !== 'string' || !name.trim() || name.trim().length > 100) errors.push('enter your name');
  errors.push(...passwordProblems(password, e).map((p) => `password: ${p}`));
  if (errors.length) throw new LedgerError('Sign-up is not valid', errors);
  const { rows: [exists] } = await db.query('SELECT 1 FROM users WHERE email = $1', [e]);
  if (exists) throw new LedgerError('An account with that email already exists. Sign in instead.');
  const { rows: [u] } = await db.query(
    'INSERT INTO users (email, name, password_hash) VALUES ($1,$2,$3) RETURNING *', [e, name.trim(), await hashPassword(password)]);
  return { user: publicUser(u), token: await newSession(db, u.id, false), next: 'mfa_setup' };
}

export async function login(db, { email, password }) {
  const e = normEmail(email);
  const { rows: [u] } = await db.query('SELECT * FROM users WHERE email = $1', [e]);
  // Always spend the same time hashing, so response time doesn't reveal whether an email exists.
  let ok = await verifyPassword(typeof password === 'string' ? password : '', u?.password_hash ?? DUMMY_HASH);
  // A temporary password is read off a text or over the phone: forgive capitals, spaces and missing or extra dashes
  // (a phone may capitalize the first letter or add a space after a pasted word).
  if (!ok && u?.must_change_password) {
    const t = tidyTemporary(password);
    if (t && t !== password) ok = await verifyPassword(t, u.password_hash);
  }
  if (u?.locked_until && new Date(u.locked_until) > new Date()) {
    throw new AuthError(`Too many failed attempts. Try again after ${new Date(u.locked_until).toLocaleTimeString('en-US', { timeZone: 'America/Chicago' })} CT.`, 429);
  }
  if (!u || !ok) {
    if (u) {
      await db.query(
        `UPDATE users SET failed_logins = failed_logins + 1,
                locked_until = CASE WHEN failed_logins + 1 >= $2 THEN now() + interval '${LOCK_MINUTES} minutes' ELSE locked_until END
          WHERE id = $1`, [u.id, MAX_FAILED]);
    }
    throw new AuthError('Email or password is incorrect');
  }
  await db.query('UPDATE users SET failed_logins = 0, locked_until = NULL WHERE id = $1', [u.id]);
  return { user: publicUser(u), token: await newSession(db, u.id, false), next: u.totp_enabled ? 'mfa_verify' : 'mfa_setup' };
}

/** Look up a session from its cookie value; extends the idle timer. Returns { session, user } or null. */
export async function getSession(db, token) {
  if (typeof token !== 'string' || token.length < 20 || token.length > 100) return null;
  const { rows: [s] } = await db.query(
    `SELECT s.*, u.email, u.name, u.totp_enabled, u.must_change_password FROM sessions s JOIN users u ON u.id = s.user_id
      WHERE s.token_hash = $1 AND s.expires_at > now() AND s.last_seen_at > now() - interval '${IDLE_MINUTES} minutes'`,
    [sha256(token)]);
  if (!s) return null;
  await db.query('UPDATE sessions SET last_seen_at = now() WHERE token_hash = $1', [s.token_hash]);
  return { session: s, user: { id: s.user_id, email: s.email, name: s.name, mfaEnabled: s.totp_enabled, mustChangePassword: s.must_change_password } };
}

export async function logout(db, token) {
  if (typeof token === 'string') await db.query('DELETE FROM sessions WHERE token_hash = $1', [sha256(token)]);
}

/**
 * Change your password (CPA edit sweep, batch 5): the current password and a fresh 6-digit code are both required,
 * so a session left open on someone else's computer can't be used to lock you out. Every other session of yours
 * is signed out; this one stays.
 */
export async function changePassword(db, userId, tokenHash, { currentPassword, newPassword, code }) {
  const { rows: [u] } = await db.query('SELECT * FROM users WHERE id = $1', [userId]);
  if (!(await verifyPassword(typeof currentPassword === 'string' ? currentPassword : '', u.password_hash))) {
    throw new AuthError('Your current password is not correct', 400);
  }
  const problems = passwordProblems(newPassword, u.email);
  if (problems.length) throw new LedgerError('New password is not valid', problems);
  if (newPassword === currentPassword) throw new LedgerError('New password is not valid', ['choose a password different from the current one']);
  await checkSecondFactor(db, userId, { code });
  await db.query('UPDATE users SET password_hash = $2, failed_logins = 0, locked_until = NULL, must_change_password = false WHERE id = $1', [userId, await hashPassword(newPassword)]);
  const { rowCount } = await db.query('DELETE FROM sessions WHERE user_id = $1 AND token_hash <> $2', [userId, tokenHash]);
  return { ok: true, otherSessionsEnded: rowCount };
}

/**
 * Choose your own password after an admin gave you a temporary one (migration 046). Only while the account is marked
 * "must change"; the person has just signed in with the temporary password and their second step, so neither is asked
 * again. Every other session of theirs is signed out.
 */
export async function replaceTemporaryPassword(db, userId, tokenHash, { newPassword }) {
  const { rows: [u] } = await db.query('SELECT * FROM users WHERE id = $1 FOR UPDATE', [userId]);
  if (!u.must_change_password) throw new AuthError('Your password is not a temporary one. Change it in Settings → Your sign-in.', 400);
  const problems = passwordProblems(newPassword, u.email);
  if (problems.length) throw new LedgerError('New password is not valid', problems);
  if (await verifyPassword(newPassword, u.password_hash)) throw new LedgerError('New password is not valid', ['choose a password different from the temporary one']);
  await db.query('UPDATE users SET password_hash = $2, must_change_password = false, failed_logins = 0, locked_until = NULL WHERE id = $1',
    [userId, await hashPassword(newPassword)]);
  await db.query('DELETE FROM sessions WHERE user_id = $1 AND token_hash <> $2', [userId, tokenHash]);
  return { ok: true };
}

/** Typed temporary password back to its printed form (abcd-efgh-jkmn-pqrs), or null if it can't be one. */
export function tidyTemporary(typed) {
  if (typeof typed !== 'string') return null;
  const bare = typed.toLowerCase().replace(/[\s\-–—_.]/g, '');
  return /^[a-z0-9]{16}$/.test(bare) ? bare.match(/.{4}/g).join('-') : null;
}

// A temporary password: 4 groups of 4 from an alphabet without look-alikes (no 0/O, 1/l/I), easy to read over the
// phone. 16 characters from 31 gives about 79 bits, and it is good only until the first sign-in.
const TEMP_ALPHABET = 'abcdefghjkmnpqrstuvwxyz23456789';
export function temporaryPassword() {
  const bytes = randomBytesFor(16);
  const chars = Array.from(bytes, (b) => TEMP_ALPHABET[b % TEMP_ALPHABET.length]).join('');
  return chars.match(/.{4}/g).join('-');
}
function randomBytesFor(n) {
  // Rejection sampling so every letter is equally likely (256 is not a multiple of 31).
  const out = [];
  const limit = 256 - (256 % TEMP_ALPHABET.length);
  while (out.length < n) for (const b of Buffer.from(randomToken(n * 2), 'base64url')) if (b < limit && out.length < n) out.push(b);
  return out;
}

/**
 * Admin dashboard (platform admins and developers only; the route checks): give someone a temporary password because
 * they forgot theirs and zAccountant can't email a reset link yet. Their sessions end, a lockout is lifted, and they
 * must choose a new password at their next sign-in. With twoStep, their authenticator is also forgotten (a lost
 * phone): they set up two-step sign-in again after the password. Nobody resets their own password here, and an admin
 * can't reset a developer's. Logged in password_resets; the temporary password itself is never stored or logged.
 */
export async function adminResetPassword(db, { email, reason, twoStep = false }, { actorEmail, actorRole, platformRoleOf }) {
  const e = normEmail(email);
  const why = typeof reason === 'string' ? reason.trim() : '';
  const errors = [];
  if (!EMAIL.test(e)) errors.push('enter the email they sign in with');
  if (!why || why.length > 500) errors.push('give a reason (up to 500 characters)');
  if (errors.length) throw new LedgerError('Password reset is not valid', errors);
  if (e === normEmail(actorEmail)) throw new LedgerError('Change your own password in Settings → Your sign-in.');
  const { rows: [u] } = await db.query('SELECT id, email, name FROM users WHERE email = $1 FOR UPDATE', [e]);
  if (!u) throw new LedgerError('No zAccountant account has that email. They can press Create an account on the sign-in page.');
  if (platformRoleOf(u.email) === 'developer' && actorRole !== 'developer') throw new LedgerError("Only a developer can reset a developer's password.");
  const temp = temporaryPassword();
  await db.query(
    `UPDATE users SET password_hash = $2, must_change_password = true, failed_logins = 0, locked_until = NULL
       ${twoStep ? ", totp_enabled = false, totp_secret_enc = NULL, totp_last_counter = NULL, recovery_codes = '{}'" : ''}
     WHERE id = $1`, [u.id, await hashPassword(temp)]);
  await db.query('DELETE FROM sessions WHERE user_id = $1', [u.id]);
  await db.query('INSERT INTO password_resets (user_id, user_email, reason, two_step_reset, reset_by) VALUES ($1,$2,$3,$4,$5)',
    [u.id, u.email, why, Boolean(twoStep), actorEmail]);
  return { email: u.email, name: u.name, temporaryPassword: temp, twoStepReset: Boolean(twoStep) };
}

/** The Admin dashboard's list of recent password resets. */
export async function listPasswordResets(db) {
  const { rows } = await db.query('SELECT user_email, reason, two_step_reset, reset_by, reset_at FROM password_resets ORDER BY reset_at DESC LIMIT 50');
  return rows.map((r) => ({ email: r.user_email, reason: r.reason, twoStep: r.two_step_reset, by: r.reset_by, at: r.reset_at }));
}

/**
 * Change the name people see (on members lists, timesheets, the top of the screen). The email address is the
 * sign-in and what owners add people by, so it can't change until zAccountant can confirm a new one by email.
 */
export async function updateMyName(db, userId, { name }) {
  if (typeof name !== 'string' || !name.trim() || name.trim().length > 100) throw new LedgerError('Name is not valid', ['enter your name (up to 100 characters)']);
  const { rows: [u] } = await db.query('UPDATE users SET name = $2 WHERE id = $1 RETURNING *', [userId, name.trim()]);
  return publicUser(u);
}

/** Step 1 of turning on two-factor: make a secret the person scans/types into their authenticator app. */
export async function mfaSetup(db, userId) {
  const { rows: [u] } = await db.query('SELECT * FROM users WHERE id = $1', [userId]);
  if (u.totp_enabled) throw new AuthError('Two-factor sign-in is already on', 400);
  const secret = newTotpSecret();
  await db.query('UPDATE users SET totp_secret_enc = $2 WHERE id = $1', [userId, encryptField(secret, `user:${userId}`)]);
  return { secret, otpauthUri: otpauthUri(secret, u.email) };
}

function makeRecoveryCodes() {
  const codes = Array.from({ length: 8 }, () => randomToken(6).replace(/[-_]/g, 'x').slice(0, 8).toUpperCase());
  return { codes, hashes: codes.map((c) => sha256(c)) };
}

/** Step 2: confirm the first code; two-factor is now required at every sign-in. Returns one-time recovery codes. */
export async function mfaEnable(db, userId, tokenHash, code) {
  const { rows: [u] } = await db.query('SELECT * FROM users WHERE id = $1', [userId]);
  if (u.totp_enabled) throw new AuthError('Two-factor sign-in is already on', 400);
  if (!u.totp_secret_enc) throw new AuthError('Start two-factor setup first', 400);
  const counter = verifyTotp(decryptField(u.totp_secret_enc, `user:${userId}`), code);
  if (counter === null) throw new AuthError('That code is not correct. Check the time on your phone and try the newest code.', 400);
  const { codes, hashes } = makeRecoveryCodes();
  await db.query('UPDATE users SET totp_enabled = true, totp_last_counter = $2, recovery_codes = $3 WHERE id = $1', [userId, counter, hashes]);
  await db.query('UPDATE sessions SET mfa_passed = true WHERE token_hash = $1', [tokenHash]);
  return { recoveryCodes: codes };
}

/** Check a 6-digit code (or a one-time recovery code). Each code works only once. */
export async function checkSecondFactor(db, userId, { code, recoveryCode }) {
  const { rows: [u] } = await db.query('SELECT * FROM users WHERE id = $1 FOR UPDATE', [userId]);
  if (!u.totp_enabled) throw new AuthError('Two-factor sign-in is not set up', 400);
  if (recoveryCode) {
    const h = sha256(String(recoveryCode).trim().toUpperCase());
    if (!u.recovery_codes.includes(h)) throw new AuthError('That recovery code is not valid');
    await db.query('UPDATE users SET recovery_codes = array_remove(recovery_codes, $2) WHERE id = $1', [userId, h]);
    return true;
  }
  const counter = verifyTotp(decryptField(u.totp_secret_enc, `user:${userId}`), code);
  if (counter === null || (u.totp_last_counter != null && counter <= Number(u.totp_last_counter))) {
    throw new AuthError('That code is not correct (or was already used)');
  }
  await db.query('UPDATE users SET totp_last_counter = $2 WHERE id = $1', [userId, counter]);
  return true;
}

export async function mfaVerify(db, userId, tokenHash, input) {
  await checkSecondFactor(db, userId, input);
  // New session id after full sign-in (prevents session fixation).
  await db.query('DELETE FROM sessions WHERE token_hash = $1', [tokenHash]);
  return { token: await newSession(db, userId, true) };
}

// ---- Passkeys (src/security/webauthn.js explains them)

const CHALLENGE_MINUTES = 5;
const MAX_PASSKEYS = 10;
const uuidBytes = (id) => Buffer.from(id.replace(/-/g, ''), 'hex').toString('base64url');

async function newChallenge(db, purpose, userId = null) {
  const challenge = randomToken(32);
  await db.query('DELETE FROM auth_challenges WHERE expires_at < now()');
  await db.query(`INSERT INTO auth_challenges (challenge_hash, purpose, user_id, expires_at)
                  VALUES ($1,$2,$3, now() + interval '${CHALLENGE_MINUTES} minutes')`, [sha256(challenge), purpose, userId]);
  return challenge;
}

/** Use up the challenge the browser signed (it is inside clientDataJSON). Returns it, or throws if unknown/expired. */
async function takeChallenge(db, credential, purpose, userId = null) {
  let challenge = null;
  try {
    const c = JSON.parse(Buffer.from(String(credential?.response?.clientDataJSON ?? ''), 'base64url').toString('utf8'));
    if (typeof c?.challenge === 'string' && c.challenge.length <= 200) challenge = c.challenge;
  } catch { /* handled below */ }
  const { rows: [row] } = challenge ? await db.query(
    `DELETE FROM auth_challenges WHERE challenge_hash = $1 AND purpose = $2 AND user_id IS NOT DISTINCT FROM $3 AND expires_at > now()
     RETURNING 1`, [sha256(challenge), purpose, userId]) : { rows: [] };
  if (!row) throw new AuthError('That request has expired. Try again.', 400);
  return challenge;
}

const asAuthError = (e) => (e instanceof WebAuthnError ? new AuthError(e.message, 400) : e);

/**
 * Step 1 of adding a passkey. The person must be fully signed in and type their authenticator code again, so
 * someone at an unlocked computer can't quietly add their own key to the account.
 */
export async function passkeyRegisterOptions(db, userId, { mfaCode }, rp) {
  if (!mfaCode) throw new AuthError('Enter the 6-digit code from your authenticator app', 400);
  await checkSecondFactor(db, userId, { code: mfaCode });
  const { rows: [u] } = await db.query('SELECT id, email, name FROM users WHERE id = $1', [userId]);
  const { rows: keys } = await db.query('SELECT credential_id, transports FROM passkeys WHERE user_id = $1', [userId]);
  if (keys.length >= MAX_PASSKEYS) throw new LedgerError(`You can keep at most ${MAX_PASSKEYS} passkeys. Remove one first.`);
  return {
    challenge: await newChallenge(db, 'register', userId),
    rp: { id: rp.rpId, name: 'zAccountant' },
    user: { id: uuidBytes(u.id), name: u.email, displayName: u.name },
    algorithms: ALGORITHMS,
    excludeCredentials: keys.map((k) => ({ id: k.credential_id, transports: k.transports })),
    timeout: CHALLENGE_MINUTES * 60_000,
  };
}

/** Step 2: save the new passkey the device made. */
export async function passkeyRegister(db, userId, { credential, name }, rp) {
  const label = typeof name === 'string' ? name.trim() : '';
  if (!label || label.length > 60) throw new LedgerError('Name this passkey (for example "Homer\'s iPhone"), at most 60 characters');
  const challenge = await takeChallenge(db, credential, 'register', userId);
  let k;
  try { k = verifyRegistration(credential, { challenge, origin: rp.origin, rpId: rp.rpId }); } catch (e) { throw asAuthError(e); }
  const { rows: [dup] } = await db.query('SELECT 1 FROM passkeys WHERE credential_id = $1', [k.credentialId]);
  if (dup) throw new LedgerError('That passkey is already saved');
  const { rows: [row] } = await db.query(
    `INSERT INTO passkeys (user_id, credential_id, public_key, algorithm, sign_count, transports, name)
     VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING id, name, created_at AS "createdAt"`,
    [userId, k.credentialId, k.publicKey, k.alg, k.signCount, k.transports, label]);
  return row;
}

export async function listPasskeys(db, userId) {
  const { rows } = await db.query(
    `SELECT id, name, to_char(created_at AT TIME ZONE 'America/Chicago', 'YYYY-MM-DD') AS "createdAt",
            to_char(last_used_at AT TIME ZONE 'America/Chicago', 'YYYY-MM-DD') AS "lastUsedAt"
       FROM passkeys WHERE user_id = $1 ORDER BY created_at`, [userId]);
  return rows;
}

/** Rename one of the person's own passkeys ("iPhone" → "Homer's iPhone 16"). */
export async function renamePasskey(db, userId, id, { name }) {
  if (typeof id !== 'string' || !UUIDISH.test(id)) throw new AuthError('Passkey not found', 404);
  const label = typeof name === 'string' ? name.trim() : '';
  if (!label || label.length > 60) throw new LedgerError('Name this passkey (for example "Homer\'s iPhone"), at most 60 characters');
  const { rows: [k] } = await db.query('UPDATE passkeys SET name = $3 WHERE id = $1 AND user_id = $2 RETURNING id, name', [id, userId, label]);
  if (!k) throw new AuthError('Passkey not found', 404);
  return k;
}

export async function removePasskey(db, userId, id) {
  if (typeof id !== 'string' || !UUIDISH.test(id)) throw new AuthError('Passkey not found', 404);
  const { rowCount } = await db.query('DELETE FROM passkeys WHERE id = $1 AND user_id = $2', [id, userId]);
  if (!rowCount) throw new AuthError('Passkey not found', 404);
}

/** Signing in with a passkey, step 1: a challenge for the device to sign. Any of the person's passkeys may answer. */
export async function passkeyLoginOptions(db, rp) {
  return { challenge: await newChallenge(db, 'login'), rpId: rp.rpId, timeout: CHALLENGE_MINUTES * 60_000 };
}

/**
 * Step 2: check the signature and start a fully signed-in session. A passkey is two factors in one: something
 * the person has (the device) and something they are or know (face, fingerprint or the device PIN).
 */
export async function passkeyLogin(db, { credential }, rp) {
  const challenge = await takeChallenge(db, credential, 'login');
  const id = typeof credential?.id === 'string' ? credential.id : '';
  const { rows: [k] } = await db.query(
    `SELECT k.*, u.email, u.name AS user_name, u.totp_enabled, u.must_change_password, u.locked_until FROM passkeys k JOIN users u ON u.id = k.user_id
      WHERE k.credential_id = $1`, [id]);
  if (!k) throw new AuthError('That passkey is not saved in zAccountant. Sign in with your password, then add it in Settings.');
  const handle = credential?.response?.userHandle;
  if (handle && handle !== uuidBytes(k.user_id)) throw new AuthError('That passkey belongs to a different account');
  if (k.locked_until && new Date(k.locked_until) > new Date()) {
    throw new AuthError(`Too many failed attempts. Try again after ${new Date(k.locked_until).toLocaleTimeString('en-US', { timeZone: 'America/Chicago' })} CT.`, 429);
  }
  let r;
  try {
    r = verifyAssertion(credential, { alg: k.algorithm, publicKey: k.public_key, signCount: Number(k.sign_count) },
      { challenge, origin: rp.origin, rpId: rp.rpId });
  } catch (e) { throw asAuthError(e); }
  await db.query('UPDATE passkeys SET sign_count = $2, last_used_at = now() WHERE id = $1', [k.id, r.signCount]);
  await db.query('UPDATE users SET failed_logins = 0, locked_until = NULL WHERE id = $1', [k.user_id]);
  return {
    user: { id: k.user_id, email: k.email, name: k.user_name, mfaEnabled: k.totp_enabled, mustChangePassword: k.must_change_password },
    token: await newSession(db, k.user_id, true),
  };
}

// ---- Memberships

const UUIDISH = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * What this user may do in this company: { role, roleName, permissions: Set, departmentId }, or null
 * if they are not a member. A custom role's permissions come from its company_roles row.
 */
export async function getAccess(db, userId, companyId) {
  const { rows: [m] } = await db.query(
    `SELECT m.role, m.department_id, r.name AS custom_name, r.permissions AS custom_permissions
       FROM memberships m LEFT JOIN company_roles r ON r.id = m.custom_role_id
      WHERE m.user_id = $1 AND m.company_id = $2`, [userId, companyId]);
  if (!m) return null;
  const custom = m.role === 'custom';
  return {
    role: m.role, roleName: custom ? m.custom_name : PRESET_ROLES[m.role].label,
    permissions: new Set(custom ? m.custom_permissions : PRESET_ROLES[m.role].permissions), departmentId: m.department_id,
  };
}

export async function getRole(db, userId, companyId) {
  return (await getAccess(db, userId, companyId))?.role ?? null;
}

export async function listMembers(db, companyId) {
  const { rows } = await db.query(
    `SELECT u.id, u.email, u.name, m.role, m.custom_role_id AS "roleId", r.name AS "customRoleName",
            m.department_id AS "departmentId", d.name AS "departmentName"
       FROM memberships m JOIN users u ON u.id = m.user_id
       LEFT JOIN company_roles r ON r.id = m.custom_role_id LEFT JOIN departments d ON d.id = m.department_id
      WHERE m.company_id = $1 ORDER BY u.name`, [companyId]);
  return rows.map((r) => ({ ...r, roleName: r.role === 'custom' ? r.customRoleName : PRESET_ROLES[r.role].label }));
}

/**
 * Add an existing user to a company, or change their role/department. `role` is a built-in role
 * (owner, accountant, bookkeeper, viewer, staff) or the id of a custom role. Email invitations come
 * with email delivery in a later sprint.
 */
export async function addMember(db, companyId, { email, role, departmentId = null }) {
  let preset = role;
  let customId = null;
  if (typeof role === 'string' && UUIDISH.test(role)) {
    const { rows: [r] } = await db.query('SELECT id FROM company_roles WHERE company_id = $1 AND id = $2', [companyId, role]);
    if (!r) throw new LedgerError('That role does not exist in this company');
    preset = 'custom'; customId = r.id;
  } else if (!ROLES.includes(role)) throw new LedgerError(`role must be one of ${ROLES.join(', ')}, or a custom role`);
  if (departmentId != null && departmentId !== '') {
    if (typeof departmentId !== 'string' || !UUIDISH.test(departmentId)) throw new LedgerError('That department does not exist');
    const { rows: [d] } = await db.query('SELECT id FROM departments WHERE company_id = $1 AND id = $2', [companyId, departmentId]);
    if (!d) throw new LedgerError('That department does not exist');
  } else departmentId = null;
  const { rows: [u] } = await db.query('SELECT id, email, name FROM users WHERE email = $1', [normEmail(email)]);
  if (!u) throw new LedgerError('No zAccountant user has that email. Ask them to sign up first.');
  if (preset !== 'owner') {
    const { rows: owners } = await db.query("SELECT user_id FROM memberships WHERE company_id = $1 AND role = 'owner'", [companyId]);
    if (owners.length === 1 && owners[0].user_id === u.id) throw new LedgerError('A company must keep at least one owner');
  }
  await db.query(
    `INSERT INTO memberships (company_id, user_id, role, custom_role_id, department_id) VALUES ($1,$2,$3,$4,$5)
     ON CONFLICT (company_id, user_id) DO UPDATE SET role = EXCLUDED.role, custom_role_id = EXCLUDED.custom_role_id, department_id = EXCLUDED.department_id`,
    [companyId, u.id, preset, customId, departmentId]);
  return { ...u, role: preset, roleId: customId, departmentId };
}

export async function removeMember(db, companyId, userId) {
  const { rows: owners } = await db.query("SELECT user_id FROM memberships WHERE company_id = $1 AND role = 'owner'", [companyId]);
  if (owners.length === 1 && owners[0].user_id === userId) throw new LedgerError('A company must keep at least one owner');
  await db.query('DELETE FROM memberships WHERE company_id = $1 AND user_id = $2', [companyId, userId]);
}

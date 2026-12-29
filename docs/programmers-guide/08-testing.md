# 8. Testing

Tests are the check calculations. A change isn't done until its tests pass on your machine and in CI (GitHub
Actions, `.github/workflows/`), which runs `npm ci`, `npm test` and `npm audit` once for each pull request update and once more when a change
lands on `main`.

## Two kinds of tests

| Files | Needs | What they cover |
|---|---|---|
| `test/*.unit.test.js` | nothing | pure functions: money, ledger rules, payroll engine, reports, imports, plans, help, feedback checks |
| `test/*.db.test.js` | `DATABASE_URL` to a PostgreSQL server where the login may `CREATE DATABASE` and `CREATE ROLE` | services and the HTTP API against a real database |

```bash
npm run test:unit                                   # seconds, no database
DATABASE_URL=postgres://zacc:zacc@localhost:5432/zacc_dev npm test   # everything
node --test test/api.db.test.js                     # one file
```

Each DB test file calls `freshDatabase()` (`test/db.js`), which creates its own randomly named database, runs every
migration, and drops the database afterwards. Tests never touch real data and can run in any order.

`freshDatabase({ withAppRole: true })` also creates the restricted runtime login and grants it exactly what
`grant.js` grants. `api.db.test.js` runs the whole web app on that login, the same way production runs. **This is
where a missing grant or a row-level-security mistake shows up.**

### Test files run side by side (why CI used to freeze)

`node --test` runs several test files at once, each in its own process, like several crews working one site. Two
rules in `test/db.js` keep them from tripping over each other:

- **The shared login is made race-safe.** All files share one restricted login, `zacc_app_test`. On a brand-new
  database server (every CI run) several files try to create it in the same instant; "create it if it doesn't
  exist" can't see one another file is still creating, so the loser got a duplicate-key error. The create now
  treats "someone else just made it" as success.
- **Every connection is closed, even after an error.** A Node program stays running while any network connection
  is open. The duplicate-key error used to skip the line that closed the admin connection, so that file's process
  never ended and the whole run sat until GitHub stopped it (Dec 2026: PRs 138 and 139). `withAdmin()` closes it in
  a `finally`, and `freshDatabase()` closes its pools if migration fails.

Don't add `--test-force-exit` to `npm test` as a cure for a hang: it ends a file as soon as the tests it knows
about are done, and a test declared after an `await` at the top of the file (`restoreDrill`, `offsiteDrill`,
`payroll.unit`) then silently never runs. Close what you open instead.

## What a good test looks like here

- **Hand-worked arithmetic in a comment** next to the numbers it checks, so a reviewer can verify it with a
  calculator:
  ```js
  //   2.5 × 531.25 = 1,328.125 → $1,328.13 (half-up);  tax 8.25% × 1,328.13 = 109.5707 → $109.57
  assert.deepEqual([i.body.subtotalCents, i.body.taxCents], [167813, 10957]);
  ```
- **Both sides of every rule:** the allowed case, and the refused case with its status and sentence.
- **Permissions:** an outsider gets 404, a role without the permission gets 403, a plan without the feature gets 402.
- **History stays put:** the runtime role can't `UPDATE` or `DELETE` posted rows, even with raw SQL.
- **Reports tie:** after a scenario, the balance sheet balances and the aging equals the control account.

## Checking screens (Playwright)

Before a pull request that changes the UI, run the app and click through it in a real browser:

```bash
DATABASE_URL=… NIGHTLY_JOB=off AUTH_RATE_LIMIT=1000 node src/server.js &
node my-check.mjs        # a Playwright script: sign up, two-step, create a company, use the screen, screenshot
```

In a Playwright script, load the library with `createRequire(import.meta.url)('playwright')`, and get the two-step
code with `totpCode(secret)` from `src/security/totp.js`. To test failures, `page.route('**/api/**', r => r.abort())`
simulates a dropped connection, and `r.fulfill({ status: 502, body: '<h1>Bad gateway</h1>' })` simulates a restart.

## Other checks

- `npm run drill:offsite`: the same drill on the newest off-site file, fetched back from the bucket (chapter 10).
- `npm run drill:restore`: restores a backup into a scratch database and proves the books still verify (chapter 10).
- `npm run test:load`: the load test against the 0.8 s target.
- `npm run verify:books`: re-verifies every company's audit chain and ledger.

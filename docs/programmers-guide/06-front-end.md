# 6. The browser side (Vue 3, no build step)

The screens are plain files the server sends as they are, except that the server compiles the markup in
`index.html` and `road.html` into JavaScript (see below). There is no bundler or `node_modules` in the browser.

| File | What it holds |
|---|---|
| `welcome.html`, `welcome.css`, `img/`; `prices.html`, `prices.js` | the public front page at `/` (services, security, sign-in buttons into `/app`) and the Prices page at `/prices` (from `GET /api/public/plans`; Homer 2026-10-25: prices on their own page; cards laid out like his RepairWerks pricing page: name, big price or a `[$ / mo]` placeholder, the yearly price, the plan's `points`, a button, Company highlighted). Plain HTML, no Vue. ⚠️ The Security section's "Coming" list (encryption on the user's side, Swiss servers) is Homer's plan, not fact yet: move an item to "Today" only when it is built |
| `index.html` | the app at `/app`: all the screens' markup: one `<section v-if="tab === '…'">` per tab, plus dialogs |
| `app.js` | the Vue app: `data()` (the state), `computed` (values worked out from the state), `watch.tab` (loads a tab's data), `methods` (button actions) |
| `styles.css` | every style, including print rules |
| `help.js` | the in-app Help guides (searchable; the ? button opens the guide for the current tab) |
| `feedback.js` | the Beta feedback recorder and pictures |
| `clock.js` | travel time from the clock: `clockTime(start, end, breaks)` shows the hours while typing (the server works them out again: `cleanEntry` takes `breaks` text, the Road item takes `start`/`end`/`breaks`) |
| `updateCheck.js` | "⟳ Newer version available" (Homer, 2026-12-01), desk and Road page. The server writes the build into each page (`<meta name="zacc-build">`, from `appVersion()`: package version + Railway's commit); `watchForUpdates()` returns `check()`, which asks `GET /api/public/version`: the desk calls it in `enterApp()` (each time someone gets past sign-in; Homer: start-up is the best time, not an hourly timer), the Road page when it opens; and on return to a tab whose last check was a day or more ago, and the first different answer shows the button, which reloads. It never reloads by itself. Add new Road files to `road-sw.js`'s list and bump its cache name |
| `paste.js` | `picturesFromClipboard()`: copied screenshots/photos as `File`s for the **📋 Paste** buttons beside photo pickers (app and Road page) |
| `boot.js` | a start-up guard loaded before the app: if the app hasn't drawn its first screen after 6 seconds (an old phone, a script that failed to load), it shows "zAccountant could not start in this browser" with the errors, instead of a blank page |
| `payee.js` | `payeeKey()`: the "same payee" key Banking uses to fill one choice into every line from the same payee (chapter 5, Banking) |
| `projectPick.js` | project drop-downs on the desk and the Road page: `projectChoices()` (open projects, newest number first) and `projectLabel()` ("number · project · customer") |
| `road.html`, `road.js`, `road-sw.js`, `road.webmanifest` | the phone's Road page at `/road`: its own small Vue app, the service worker that keeps a copy for no-signal starts, and the "add to Home Screen" description (chapter 5, Road page) |
| `templates/` | CSV templates people download for imports |

## The screens are compiled on the server (since Oct 2026)

Vue cannot draw `index.html`'s markup directly; it first turns it into JavaScript (a *render function*). That used
to happen in each browser, after the browser had read the markup its own way, and iPhone Safari 26 read it
differently enough to stop with `SyntaxError: Unexpected token '<'` and a blank page. Now `src/core/pages.js` does
it once on the server, from the file exactly as written, like compiling a Fortran program instead of interpreting it
on each machine:

- `GET /app` sends `index.html` with the screens cut out (an empty `<div id="app" v-cloak>`), and
  `GET /app.render.js` sends the compiled screens; `app.js` imports `render` from it. `/road` and `/road.render.js`
  work the same way for the Road page.
- It recompiles when the file changes, so edit `index.html` and reload; no restart, still no build step.
- A template mistake (for example the same attribute twice) throws with its line number, and
  `test/pages.unit.test.js` fails, instead of a blank page in some browser.
- The markup is now read by Vue's rules, not the browser's: a `<tr>` straight inside `<table>` no longer gets a
  hidden `<tbody>`, so write `<tbody>` in the markup when CSS needs one (`tbody.entry` does).
- The CSP no longer allows `'unsafe-eval'`: nothing in the browser builds code from text any more.

## How Vue works here, in engineering terms

The page is a drawing whose dimensions are linked to a table of values. `data()` is the table. The markup
references values with `{{ value }}`, `v-model` (a two-way link to an input box), `v-if` (show this only when
something is true) and `v-for` (repeat this for each item in a list). Change a value in a method and every place
that shows it redraws by itself. You never write "find this element and change its text".

## Patterns to follow

- **Calling the server:** `api(method, url, body)` returns the parsed JSON or throws an `Error` whose message is a
  sentence for the person. Wrap user actions in `this.run(() => api(...), 'Saved.')`. It shows the success toast, or
  the error in a red toast, and returns `undefined` on failure, so `if (!r) return;` is all you need.
- **Saves that post money** send an `Idempotency-Key` header (`newKey()` when the form opens). Pressing Save twice,
  or again after a dropped connection, records it once.
- **Permissions:** `can('invoices')` hides what a role can't use. `has('payroll')` hides what the plan doesn't
  include. These only hide; the server refuses anyway.
- **Money in the browser:** amounts arrive as integer cents. Show them with `money(cents)`. Typed amounts are sent
  as text (`"531.25"`), and the server parses them.
- **Quick add in a list:** a `<select>` gets a last option with the value `NEW_CONTACT` (`'+new'`), labelled
  "+ Add new customer… / vendor… / project… / rate…". Its change handler resets the select and opens a small form in
  `.overlay.top`; saving reloads the list and picks the new record. Invoice lines start from `newLine()` (income
  account from `localStorage zacc.lastIncome.<companyId>`, else 4100); `saveLinePrice(l)` keeps a typed price as the rate.
  `sortLines()` keeps invoice lines oldest-first (on date blur, add, pull-in, save); rows are keyed by the line's
  screen-only `row` tag so the boxes move with their line.
- **Printed colours:** browsers drop backgrounds when printing unless the element has `print-color-adjust: exact`
  (the printed invoice's blue heading and light-blue bands in `styles.css` use it). An `@page` margin box
  (`@bottom-right` page number) turns off Chrome's own print header and footer (date, title, web address).
- **Dates:** ISO `'YYYY-MM-DD'` everywhere. `usDate()` shows MM/DD/YYYY on printed documents.
  "Today" is the computer's own calendar day: `today()` in `app.js` (and `road.js`) shifts by `getTimezoneOffset()`
  before `toISOString()`, because `toISOString()` alone is the UTC date, already tomorrow after 6 PM Central.
  Never use `new Date().toISOString().slice(0, 10)` for today in the browser. Date boxes for work done (time) take
  `:max="todayIso()"` and no lower limit.
- **Build number:** `GET /api/auth/me` (and sign-in) return `version` from `appVersion()` in `src/core/platform.js`:
  `package.json`'s version plus `+` and the first 7 characters of Railway's `RAILWAY_GIT_COMMIT_SHA`. The status bar at the
  bottom shows it after the company name as `Build …`, and beta reports record the same string.

Desk header (`header.top.desk-top` in `index.html`): a blue `.top-banner` (brand tile, company box; `.who` pushed right
with `margin-left: auto`) over a `nav.rail` of page tabs, Help last. Colours are `--banner*` tokens in `styles.css`.
It is sticky on wide screens and scrolls away below 640px. The Road page keeps its own one-line `body.road .top`.
(`.banner` is the unrelated yellow notice box, hence the name `.top-banner`.)

Zoom: the status bar's slider sets the CSS variable `--zoom` on `<html>` (CSSOM, allowed by the CSP), and
`.top, main { zoom: var(--zoom) }` scales the header and page, never the status bar. The choice is kept in
`localStorage` (`zacc.zoom`); print resets it to 1. Sizes in `styles.css` are px, so `zoom` (not `font-size`) is what scales them.

The status bar also has ⤢ (Fullscreen API on `<html>`, hidden where the browser lacks it) and ⋮ Options, built from
`STATUS_OPTIONS` in `public/app.js`: sections of items `{ id, label, choices, ready, showIf }`, values in `prefs`
(`localStorage` `zacc.prefs`, defaults `PREF_DEFAULTS`). To add a setting, add an item there; `ready: false` shows a
"coming" tag until the code that applies it exists. Theme override is such a placeholder: making it work means moving
the dark colours from `@media (prefers-color-scheme: dark)` to a `[data-theme=dark]` rule as well.

## Security rules the browser must follow

The page's Content-Security-Policy allows only scripts and styles from this site, and pictures from this site or
`data:` URLs. In practice:
- **No inline `style="…"` attributes and no inline scripts.** Add a class to `styles.css`.
- Pictures chosen by the person are read as `data:` URLs (`FileReader`), never `blob:` URLs, which are blocked.
- Third-party scripts are served from `node_modules` through a `/vendor/…` route in `src/app.js`, never from a CDN.

## Printing and PDFs

`printPage` prints only the card holding the button (or the section's `.print-me` card). Print rules in
`styles.css` hide navigation, buttons, hints and anything with class `no-print`. People choose "Save as PDF" in
the browser's print window.

## Checking a screen change

Run the app locally and drive it with Playwright (installed in the cloud environment). Sign up, turn on two-step
with `totpCode()` from `src/security/totp.js`, create a company, then click through and take screenshots. See
chapter 8.

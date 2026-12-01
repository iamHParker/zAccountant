// "Newer version available" (Homer, 2026-12-01). At start-up (on the desk: right after you sign in, i.e. once you are
// past security) the page asks the server which build it is running now. If that differs from the build this page
// was loaded from (written into the page as <meta name="zacc-build">), the banner offers a reload. A tab left open
// for days also asks again when you come back to it, at most once a day.
//
// ℹ️ Why it's needed: a browser tab can stay open for days. When we deploy a new build on Railway, that tab keeps
// running the old code until it is reloaded, like an engineer still working from last week's drawing set. This is
// the transmittal that says a new revision is out. It never reloads by itself, so nothing half-typed is lost.

export const DAY = 24 * 60 * 60 * 1000;

/** True when the server is running a different build from the one this page came from. Blank on either side: no. */
export function isNewer(running, live) {
  return Boolean(running) && Boolean(live) && running !== live;
}

/** The build this page was loaded from (the server writes it into the page). */
export function pageBuild(doc = document) {
  return doc.querySelector('meta[name="zacc-build"]')?.content ?? '';
}

/**
 * Starts watching and gives back check(), for the page to call at start-up (the desk calls it after sign-in).
 * Coming back to the tab checks again if the last check was a day or more ago. onNewer(liveBuild) is called once,
 * the first time the server reports a different build; then it stops. No signal or a server hiccup: tried next time.
 */
export function watchForUpdates(onNewer, { running = pageBuild(), recheckAfter = DAY, fetchFn = (...a) => fetch(...a), now = () => Date.now() } = {}) {
  let last = 0;
  let done = !running;
  const check = async () => {
    if (done) return;
    last = now();
    try {
      const res = await fetchFn('/api/public/version', { cache: 'no-store' });
      if (!res.ok) return;
      const { version } = await res.json();
      if (!done && isNewer(running, version)) { done = true; stop(); onNewer(version); }
    } catch { /* offline or the server is restarting: try again next time */ }
  };
  const onReturn = () => { if (document.visibilityState === 'visible' && last && now() - last >= recheckAfter) check(); };
  if (!done) document.addEventListener('visibilitychange', onReturn);
  function stop() { document.removeEventListener('visibilitychange', onReturn); }
  return { check, stop };
}

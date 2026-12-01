// "Newer version available" (Homer, 2026-12-01). Every hour, and when you come back to the tab, the page asks the
// server which build it is running now. If that differs from the build this page was loaded from (written into the
// page as <meta name="zacc-build">), the banner offers a reload.
//
// ℹ️ Why it's needed: a browser tab can stay open for days. When we deploy a new build on Railway, that tab keeps
// running the old code until it is reloaded, like an engineer still working from last week's drawing set. This is
// the transmittal that says a new revision is out. It never reloads by itself, so nothing half-typed is lost.

export const HOUR = 60 * 60 * 1000;
const RECHECK_ON_RETURN = 5 * 60 * 1000; // back to the tab: ask again only if the last ask was 5+ minutes ago

/** True when the server is running a different build from the one this page came from. Blank on either side: no. */
export function isNewer(running, live) {
  return Boolean(running) && Boolean(live) && running !== live;
}

/** The build this page was loaded from (the server writes it into the page). */
export function pageBuild(doc = document) {
  return doc.querySelector('meta[name="zacc-build"]')?.content ?? '';
}

/**
 * Starts watching. Calls onNewer(liveBuild) once, the first time the server reports a different build, then stops.
 * No signal or a server hiccup is simply tried again at the next check.
 */
export function watchForUpdates(onNewer, { running = pageBuild(), every = HOUR, fetchFn = (...a) => fetch(...a), now = () => Date.now() } = {}) {
  if (!running) return () => {};
  let last = 0;
  let done = false;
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
  const onReturn = () => { if (document.visibilityState === 'visible' && now() - last >= RECHECK_ON_RETURN) check(); };
  const timer = setInterval(check, every);
  document.addEventListener('visibilitychange', onReturn);
  function stop() { clearInterval(timer); document.removeEventListener('visibilitychange', onReturn); }
  check();
  return stop;
}

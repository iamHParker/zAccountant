// "Next phase" of a project (Homer, 2026-12-04): the [+] beside edit · close · merge · delete starts a new project
// with the next letter on the number: 1234 → 1234A, then 1234B … Z, AA, AB … (the column letters of a spreadsheet,
// the same run as a repeated invoice number). Pressing [+] on 1234A also gives the next free letter after 1234,
// so the phases stay one series. The new project copies the customer and site address; the number and name are
// filled in and can still be changed before it is saved.
// Shared by the desk (app.js) and the phone (road.js); runs on the phone with no signal, from its project list.

/** The number at the front of a project name: "2601 Smith Residence" → "2601", "26-151 Richards" → "26-151". */
export const leadingNumber = (name) => /^([A-Za-z]{0,3}\d[\d.-]*[A-Za-z]?)(?=$|[\s_–—:,;()-])/.exec(String(name ?? '').trim())?.[1].replace(/[.-]+$/, '') ?? '';

/** The project's number without a phase letter: "1234B" → "1234", "26-151A" → "26-151", "1234" → "1234". */
export function phaseBase(code) {
  const c = String(code ?? '').trim();
  return /^(.*\d)[A-Za-z]{1,3}$/.exec(c)?.[1] ?? c;
}

/** The letters for phase n (1 → A, 26 → Z, 27 → AA). */
function letters(n) {
  let k = n; let s = '';
  while (k > 0) { k -= 1; s = String.fromCharCode(65 + (k % 26)) + s; k = Math.floor(k / 26); }
  return s;
}

/**
 * The next phase of project p, given every project on the list (closed ones too, where known): { code, name, customerId,
 * address }, or null when p has no number to build on. A number or a name already in use is skipped.
 */
export function nextPhase(p, projects) {
  const own = String(p?.code ?? '').trim() || leadingNumber(p?.name);
  if (!own) return null;
  const base = phaseBase(own);
  const codes = new Set(); const names = new Set();
  for (const x of projects ?? []) {
    const c = String(x.code ?? '').trim() || leadingNumber(x.name);
    if (c) codes.add(c.toLowerCase());
    if (x.name) names.add(String(x.name).trim().toLowerCase());
  }
  const name = String(p.name ?? '').trim().replace(/\s*\(phase [A-Z]{1,3}\)$/i, '');
  // "1234 Smith Residence" → "1234A Smith Residence"; a name without the number gets "(phase A)" after it.
  const startsWithOwn = name.toLowerCase().startsWith(own.toLowerCase());
  for (let n = 1; n <= 702; n++) { // up to ZZ
    const code = base + letters(n);
    if (code.length > 30 || codes.has(code.toLowerCase())) continue;
    const newName = (startsWithOwn ? code + name.slice(own.length) : `${name} (phase ${letters(n)})`).slice(0, 80);
    if (names.has(newName.toLowerCase())) continue;
    return { code, name: newName, customerId: p.customerId ?? '', address: p.address ?? '' };
  }
  return null;
}

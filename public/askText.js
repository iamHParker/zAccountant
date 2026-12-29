// Ask the accountant: turn an answer's plain text into safe HTML for the floating window (Homer, 2026-12-29).
// The answer comes from Claude, so every character is escaped first; only **bold**, numbered lists ("1. "),
// dashed lists ("- ") and paragraphs are then put back as tags. Nothing else from the text can become HTML.

const escape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
const inline = (s) => escape(s).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/(^|[^*])\*([^*\s][^*]*)\*(?!\*)/g, '$1<em>$2</em>');

/** The answer text → HTML with <p>, <ol>, <ul>, <li>, <strong> and <em> only. */
export function answerHtml(text) {
  const out = [];
  let list = null; // 'ol' or 'ul' while inside one
  let para = [];
  const flushPara = () => { if (para.length) out.push(`<p>${para.map(inline).join('<br>')}</p>`); para = []; };
  const closeList = () => { if (list) out.push(`</${list}>`); list = null; };
  for (const raw of String(text ?? '').split(/\r?\n/)) {
    const line = raw.trim();
    const num = line.match(/^(\d{1,2})[.)]\s+(.*)$/);
    const dash = line.match(/^[-•*]\s+(.*)$/);
    if (num || dash) {
      flushPara();
      const kind = num ? 'ol' : 'ul';
      if (list !== kind) { closeList(); out.push(kind === 'ol' && num[1] !== '1' ? `<ol start="${Number(num[1])}">` : `<${kind}>`); list = kind; }
      out.push(`<li>${inline(num ? num[2] : dash[1])}</li>`);
    } else if (!line) {
      flushPara(); closeList();
    } else if (list && /^\s{2,}/.test(raw)) {
      out[out.length - 1] = out.at(-1).replace(/<\/li>$/, `<br>${inline(line)}</li>`); // an indented line continues the item
    } else {
      closeList(); para.push(line);
    }
  }
  flushPara(); closeList();
  return out.join('');
}

/** Where the window was left on this computer ({ x, y, w, h } in pixels), or null for the default spot. */
export function lastAskPlace(storage = globalThis.localStorage) {
  try {
    const p = JSON.parse(storage.getItem('zacc.askPlace'));
    return ['x', 'y', 'w', 'h'].every((k) => Number.isFinite(p?.[k])) ? p : null;
  } catch { return null; }
}
export function keepAskPlace(place, storage = globalThis.localStorage) {
  try { storage.setItem('zacc.askPlace', JSON.stringify(place)); } catch { /* private window: not kept */ }
}

/** Keep the window on the screen: at least its title bar stays reachable after a drag or a smaller browser window. */
export function clampPlace({ x, y, w, h }, view) {
  const width = Math.min(Math.max(w, 300), view.w);
  const height = Math.min(Math.max(h, 260), view.h);
  return {
    x: Math.round(Math.min(Math.max(x, 0), Math.max(view.w - width, 0))),
    y: Math.round(Math.min(Math.max(y, 0), Math.max(view.h - 48, 0))),
    w: Math.round(width), h: Math.round(height),
  };
}

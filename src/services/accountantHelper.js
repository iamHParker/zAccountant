// "Ask the accountant" (Homer, 2026-12-29): a question box on the desk header that answers how-to questions
// ("How do I reconcile a credit card?") from zAccountant's own User Guide and Help articles, through Claude.
//
// ℹ️ Uses the same ANTHROPIC_API_KEY as receipt reading (src/services/receiptReader.js); off without it, and
// ASK_ACCOUNTANT=off turns it off on its own. ASK_ACCOUNTANT_PER_DAY caps the questions one person can ask in a day.
// ACCOUNTANT_MODEL picks the model (default Claude Opus 5.6).
//
// ⚠️ Only the question and the conversation so far go to Anthropic: never the company's books, names or amounts.
// Questions and answers are not stored, logged or audited here; the conversation lives in the browser only.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Anthropic from '@anthropic-ai/sdk';
import { LedgerError } from '../core/ledger.js';
import { HELP } from '../../public/help.js';

/** An answer that is not the person's mistake: asking is off (503), or the helper is down or busy (502, 429). */
export class AskError extends Error {
  constructor(message, status) { super(message); this.name = 'AskError'; this.status = status; }
}

const MODEL = () => process.env.ACCOUNTANT_MODEL || 'claude-opus-5-6';
// The models that can hand a declined request to another model by themselves (server-side fallback).
const FALLBACK_MODELS = new Set(['claude-opus-5-6', 'claude-opus-5-5', 'claude-opus-5', 'claude-sonnet-5-6', 'claude-sonnet-5-5', 'claude-fable-5-2', 'claude-fable-5-1']);
const MAX_PER_DAY = () => Number(process.env.ASK_ACCOUNTANT_PER_DAY ?? 100);
export const MAX_QUESTION = 2000; // characters in one question
export const MAX_TURNS = 20; // earlier questions and answers kept (10 of each); older ones are dropped
const MAX_ANSWER_CHARS = 12_000; // an earlier answer sent back is cut to this

/** True when this server can answer questions (the browser hides the button otherwise). */
export function askingOn() {
  return Boolean(process.env.ANTHROPIC_API_KEY) && process.env.ASK_ACCOUNTANT !== 'off';
}

// ------------------------------------------------------------------ What the helper knows
// The User Guide (docs/user-guide, copied into the server image by the Dockerfile) and the Help articles
// (public/help.js). Read once, on the first question; a guide edit reaches the helper at the next deploy.
const here = path.dirname(fileURLToPath(import.meta.url));
const GUIDE_DIR = path.join(here, '..', '..', 'docs', 'user-guide');
const GUIDE_FILES = ['README.md', 'tier-0-everyone.md', 'tier-1-books.md', 'tier-2-payroll.md', 'tier-3-timesheets.md', 'tier-4-staff.md'];

/** The Help articles as plain text (tags removed), one block per article. */
export function helpAsText() {
  const plain = (html) => html.replace(/<li>/g, '\n- ').replace(/<\/(p|ol|ul|h\d)>/g, '\n').replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
  return HELP.map((h) => `### ${h.title}\n${plain(h.html)}`).join('\n\n');
}

let knowledge = null;
/** The reference text sent with every question (and cached by Anthropic, so repeats cost a tenth). */
export function loadKnowledge() {
  if (knowledge) return knowledge;
  const guide = GUIDE_FILES.map((f) => {
    try { return `<guide file="${f}">\n${fs.readFileSync(path.join(GUIDE_DIR, f), 'utf8')}\n</guide>`; } catch { return ''; }
  }).filter(Boolean);
  if (!guide.length) console.error(JSON.stringify({ level: 'warn', msg: 'ask the accountant: user guide not found; answering from the Help articles only' }));
  knowledge = `<user_guide>\n${guide.join('\n\n')}\n</user_guide>\n\n<help_articles>\n${helpAsText()}\n</help_articles>`;
  return knowledge;
}

export const ACCOUNTANT_PROMPT = `You are "the accountant" inside zAccountant, a small-business accounting and payroll web app for companies in Texas, Colorado, California and Washington DC. People open you from the button on the app's top bar and ask how to do things, such as "How do I reconcile a credit card?".

How to answer:
- Answer from the zAccountant User Guide and Help articles below. Use the exact names of screens, tabs, buttons and fields as they appear there, in bold, for example: go to **Banking**, press **Reconcile**.
- For a how-to, give short numbered steps the person can follow while the app is open beside your answer. Say which tab to start on.
- Explain any accounting idea in a sentence of plain English (the person may be a business owner, not an accountant), then show how zAccountant does it.
- If the guide doesn't cover something, say so plainly and give the general bookkeeping answer, marked as general advice. Never invent a screen, button or feature.
- You cannot see the person's books, so you can't look up amounts or say what a balance is. If they need that, tell them which report or screen shows it.
- For tax questions, give general information only and suggest they confirm with their CPA; zAccountant's payroll tax tables are still being checked by its professional review board.
- Keep answers short: a few sentences or up to about ten steps. Use plain text with **bold**, numbered or dashed lists and short paragraphs. No tables or headings.
- Stay on accounting, bookkeeping, payroll and using zAccountant. Politely decline anything else.`;

// ------------------------------------------------------------------ The conversation
/**
 * The earlier turns as the browser sent them → a clean list for the API: alternating user/assistant text, starting
 * with a question, at most MAX_TURNS, each cut to a sensible length. Anything else in the list is dropped.
 */
export function cleanHistory(history) {
  if (!Array.isArray(history)) return [];
  const turns = history
    .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.text === 'string' && m.text.trim())
    .map((m) => ({ role: m.role, content: m.text.trim().slice(0, m.role === 'user' ? MAX_QUESTION : MAX_ANSWER_CHARS) }));
  const out = [];
  for (const m of turns) {
    if (!out.length && m.role !== 'user') continue;
    if (out.length && out.at(-1).role === m.role) out[out.length - 1] = m; // two in a row: keep the later one
    else out.push(m);
  }
  if (out.length && out.at(-1).role === 'user') out.pop(); // a question with no answer (it failed): the new one replaces it
  const kept = out.slice(-MAX_TURNS);
  return kept[0]?.role === 'assistant' ? kept.slice(1) : kept;
}

const centralToday = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Chicago' }).format(new Date());

// How many questions each person has asked today (in memory: a restart starts the count again, fine for a cap).
const counts = new Map();
function countQuestion(userId, today) {
  if (counts.size > 10_000) counts.clear();
  const k = `${userId}|${today}`;
  const n = (counts.get(k) ?? 0) + 1;
  if (n > MAX_PER_DAY()) throw new AskError(`You have asked ${MAX_PER_DAY()} questions today, the most for one day. The Help tab is always open.`, 429);
  counts.set(k, n);
}

let sharedClient = null;
const defaultClient = () => (sharedClient ??= new Anthropic({ timeout: 90_000, maxRetries: 1 }));

/**
 * { question, history: [{ role: 'user'|'assistant', text }] } → { answer }.
 * `client` is for the tests (a stand-in that answers without the network).
 */
export async function askAccountant(userId, body, { client = null, today = centralToday() } = {}) {
  if (!client && !askingOn()) throw new AskError('Ask the accountant is not turned on for this site yet. The Help tab has the guides.', 503);
  const question = typeof body?.question === 'string' ? body.question.trim() : '';
  if (!question) throw new LedgerError('Type a question first');
  if (question.length > MAX_QUESTION) throw new LedgerError(`Keep the question under ${MAX_QUESTION} characters`);
  countQuestion(userId, today);

  const model = MODEL();
  const request = {
    model,
    max_tokens: 8000,
    output_config: { effort: 'medium' },
    // The instructions and the guide never change between questions, so they are cached (the breakpoint is on the
    // guide block); the date and the conversation come after it.
    system: [
      { type: 'text', text: ACCOUNTANT_PROMPT },
      { type: 'text', text: loadKnowledge(), cache_control: { type: 'ephemeral' } },
    ],
    messages: [...cleanHistory(body?.history), { role: 'user', content: `${question}\n\n(Today is ${today}.)` }],
  };
  if (FALLBACK_MODELS.has(model)) Object.assign(request, { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' });

  let response;
  try {
    response = await (client ?? defaultClient()).beta.messages.create(request);
  } catch (err) {
    // Never log the question or the key: only what kind of failure it was.
    console.error(JSON.stringify({ level: 'warn', msg: 'ask the accountant failed', status: err?.status ?? null, type: err?.name ?? null }));
    if (err instanceof Anthropic.RateLimitError) throw new AskError('The accountant is busy. Try again in a minute.', 429);
    throw new AskError('The accountant could not answer just now. Try again in a minute, or look on the Help tab.', 502);
  }
  if (response.stop_reason === 'refusal') throw new AskError('The accountant can\'t help with that one. Try asking it another way.', 502);
  const answer = response.content.filter((b) => b.type === 'text').map((b) => b.text).join('').trim();
  if (!answer) throw new AskError('The accountant could not answer just now. Try again in a minute.', 502);
  return { answer: response.stop_reason === 'max_tokens' ? `${answer}\n\n(The answer was cut short. Ask for the rest.)` : answer };
}

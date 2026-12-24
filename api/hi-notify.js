/**
 * Rings our phones when somebody writes in the Hi chat, through Telegram.
 *
 * An alert, not the record: the full chat still arrives by email from
 * send-email.js, and nothing there depends on this. If Telegram is down or
 * not set up, the visitor never notices.
 *
 * Required environment variables (Vercel, Settings, Environment Variables):
 *   TELEGRAM_BOT_TOKEN  from @BotFather
 *   TELEGRAM_CHAT_ID    the group the bot writes to, usually starts with -
 * NEVER write either one in a file. This is a public repository.
 */

const TITLES = {
  started: 'New message on the website',
  email: 'They left an email',
  finished: 'Chat finished',
};

/* Telegram refuses anything over 4096 characters. */
const LIMITS = { name: 100, email: 254, page: 200, text: 3300 };

/* How often the group can be written to. A whole chat is three alerts, so one
   address gets two chats in ten minutes, and everybody together gets thirty
   alerts an hour. Past that the alert is dropped; the visitor sees nothing and
   the email still goes.

   Kept in memory, so each running copy of this function counts for itself and
   a fresh one starts from zero. That stops one person with a script, not a
   determined crowd: for that, add a rate limit rule on /api/hi-notify in
   Vercel's Firewall, which counts before the function ever runs. */
const PER_ADDRESS = { most: 6, window: 10 * 60 * 1000 };
const TOGETHER = { most: 30, window: 60 * 60 * 1000 };
const seen = new Map();
let all = [];

const allowed = (address) => {
  const now = Date.now();
  all = all.filter((at) => now - at < TOGETHER.window);
  seen.forEach((times, key) => {
    const kept = times.filter((at) => now - at < PER_ADDRESS.window);
    if (kept.length) seen.set(key, kept);
    else seen.delete(key);
  });
  const mine = seen.get(address) || [];
  if (mine.length >= PER_ADDRESS.most || all.length >= TOGETHER.most) return false;
  seen.set(address, [...mine, now]);
  all.push(now);
  return true;
};

const clean = (value, limit) => (typeof value === 'string' ? value.trim().slice(0, limit) : '');

const post = async (chat, text, quiet) => {
  const response = await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    /* No parse_mode: what a visitor types is shown exactly as typed. */
    body: JSON.stringify({
      chat_id: chat,
      text,
      disable_notification: quiet,
      link_preview_options: { is_disabled: true },
    }),
    signal: AbortSignal.timeout(6000),
  });
  return response.json();
};

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  /* Browsers name the site a request comes from; other sites are refused. */
  let from = '';
  try {
    from = new URL(req.headers.origin).host;
  } catch (error) {
    from = '';
  }
  if (!from || from !== req.headers.host) return res.status(403).json({ error: 'Not allowed' });

  const body = req.body || {};
  const title = Object.prototype.hasOwnProperty.call(TITLES, body.stage) ? TITLES[body.stage] : '';
  const text = clean(body.text, LIMITS.text);
  if (!title || !text) return res.status(400).json({ error: 'Missing required fields' });

  if (!process.env.TELEGRAM_BOT_TOKEN || !process.env.TELEGRAM_CHAT_ID) {
    console.error('Telegram is not configured: set TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID.');
    return res.status(500).json({ error: 'Alerts are not configured' });
  }

  /* Vercel writes this header itself, so a caller cannot choose it. */
  const address = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
  if (!allowed(address)) return res.status(429).json({ error: 'Too many alerts' });

  const name = clean(body.name, LIMITS.name);
  const email = clean(body.email, LIMITS.email);
  const page = clean(body.page, LIMITS.page);
  const message = [
    title,
    name && `Name: ${name}`,
    email && `Email: ${email}`,
    page && `Page: ${page}`,
    `\n${text}`,
  ].filter(Boolean).join('\n');

  try {
    /* The first message rings. The email in between only updates the group. */
    const quiet = body.stage === 'email';
    let result = await post(process.env.TELEGRAM_CHAT_ID, message, quiet);
    /* Telegram gives a group a new id when it grows into a supergroup, and
       says so in the refusal. */
    const moved = result.parameters?.migrate_to_chat_id;
    if (moved) {
      console.error(`The Telegram group moved. Set TELEGRAM_CHAT_ID to ${moved}.`);
      result = await post(moved, message, quiet);
    }
    if (!result.ok) throw new Error(result.description || 'refused');
    return res.status(200).json({ success: true });
  } catch (error) {
    /* The name only: a network error can carry the address, token included. */
    console.error('Telegram alert failed:', error.name, String(error.message).split(process.env.TELEGRAM_BOT_TOKEN).join('***'));
    return res.status(502).json({ error: 'Alert failed' });
  }
}

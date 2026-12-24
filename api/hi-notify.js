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

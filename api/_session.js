/**
 * The client-area cookie: who it is for, when it dies, and proof it was us
 * who wrote it.
 *
 * A cookie that merely says "rheofit" is a cookie anyone can type into their
 * own browser. This one carries an HMAC over the client and the expiry, taken
 * with a secret that only the server has, so it can be read by anybody and
 * forged by nobody. There is no session store behind it - the signature IS
 * the session, which is what lets the gate run at the edge without a database
 * call on every PDF.
 */

import crypto from 'node:crypto';

export const COOKIE = 'mhz_client';

/* A working week. Long enough that a client reviewing a deck over a few days
   is not asked twice, short enough that a laptop left in a hotel is not a
   standing invitation. */
const LIFETIME_MS = 7 * 24 * 60 * 60 * 1000;

const secret = () => process.env.CLIENT_ACCESS_SECRET || '';

const sign = (body) =>
  crypto.createHmac('sha256', secret()).update(body).digest('hex');

export const issue = (slug) => {
  const body = `${slug}.${Date.now() + LIFETIME_MS}`;
  return `${body}.${sign(body)}`;
};

/* Returns the client the token is good for, or null. Null for anything at all
   that is not a current, correctly signed token - no partial credit. */
export const readToken = (token) => {
  if (!token || !secret()) return null;

  const cut = token.lastIndexOf('.');
  if (cut === -1) return null;

  const body = token.slice(0, cut);
  const given = token.slice(cut + 1);
  const want = sign(body);

  /* Compared byte by byte in constant time. A plain === returns as soon as it
     finds a difference, and the time it took to say no is itself a hint about
     how much of the signature was right - enough, over many tries, to work
     one out a character at a time. */
  const a = Buffer.from(given, 'utf8');
  const b = Buffer.from(want, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

  const [slug, expiry] = body.split('.');
  if (!slug || !expiry) return null;
  if (Date.now() > Number(expiry)) return null;

  return slug;
};

export const readCookie = (header, name = COOKIE) => {
  const found = (header || '')
    .split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${name}=`));
  return found ? decodeURIComponent(found.slice(name.length + 1)) : null;
};

/* Path is /, not /client: the cookie has to reach the API endpoints as well
   as the files. HttpOnly so no script can read it, Secure so it never travels
   in clear, Lax so it is not sent along with a request some other site made. */
export const cookieHeader = (token) =>
  `${COOKIE}=${encodeURIComponent(token)}; Path=/; Max-Age=${Math.floor(
    LIFETIME_MS / 1000
  )}; HttpOnly; Secure; SameSite=Lax`;

export const clearHeader = () =>
  `${COOKIE}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax`;

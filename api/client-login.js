/**
 * Exchange an access code for a session cookie.
 *
 * The code is checked here and never reaches the browser; what goes back is
 * a signed cookie and the contents of that client's folder. The gate in
 * proxy.js trusts the cookie, so this endpoint is the only door.
 *
 * Environment variables (Vercel -> Settings -> Environment Variables):
 *   CLIENT_ACCESS_SECRET  random string, signs the session cookie
 *   CLIENT_CODES          {"rheofit":"the-code-you-gave-them"}
 */

import crypto from 'node:crypto';
import { CLIENTS, codeFor, slugFor } from './_clients.js';
import { issue, cookieHeader } from './_session.js';

/* Same length-independent comparison as the cookie signature, for the same
   reason: a fast "no" and a slow "no" are different answers. */
const sameCode = (given, want) => {
  const a = Buffer.from(String(given), 'utf8');
  const b = Buffer.from(String(want), 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
};

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (!process.env.CLIENT_ACCESS_SECRET) {
    /* Fail closed and say so in the log, not to the caller. With no secret
       the cookie could not be signed, and an unsigned cookie is no cookie. */
    console.error('CLIENT_ACCESS_SECRET is not set - client area disabled');
    return res.status(503).json({ error: 'Client area is not configured' });
  }

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
  const slug = slugFor(body.client);
  const code = String(body.code || '').trim();

  const client = CLIENTS[slug];
  const expected = codeFor(slug);

  /* One message for every kind of failure: wrong code, no such client, client
     with no code set. Distinct errors would let anyone map out which clients
     exist, and the names of the people you work for are not public. */
  const refuse = () => res.status(401).json({ error: 'That code was not recognised.' });

  if (!client || !expected || !code) return refuse();
  if (!sameCode(code, expected)) return refuse();

  res.setHeader('Set-Cookie', cookieHeader(issue(slug)));
  res.setHeader('Cache-Control', 'no-store');
  return res.status(200).json({
    client: slug,
    label: client.label,
    kind: client.kind || 'docs',
    watermark: client.watermark !== false,
    files: client.files,
    site: client.site || null,
    door: client.door || null,
  });
}

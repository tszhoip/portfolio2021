/**
 * What is in the folder, for a caller who already has a valid cookie.
 *
 * Needed because the cookie is HttpOnly - the page cannot read it to find out
 * whether it is still signed in, so it asks the server. A client returning
 * the next day lands straight on the deck instead of the code form.
 *
 * The listing is only ever sent to a caller the cookie vouches for. Titles of
 * unpublished work are not a secret worth leaking for the sake of a nicer
 * loading state.
 */

import { CLIENTS, slugFor } from './_clients.js';
import { COOKIE, readToken, readCookie } from './_session.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const holder = readToken(readCookie(req.headers.cookie, COOKIE));
  const asked = slugFor(req.query.client);

  res.setHeader('Cache-Control', 'no-store');

  if (!holder || !asked || holder !== asked) {
    return res.status(401).json({ error: 'Not signed in' });
  }

  const client = CLIENTS[holder];
  if (!client) return res.status(401).json({ error: 'Not signed in' });

  return res.status(200).json({
    client: holder,
    label: client.label,
    kind: client.kind || 'docs',
    watermark: client.watermark !== false,
    files: client.files,
    site: client.site || null,
    door: client.door || null,
  });
}

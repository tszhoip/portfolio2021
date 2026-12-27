/**
 * The gate on /client.
 *
 * This is the whole reason the client area is safe to put on a public domain.
 * Everything in public/ is a static file, and a static file on Vercel is
 * served straight off the CDN - no React, no router, nothing of ours runs.
 * A password screen built in the app would be a screen drawn OVER a file that
 * anyone could already fetch by typing its URL. Routing Middleware is the one
 * thing on the platform that runs BEFORE the static layer, so it is the only
 * place a request for a deck page can actually be refused.
 *
 * Wired up in vercel.json:
 *   "proxy": { "entrypoint": "proxy.js", "matcher": ["/client/:path*"] }
 *
 * The matcher matters. Without one this runs on every request to the site,
 * including every portfolio image, which costs money and adds latency to
 * pages that need no guarding at all.
 *
 * NOTE: this runs on a DEPLOYMENT ONLY. Not under `npm start`, which is the
 * CRA dev server serving public/ straight off disk with no idea Vercel
 * exists - and not under `vercel dev` either, which was measured on
 * 2026-12-19 with CLI 50.44.0: it runs the api/ functions correctly but
 * never loads this file, and a slide fetched with no cookie came back 200.
 * An earlier version of this note sent people to `vercel dev` to test the
 * gate; it does not work, and a gate you believe is on when it is off is
 * worse than no gate.
 *
 * So locally the deck is wide open by every route, and the only honest way
 * to see the gate work is a preview deployment or production. Both do.
 */

import { next, rewrite } from '@vercel/functions';
import { doorFor } from './api/_clients.js';
import { COOKIE, readCookie, readToken } from './api/_session.js';

const deny = (status, message) =>
  new Response(message, {
    status,
    headers: {
      'content-type': 'text/plain; charset=utf-8',
      /* Never let a refusal - or anything behind it - sit in a shared cache. */
      'cache-control': 'no-store, max-age=0',
      /* Belt and braces: a crawler that somehow reaches a page is told not to
         keep it. The 401 already stops it, but a deck that leaks into a search
         index is not a mistake you get to take back. */
      'x-robots-tag': 'noindex, nofollow',
    },
  });

export default function proxy(request) {
  const { pathname } = new URL(request.url);

  /* /client and /client/<slug> are app routes - the page that ASKS for the
     code. They have to stay reachable or nobody could ever get in. Everything
     deeper is a client's own work and is guarded, whatever it is called.
     This used to guard only addresses with a dot in the last part, and that
     let two things past: a folder (/client/x/site/ serves its index.html) and
     an encoded dot (index%2Ehtml). So the path is decoded first, and depth
     decides, not spelling. */
  let parts;
  try {
    parts = decodeURIComponent(pathname).split(/[\\/]+/).filter(Boolean);
  } catch (error) {
    return deny(400, 'Bad request');
  }

  /* A deck with its own short address. Signed in, the deck is shown there and
     the address stays put; not signed in, the app's code page answers instead.
     One address with two answers must never be cached. */
  const fresh = { 'cache-control': 'no-store, max-age=0' };
  const door = doorFor(parts);
  if (door && door.to) {
    return new Response(null, {
      status: 302,
      headers: { ...fresh, location: new URL(door.to, request.url).href },
    });
  }
  if (door) {
    const guest = readToken(readCookie(request.headers.get('cookie'), COOKIE));
    return guest === door.slug
      ? rewrite(new URL(door.show, request.url), {
          headers: { ...fresh, 'x-robots-tag': 'noindex, nofollow' },
        })
      : next({ headers: fresh });
  }

  const wanted = parts[1];
  if (parts.length <= 2 && !(wanted || '').includes('.')) return next();

  const holder = readToken(readCookie(request.headers.get('cookie'), COOKIE));

  /* Two separate checks. The first is "are you signed in at all", the second
     is "are you signed in as THIS client". Without the second, one client's
     code would open every other client's folder just by editing the URL -
     which is the kind of thing nobody notices until it is the thing that
     went wrong. */
  if (!holder || holder !== wanted) {
    return deny(401, 'This page is private. Open it from your access link.');
  }

  return next();
}

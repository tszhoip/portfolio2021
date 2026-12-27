/**
 * The client area, served locally.
 *
 * `npm start` runs the React app and nothing else: the functions in api/ are
 * Vercel's, and they only exist on a deployment. So /api/client-files has
 * nothing behind it, the deck page never learns what is in the folder, and
 * it falls back to the code form - which then refuses every code, because
 * the endpoint that would check one is also missing. That is the whole of
 * the "my code only works live" puzzle, and it meant previewing a deck cost
 * a deploy.
 *
 * Create React App loads this file in `react-scripts start` and hands it the
 * dev server's Express app. So the two endpoints the page needs can be
 * answered here, from the same CLIENTS table the real functions read, and a
 * deck can be looked at locally like any other page.
 *
 * Three things make this safe to leave in the tree:
 *
 * 1. It cannot reach production. CRA uses this file only in `start`;
 *    `npm run build` never reads it and nothing here is bundled. There is no
 *    flag to forget and no branch that could go the wrong way in a build.
 *
 * 2. Nothing about a client reaches the browser bundle. CLIENTS is imported
 *    here, in Node, at request time. Slugs, labels and slide titles stay
 *    server-side exactly as they are in production - which starts to matter
 *    the day the repository goes private and those titles stop being public.
 *
 * 3. It answers the loopback interface only. Without that, `npm start
 *    --host` on shared wifi puts every client's unreleased work on the
 *    network. The files under public/client/ are already served openly by
 *    the dev server - that is CRA, not us - but there is no reason to hand
 *    out the index to them as well.
 *
 * What it does NOT do is check a code. There is no CLIENT_CODES locally and
 * there should not be: the real secret belongs in Vercel's environment and
 * nowhere else, least of all on a laptop or in this repository. Locally the
 * deck simply opens. The gate that matters is proxy.js at the edge, which
 * runs on deployments and refuses the files themselves.
 */

const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const CLIENTS_FILE = path.join(__dirname, '..', 'api', '_clients.js');

/* api/_clients.js is an ES module and this file is CommonJS, so it arrives
   through a dynamic import. The import cache is keyed by URL, so the file's
   modification time rides along as a query string: edit the client list and
   the next request picks it up, with no dev server restart. Without that the
   first import of the morning would be the one you were stuck with. */
const readClients = async () => {
  const stamp = fs.statSync(CLIENTS_FILE).mtimeMs;
  const url = `${pathToFileURL(CLIENTS_FILE).href}?v=${stamp}`;
  const loaded = await import(url);
  return loaded;
};

/* Loopback only. Node reports IPv4 arrivals on a dual-stack socket in the
   ::ffff: form, so all three spellings of "this machine" are listed. */
const LOOPBACK = new Set(['127.0.0.1', '::1', '::ffff:127.0.0.1']);
const isLocal = (req) => LOOPBACK.has(req.socket && req.socket.remoteAddress);

/* The shape both real endpoints return on success, built from one place so
   the stub cannot drift from api/client-files.js and api/client-login.js. */
const folderFor = (client, slug) => ({
  client: slug,
  label: client.label,
  kind: client.kind || 'docs',
  watermark: client.watermark !== false,
  files: client.files,
  site: client.site || null,
  door: client.door || null,
});

const send = (res, status, body) => {
  res.status(status);
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
};

/* The dev server is Express but body parsing is not guaranteed to be
   mounted, and adding middleware for one route would change how every other
   request is handled. Reading the stream directly costs less. */
const readBody = (req) =>
  new Promise((resolve) => {
    let text = '';
    req.on('data', (chunk) => {
      text += chunk;
      if (text.length > 1e4) text = text.slice(0, 1e4);
    });
    req.on('end', () => {
      try {
        resolve(JSON.parse(text || '{}'));
      } catch (error) {
        resolve({});
      }
    });
    req.on('error', () => resolve({}));
  });

const answer = async (req, res, slug) => {
  if (!isLocal(req)) return send(res, 403, { error: 'Local requests only' });

  const asked = String(slug || '').trim().toLowerCase();
  if (!asked) return send(res, 400, { error: 'No client named' });

  let list;
  try {
    list = await readClients();
  } catch (error) {
    /* A syntax error in the client list is the likeliest cause, and it is
       worth saying so plainly rather than letting the page show the code
       form as though the code were wrong. */
    console.error('[client area] could not read api/_clients.js:', error.message);
    return send(res, 500, { error: 'Could not read the client list' });
  }

  const found = list.slugFor(asked);
  if (!found) {
    const known = Object.keys(list.CLIENTS).join(', ') || 'none';
    console.warn(`[client area] no client "${asked}". Defined: ${known}`);
    return send(res, 404, { error: 'No such client' });
  }

  return send(res, 200, folderFor(list.CLIENTS[found], found));
};

module.exports = function devClientArea(app) {
  /* Announced once at startup, because a deck opening without a code looks
     like a hole in the gate until you know why. */
  console.log(
    '[client area] local preview on: /client/<slug> opens without a code. ' +
      'Dev server only - never built, never deployed, loopback only.'
  );

  /* The short deck addresses, answered as proxy.js does live, minus the code. */
  app.use(async (req, res, next) => {
    try {
      const parts = decodeURIComponent(req.path).split(/[\\/]+/).filter(Boolean);
      const door = parts[0] === 'client' && (await readClients()).doorFor(parts);
      if (!door) return next();
      res.setHeader('Cache-Control', 'no-store');
      if (door.to) return res.redirect(302, door.to);
      return res.sendFile(path.join(__dirname, '..', 'public', door.show));
    } catch (error) {
      return next();
    }
  });

  app.get('/api/client-files', (req, res) => answer(req, res, req.query.client));

  /* Only reached if someone opens the gate directly and submits. The page
     normally never shows it, since client-files answers first. Any code is
     accepted: there is nothing local to check one against, and pretending
     otherwise would just reproduce the bug this file exists to remove. */
  app.post('/api/client-login', async (req, res) => {
    const body = await readBody(req);
    return answer(req, res, body.client);
  });
};

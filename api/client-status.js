/**
 * Is the client area configured? A setup aid, not a feature.
 *
 * The login endpoint answers every failure identically on purpose, so that
 * nobody can use it to work out which clients exist. That is right for
 * strangers and useless for whoever is setting the thing up, who cannot tell
 * "the secret never arrived" from "the code is wrong" from "I put the
 * variable on the Preview environment".
 *
 * This reports the shape of the configuration and none of its contents: no
 * codes, no client names, no secret. Knowing that the area is configured
 * gets an attacker nothing - the gate still wants a code.
 */

import { CLIENTS, parseCodes } from './_clients.js';

export default async function handler(req, res) {
  const codes = parseCodes(process.env.CLIENT_CODES);

  const reading =
    process.env.CLIENT_CODES === undefined
      ? 'CLIENT_CODES is not set on this environment'
      : codes === null
      ? 'CLIENT_CODES is set but could not be read - check for stray quotes'
      : Object.keys(codes).length === 0
      ? 'CLIENT_CODES is set but empty'
      : 'ok';

  /* Which clients have a folder AND a code - by count, never by name. */
  const ready = codes
    ? Object.keys(CLIENTS).filter((slug) => Boolean(codes[slug])).length
    : 0;

  res.setHeader('Cache-Control', 'no-store');
  return res.status(200).json({
    secret: Boolean(process.env.CLIENT_ACCESS_SECRET),
    codes: reading,
    foldersDefined: Object.keys(CLIENTS).length,
    foldersUnlockable: ready,
    ready: Boolean(process.env.CLIENT_ACCESS_SECRET) && ready > 0,
  });
}

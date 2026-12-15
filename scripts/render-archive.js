#!/usr/bin/env node
/**
 * Renders public/images/archive/ into src/data/archive.js.
 *
 * The archive is the one folder on this site that is meant to grow by drag
 * and drop: no entry to write, no slug to invent, no code to touch. Drop
 * 11.jpg in and it is on the site.
 *
 * It used to grow by probing. The page asked the server for 1.jpg, 2.jpg
 * and so on until a whole batch came back missing, which works, but it
 * spends a round trip per guess, fires 404s into the console and the
 * network log of every visitor, and knows nothing about an image until it
 * has downloaded it - so the strip could not reserve the right width and
 * the row jumped as each one landed.
 *
 * Reading the folder once, here, costs nothing at runtime and gives us the
 * pixel dimensions, which is what lets a mixed-size row hold still while it
 * loads. This runs from prestart and prebuild, so `npm start`, `npm run
 * build` and every deploy pick up whatever is in the folder at that moment.
 *
 * The file it writes is committed on purpose. It is the list the site
 * actually ships, so it should be reviewable in a diff rather than
 * conjured during a build nobody watches.
 */

const fs = require('fs');
const path = require('path');

const FOLDER = path.join(__dirname, '..', 'public', 'images', 'archive');
const OUT = path.join(__dirname, '..', 'src', 'data', 'archive.js');
const SHEET = path.join(FOLDER, 'archive.csv');
const EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp']);

/* What each picture is called, kept in a spreadsheet beside the pictures.
 *
 * A CSV because it opens in Numbers, Excel and Sheets by double-clicking and
 * saves back as itself - no export step, nothing to convert, and no need to
 * come anywhere near the code to retitle a piece of work. The folder holds
 * the images, the sheet holds the words, and both are read at build time.
 *
 * Columns: file, title, subtitle. A file with no row still appears, with no
 * caption under it; a row for a file that is not there is ignored. Neither
 * is an error, so the sheet and the folder can be edited in either order. */
const parseCsv = (text) => {
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;

  for (let i = 0; i < text.length; i += 1) {
    const c = text[i];
    if (quoted) {
      /* "" inside a quoted field is one literal quote. */
      if (c === '"' && text[i + 1] === '"') { field += '"'; i += 1; }
      else if (c === '"') quoted = false;
      else field += c;
      continue;
    }
    if (c === '"') { quoted = true; continue; }
    if (c === ',') { row.push(field); field = ''; continue; }
    if (c === '\r') continue;
    if (c === '\n') { row.push(field); rows.push(row); row = []; field = ''; continue; }
    field += c;
  }
  row.push(field);
  rows.push(row);

  return rows.filter((r) => r.some((cell) => cell.trim() !== ''));
};

const readSheet = () => {
  let text = '';
  try { text = fs.readFileSync(SHEET, 'utf8'); } catch (e) { return {}; }

  const rows = parseCsv(text);
  if (!rows.length) return {};

  /* Find the columns by their headings rather than their order, so the
     sheet survives someone dragging a column about. */
  const head = rows[0].map((h) => h.trim().toLowerCase());
  const col = {
    file: head.indexOf('file'),
    title: head.indexOf('title'),
    subtitle: head.indexOf('subtitle'),
  };
  if (col.file === -1) return {};

  const by = {};
  rows.slice(1).forEach((r) => {
    const file = (r[col.file] || '').trim();
    if (!file) return;
    by[file] = {
      title: col.title === -1 ? '' : (r[col.title] || '').trim(),
      subtitle: col.subtitle === -1 ? '' : (r[col.subtitle] || '').trim(),
    };
  });
  return by;
};

/* Single quotes and backslashes have to survive being written into a quoted
   JS string in the generated file. */
const js = (s) => s.replace(/\\/g, '\\\\').replace(/'/g, "\\'");

/* Dimensions straight out of the file header. Three formats, no dependency:
   a build script that needs an install to run is a build script that breaks
   on a clean checkout. */
const sizeOf = (buf) => {
  // PNG: IHDR is always the first chunk, width and height at a fixed offset.
  if (buf.length > 24 && buf.readUInt32BE(0) === 0x89504e47) {
    return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
  }

  // WebP: RIFF container, then one of three chunk layouts.
  if (buf.length > 30 && buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') {
    const chunk = buf.toString('ascii', 12, 16);
    if (chunk === 'VP8 ') {
      return { width: buf.readUInt16LE(26) & 0x3fff, height: buf.readUInt16LE(28) & 0x3fff };
    }
    if (chunk === 'VP8L') {
      const bits = buf.readUInt32LE(21);
      return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 };
    }
    if (chunk === 'VP8X') {
      return {
        width: (buf[24] | (buf[25] << 8) | (buf[26] << 16)) + 1,
        height: (buf[27] | (buf[28] << 8) | (buf[29] << 16)) + 1,
      };
    }
  }

  // JPEG: walk the markers to the start-of-frame, which is where the size is.
  if (buf.length > 4 && buf[0] === 0xff && buf[1] === 0xd8) {
    let i = 2;
    while (i < buf.length - 9) {
      if (buf[i] !== 0xff) { i += 1; continue; }
      const marker = buf[i + 1];
      // SOF0-SOF15 carry the dimensions; C4, C8 and CC are other things.
      if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
        return { height: buf.readUInt16BE(i + 5), width: buf.readUInt16BE(i + 7) };
      }
      i += 2 + buf.readUInt16BE(i + 2);
    }
  }

  return null;
};

const run = () => {
  const sheet = readSheet();
  let names = [];
  try {
    names = fs.readdirSync(FOLDER);
  } catch (e) {
    // No folder is not an error - the archive is simply empty.
  }

  const numbered = names
    .filter((n) => EXTENSIONS.has(path.extname(n).toLowerCase()))
    .map((n) => ({ name: n, index: parseInt(path.basename(n, path.extname(n)), 10) }))
    /* Named for their order. Anything else in the folder - a readme, a
       stray export - is left out rather than guessed at. */
    .filter((f) => Number.isInteger(f.index))
    .sort((a, b) => a.index - b.index);

  const images = [];
  const skipped = [];

  numbered.forEach((f) => {
    const full = path.join(FOLDER, f.name);
    const size = sizeOf(fs.readFileSync(full));
    if (!size || !size.width || !size.height) {
      skipped.push(f.name);
      return;
    }
    const said = sheet[f.name] || { title: '', subtitle: '' };
    images.push({
      src: `/images/archive/${f.name}`,
      width: size.width,
      height: size.height,
      title: said.title,
      subtitle: said.subtitle,
    });
  });

  const untitled = images.filter((i) => !i.title).length;

  const body = images
    .map((i) => `  { src: '${i.src}', width: ${i.width}, height: ${i.height}, `
      + `title: '${js(i.title)}', subtitle: '${js(i.subtitle)}' },`)
    .join('\n');

  const file = `/* GENERATED by scripts/render-archive.js - do not edit by hand.
 *
 * Every image in public/images/archive/, in numeric order, with the pixel
 * size read off each file and the words from archive.csv beside them. Add
 * or remove images there, or retitle one in the sheet, and run the dev
 * server or a build; this file is rewritten.
 *
 * ${images.length} image${images.length === 1 ? '' : 's'}.
 */
const archive = [
${body}
];

export default archive;
`;

  fs.mkdirSync(path.dirname(OUT), { recursive: true });

  /* Only touch the file when it actually changes, so a dev server watching
     src/ does not reload every time the script runs. */
  let current = '';
  try { current = fs.readFileSync(OUT, 'utf8'); } catch (e) { /* first run */ }
  if (current !== file) fs.writeFileSync(OUT, file);

  console.log(`archive: ${images.length} image${images.length === 1 ? '' : 's'}`
    + `${untitled ? `, ${untitled} with no title` : ''}${current === file ? ' (unchanged)' : ''}`);
  if (skipped.length) console.warn(`archive: could not read ${skipped.join(', ')} - left out`);
};

run();

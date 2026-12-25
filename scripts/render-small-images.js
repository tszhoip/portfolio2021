#!/usr/bin/env node
/**
 * Lighter copies of the site's pictures, so a phone does not download a
 * picture drawn for a desktop.
 *
 * Runs from prestart and prebuild. For every jpg in public/images it makes
 * copies 800 and 1200 wide in public/images/small, and lists them in
 * src/data/smallImages.js, which utils/picture.js reads. The originals are
 * never touched.
 *
 * A copy is named after the CONTENT of its original. Replace a picture and the
 * old copies stop matching, so nobody is ever shown last month's version: a
 * Mac makes new ones, and a machine that cannot (Vercel) leaves that picture
 * out of the list and the site serves the original.
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execFileSync } = require('child_process');

const IMAGES = path.join(__dirname, '..', 'public', 'images');
const SMALL = path.join(IMAGES, 'small');
const OUT = path.join(__dirname, '..', 'src', 'data', 'smallImages.js');
const WIDTHS = [800, 1200];
const WIDEST = 1600;
const HEAVY = 300 * 1024;
const QUALITY = '80';
/* A copy that saves less than this is not worth having. */
const WORTH_IT = 0.85;

const canMake = process.platform === 'darwin' && fs.existsSync('/usr/bin/sips');

const jpgs = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return full === SMALL ? [] : jpgs(full);
    /* thumb.jpg is the old logo tile, which no page shows. */
    return /\.jpe?g$/i.test(entry.name) && entry.name !== 'thumb.jpg' ? [full] : [];
  });

/* Width and height out of the file itself. Two of the portraits are really
   pngs with a jpg's name, so both are read. */
const sizeOf = (bytes) => {
  if (bytes.readUInt32BE(0) === 0x89504e47) return [bytes.readUInt32BE(16), bytes.readUInt32BE(20)];
  let i = 2;
  while (i < bytes.length) {
    if (bytes[i] !== 0xff) return null;
    const marker = bytes[i + 1];
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
      return [bytes.readUInt16BE(i + 7), bytes.readUInt16BE(i + 5)];
    }
    i += 2 + bytes.readUInt16BE(i + 2);
  }
  return null;
};

if (!fs.existsSync(SMALL)) fs.mkdirSync(SMALL);

/* Copies found not worth having, remembered so they are not made again. */
const SKIPPED = path.join(SMALL, 'skipped.json');
const skipped = new Set(fs.existsSync(SKIPPED) ? JSON.parse(fs.readFileSync(SKIPPED, 'utf8')) : []);

const wanted = new Set(['skipped.json']);
const stillSkipped = new Set();
const list = {};

jpgs(IMAGES).sort().forEach((file) => {
  const bytes = fs.readFileSync(file);
  const size = sizeOf(bytes);
  if (!size) return;
  const [width, height] = size;
  const hash = crypto.createHash('sha1').update(bytes).digest('hex').slice(0, 10);
  const widths = WIDTHS.filter((w) => w < width);
  if (width > WIDEST || bytes.length > HEAVY) widths.push(Math.min(width, WIDEST));

  const have = widths.filter((w) => {
    const name = `${hash}-${w}.jpg`;
    const copy = path.join(SMALL, name);
    if (skipped.has(name)) { stillSkipped.add(name); return false; }
    if (!fs.existsSync(copy)) {
      if (!canMake) return false;
      execFileSync('/usr/bin/sips', ['--resampleWidth', String(w), '-s', 'format', 'jpeg',
        '-s', 'formatOptions', QUALITY, file, '--out', copy], { stdio: 'ignore' });
      if (fs.statSync(copy).size > bytes.length * WORTH_IT) {
        fs.unlinkSync(copy);
        stillSkipped.add(name);
        return false;
      }
    }
    wanted.add(name);
    return true;
  });
  if (have.length) {
    list[`/images/${path.relative(IMAGES, file).split(path.sep).join('/')}`] = [width, height, hash, have];
  }
});

/* Copies whose original has gone or changed. Only ever files made here. */
if (canMake) {
  fs.readdirSync(SMALL).filter((name) => /^[0-9a-f]{10}-\d+\.jpg$/.test(name) && !wanted.has(name))
    .forEach((name) => fs.unlinkSync(path.join(SMALL, name)));
  fs.writeFileSync(SKIPPED, `${JSON.stringify([...stillSkipped].sort())}\n`);
}

const body = Object.entries(list).map(([src, entry]) => `  ${JSON.stringify(src)}: ${JSON.stringify(entry)},`).join('\n');
const text = `/* Written by scripts/render-small-images.js. Do not edit by hand.\n   original: [width, height, name of its copies, widths there are copies at] */\nconst smallImages = {\n${body}\n};\n\nexport default smallImages;\n`;
if (!fs.existsSync(OUT) || fs.readFileSync(OUT, 'utf8') !== text) fs.writeFileSync(OUT, text);
console.log(`small images: ${Object.keys(list).length} pictures have lighter copies`);

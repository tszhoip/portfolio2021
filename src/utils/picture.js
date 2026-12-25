import smallImages from '../data/smallImages';

/**
 * The attributes for an <img>, with the lighter copies of the picture where
 * there are any, so each screen downloads the size it can show.
 *
 * `sizes` is how wide the picture is drawn, in the browser's own terms. A
 * picture with no copies comes back as its plain src, so a new file works
 * before anything has been made for it.
 */
const copyOf = (hash, width) => `/images/small/${hash}-${width}.jpg`;

export const picture = (src, sizes = '100vw') => {
  const entry = smallImages[src];
  if (!entry) return { src };
  const [width, , hash, widths] = entry;
  const top = widths[widths.length - 1];
  const all = widths.map((w) => [copyOf(hash, w), w]);
  /* The original tops the list, unless it was too heavy to send at all. */
  if (top < Math.min(width, 1600)) all.push([src, width]);
  return {
    sizes,
    srcSet: all.map(([url, w]) => `${url} ${w}w`).join(', '),
    src: all[all.length - 1][0],
  };
};

/* One light copy, for a film's first picture. */
export const lightPicture = (src) => {
  const entry = smallImages[src];
  return entry ? copyOf(entry[2], entry[3][0]) : src;
};

/* How wide a card's picture is really drawn. A card crops to 4 by 5, so a
   wide picture is drawn wider than the card it is in. */
export const cardSizes = (src) => {
  const entry = smallImages[src];
  const over = entry ? Math.max(1, entry[0] / entry[1] / 0.8) : 1;
  return `(min-width: 775px) ${Math.round(34 * over)}vw, 100vw`;
};

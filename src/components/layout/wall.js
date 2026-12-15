import { base } from '../../theme';

/**
 * The thumbnail wall, shared by Home and Work.
 *
 * These two pages show the same nine cards in the same grid, and they had
 * drifted: Home had gap-aware widths, left alignment and a gutter; Work had
 * none of them and still centred its rows. Keeping the arithmetic in one
 * place is the point - a card width that does not know the gap it sits next
 * to is a card that wraps one per row the moment a gutter is added.
 */

/* A row of n cards carries n-1 gutters, so a card is what is left of the row
   once those are taken out. Written off the same token the gap is set from,
   so the two cannot drift apart and leave a card wrapping. */
export const GUTTER = base.layout.gap.snug;

export const card = (n) => `calc((100% - ${n - 1} * ${GUTTER}) / ${n})`;

/* Two up, and three from L, where there is width for a third without the
   cards dropping below the size their titles need. The array is indexed by
   breakpoint, so position 3 is L. */
export const CARD_WIDTH = [card(2), card(2), card(2), card(3)];

/* A wide project holds the whole row until there is room to set two of them. */
export const CARD_WIDTH_WIDE = ['100%', '100%', card(2), card(3)];

/* ---- the sized wall (Home) ----
 *
 * Two axes, kept apart on purpose: how wide a card is, and what shape it is.
 * Three values each gives nine combinations from six tokens, which is more
 * variety than a single size scale and fewer decisions than per-card CSS.
 *
 * Width is a span of twelve columns. Shape is an aspect ratio. Height is
 * neither - it falls out of the two, which is why a 5-column landscape card
 * and a 2-column portrait card can sit in the same row without either being
 * measured.
 */
export const COLUMNS = 12;

/* Where each card sits, read off the layout rather than inferred.
 *
 * Six placements, then it repeats - two rows of three, the second row a
 * mirror of the first. Explicit column starts, because the empty columns are
 * INSIDE the rows, not at the end of them: column 4 is left open on the odd
 * rows and column 9 on the even ones. Auto-flow cannot do that. It packs
 * left and pushes every gap to the right-hand edge, which is a different
 * layout that happens to use the same widths.
 *
 * Position decides the shape, not the project. A wall where each project
 * carries its own size drifts every time one is added; a wall with a repeat
 * absorbs a tenth project without anyone re-deciding the other nine.
 *
 * A project may still name a `ratio` of its own and win. That is the exception
 * the rule above is worth having: the span stays with the position, so a card
 * can only ever change its height, never its width or where its row starts -
 * the wall cannot be pulled out of true by one entry. Use it when the picture
 * demands it, not to decorate; every project that stays silent follows the
 * table, which is still where the wall is read. */
export const PLACEMENT = [
  { start: 1,  span: 3, ratio: 'portrait'  },
  { start: 5,  span: 4, ratio: 'portrait'  },
  { start: 9,  span: 4, ratio: 'portrait'  },
  { start: 1,  span: 4, ratio: 'portrait'  },
  { start: 5,  span: 4, ratio: 'portrait'  },
  { start: 10, span: 3, ratio: 'landscape' },
];

export const placementFor = (index) => PLACEMENT[index % PLACEMENT.length];

export const RATIO = { portrait: '4 / 5', square: '1 / 1', landscape: '5 / 4' };

/* The grid is held back to L rather than M. At 900px a twelve-column grid
   puts a 2-span card at about 131px - narrower than its own label - so
   between 600 and 1400 the wall stays two up, which is what a tablet wants
   anyway. */
export const GRID_FROM = (props) => props.theme.breakpoints.L;

/* The space between one row of cards and the next. Eight times the gutter, so
   a row reads as a row: cards beside each other are 16px apart, cards above
   and below are far enough that no one has to decide which band they are in. */
export const ROW_GAP = '128px';

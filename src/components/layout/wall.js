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
 * Eight placements, one per card, written a row at a time so the file reads
 * the way the page does. Explicit column starts, because the empty columns
 * are INSIDE the rows, not at the end of them. Auto-flow cannot do that: it
 * packs left and pushes every gap to the right-hand edge, which is a
 * different layout that happens to use the same widths.
 *
 * Eight because the wall shows eight: there are nine projects and Nike is
 * `hidden` in data/projects.js. The count is the one thing here that is not
 * free - a row has to be composed for the number of cards standing in it,
 * so taking a card off the wall is not only a deletion, it is a decision
 * about the row it leaves. Un-hide Nike and this table needs its ninth line
 * back: row 3 returns to { 1, 3, landscape }, { 5, 4, portrait },
 * { 9, 4, portrait }, which is what it held when it ran three across.
 *
 * Position decides shape and width, never the project. A wall where each
 * project carries its own size drifts every time one is added, and the
 * layout stops being readable in one place. This stayed true through the
 * third row wanting a shape of its own: the row is written here rather than
 * pushed down into the entries it happens to hold today, so reordering
 * projects reorders pictures and leaves the wall standing.
 *
 * It still repeats. A ninth visible project wraps to the first placement,
 * which is a reasonable guess and a visible one - the moment the wall wants
 * a fourth row of its own, it gets three more lines here. */
export const PLACEMENT = [
  /* row 1 - column 4 open */
  { start: 1,  span: 3, ratio: 'portrait'  },
  { start: 5,  span: 4, ratio: 'portrait'  },
  { start: 9,  span: 4, ratio: 'portrait'  },
  /* row 2 - column 9 open */
  { start: 1,  span: 4, ratio: 'portrait'  },
  { start: 5,  span: 4, ratio: 'portrait'  },
  { start: 10, span: 3, ratio: 'landscape' },
  /* row 3 - columns 5 to 8 open. Two cards, not three, and composed for two
     rather than left as three with one missing.

     Both stand up, and they hold the two outer edges with the gap between
     them - so the row reads as a pair with air in the middle, which is a
     shape, rather than as a row that ran out, which is a hole. The gap is
     the widest on the wall at four columns, and it can be because it is the
     last row: there is nothing below it for the eye to fall into.

     It keeps row 1 and row 2's rule, that the empty columns are INSIDE the
     row. Two cards left-packed would put all four empty columns against the
     right-hand edge, which is the one arrangement this wall is built to
     avoid, and the first thing you would see is where the third card used
     to be. */
  { start: 1,  span: 4, ratio: 'portrait'  },
  { start: 9,  span: 4, ratio: 'portrait'  },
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

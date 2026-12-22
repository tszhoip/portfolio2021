import { base } from '../../theme';

/**
 * The thumbnail wall, shared by Home and Work.
 *
 * These two pages show the same cards in the same grid, and they had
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

/* The gutter of the SIZED wall (Home), which is its own number and not the
   one above.

   Four, where the rest of the site is on sixteen. It was a literal here for
   a pass, on the argument that the scale had no step that small; the scale
   has one now - gap.tight came down from 8 to 4 so a thumbnail's label could
   sit closer to its picture - and this reads it rather than restating it.
   The two wanted the same number for the same reason, which is the sign it
   belongs in the token.

   Sixteen is the distance between a card and its neighbour, which is what
   Work's flowing list needs and what the menu puts between three words. This
   is the width of a division in a field of twelve, and the field's only job
   is to let a card start in a particular place. The narrower that division,
   the more of the row is picture, and the more an open column reads as air
   that was left rather than as space that was missed.

   Four is about as far as it goes. It is still wide enough that two cards
   meeting in a row read as two cards; below it they start to read as one
   picture with a seam, and the wall would need a different idea than a
   gutter to keep them apart.

   It does not change where anything is placed. Every start and span in the
   tables below is unchanged; the columns simply sit closer, so each one is
   wider and the cards grow to match - at 1440, the narrow card has gone 340,
   346, 349 as this went 16, 8, 4.

   Nor does it pull the wall off the menu and the footer, which are still on
   sixteen. A twelve-column field hands the saved gutter straight back to its
   columns: twelve less between them is eleven more inside each, so a column
   boundary moves by one pixel and the error can only accumulate eleven
   times. Under 11px at the far edge, at any width - the one number worth
   knowing before anyone tries to line a card up with a link. */
export const WALL_GUTTER = base.layout.gap.tight;

/* Two up, and three from L. Work still reads these: it is a flowing list
   rather than a composed wall, and it has no placement table. */
export const CARD_WIDTH = [card(2), card(2), card(2), card(3)];

/* A wide project holds the whole row until there is room to set two of them. */
export const CARD_WIDTH_WIDE = ['100%', '100%', card(2), card(3)];

/* ---- the sized wall (Home) ----
 *
 * TWO FIELDS
 *
 * Four columns on a phone, twelve above it, and nothing in between. The
 * middle board on the layout is not a third field: measured off it, its
 * cards start at the same three places as the wide board - columns 1, 5 and
 * 9 - and its narrow card is three quarters of its wide one, which is 3 and
 * 4 of twelve. An eight-column reading was tried here first and puts that
 * ratio at 2 and 3, which is 0.65 against the 0.74 the board draws. The
 * middle board is the wide board at a narrower window, and the wall holds
 * one composition across both rather than inventing a second.
 *
 *            columns   three across   narrowest card   at the band's floor
 *     phone      4          no          2 of 4            163px
 *     775       12         yes          3 of 12           174px
 *
 * WHERE THE BAND CHANGES, AND WHY NOT AT A TOKEN
 *
 * The menu and the footer open their 775 drawing at breakpoints.S (600),
 * one token below the width it was drawn at. That rounding is free for them:
 * they hold text, and 10px type fits a narrow column as well as a wide one.
 *
 * It is not free here, and this is the one number in the file that was
 * measured rather than chosen. Twelve columns at 600 puts the narrow card at
 * 130px - under its own label, which then wraps, grows the card and breaks
 * the row it was placed in. The field earns its third card at about 760. So
 * the wall changes at the width it was actually drawn at, and nothing on it
 * is ever narrower than 174px.
 *
 * The cost is that between 600 and 774 the menu is on six columns while the
 * wall is on four, which costs nothing to look at: both still start at the
 * same 16px, and a count of six was never going to line up with a count of
 * four anyway.
 *
 * Exported, because the SHAPE of a card changes at this width too and that
 * rule lives in component/Block.js. A card whose column changes at one width
 * and whose ratio changes at another is a card that is briefly neither. */
export const FROM_775 = '775px';

export const RATIO = { portrait: '4 / 5', square: '1 / 1', landscape: '5 / 4' };

/* HOW A CARD IS PLACED
 *
 * start   which column the card begins in
 * span    how many columns it covers
 * ratio   its shape, which with the span decides its height
 *
 * Position decides all three, never the project. A wall where each project
 * carries its own size drifts every time one is added, and the layout stops
 * being readable in one place.
 *
 * There is no fourth thing. Every card sits on the top line of its row - the
 * wall is one rule, and a card that is shorter than its neighbours is shorter
 * at the bottom. An earlier pass let a placement ask to be centred in its
 * row, and it was one card doing something no other card did; the air it made
 * read as a card that had slipped rather than as a decision. Held in by
 * align-items on the grid itself (see pages/Home.js) rather than written per
 * card, so it cannot be set for one and forgotten for the rest. */

/* THE WIDE FIELD - twelve columns, three across, the empty column inside the
 * row.
 *
 * Rows 1 and 3 are the same placement. That is the board, and it is the
 * point: the wall has a measure at this width rather than a different idea
 * in every row. Row 2 is the one that breaks it, and it breaks it in one
 * way only - the open column moves from 4 to 9, so the air crosses the wall
 * from left to right and back. One move, in the row that has it.
 *
 * Nine, because the wall shows nine. The count is the one thing here that is
 * not free: a row is composed for the number of cards standing in it, so
 * taking a card off the wall is not a deletion but a decision about the row
 * it leaves. This table had an eight-card shape while Nike was hidden, with
 * row 3 composed for two holding both edges; it is in the file's history if
 * a card ever comes off again.
 *
 * It still repeats. A tenth visible card wraps to the first placement, which
 * is a reasonable guess and a visible one - the moment the wall wants a
 * fourth row of its own, it gets three more lines here. */
const WIDE = [
  /* row 1 - column 4 open */
  { start: 1, span: 3, ratio: 'portrait' },  /* aboard        */
  { start: 5, span: 4, ratio: 'portrait' },  /* canoo brand   */
  { start: 9, span: 4, ratio: 'portrait' },  /* canoo system  */
  /* row 2 - column 9 open */
  { start: 1, span: 4, ratio: 'portrait' },                      /* coco        */
  { start: 5, span: 4, ratio: 'portrait' },                      /* storyteller */
  { start: 10, span: 3, ratio: 'portrait' },                      /* lululemon   */
  /* row 3 - column 4 open again, row 1's placement */
  { start: 1, span: 3, ratio: 'portrait' },  /* nike          */
  { start: 5, span: 4, ratio: 'portrait' },  /* lululemon run */
  { start: 9, span: 4, ratio: 'portrait' },  /* persona       */
];

/* THE PHONE FIELD - four columns, two up, and every third card across the
 * whole width.
 *
 * The rhythm belongs to the table, not to the project. It used to belong to
 * the project: a card ran full width because its entry in data/projects.js
 * carried `wide`, which put the beat wherever those two happened to land and
 * moved it whenever the list was reordered. Pair, pair, full - 2 2 1 -
 * three times over, so the eye learns it in one cycle and the page has a
 * measure. Nine cards is what closes it.
 *
 * The full-width card turns landscape. It is the only card that gets the
 * whole width, and a portrait at four columns on a phone is nearly a
 * screenful on its own; 5x4 makes the break in the rhythm a change of shape
 * as well as of size. */
const PHONE = [
  { start: 1, span: 2, ratio: 'portrait' },
  { start: 3, span: 2, ratio: 'portrait' },
  { start: 1, span: 4, ratio: 'landscape' },

  { start: 1, span: 2, ratio: 'portrait' },
  { start: 3, span: 2, ratio: 'portrait' },
  { start: 1, span: 4, ratio: 'landscape' },

  { start: 1, span: 2, ratio: 'portrait' },
  { start: 3, span: 2, ratio: 'portrait' },
  { start: 1, span: 4, ratio: 'landscape' },
];

/* WHICH CARD TAKES THE PHONE'S FULL WIDTH
 *
 * Slot by slot, the project each phone slot holds, as an index into the list
 * in data/projects.js. Without it the full-width slots would fall to
 * whichever projects happened to sit third, sixth and ninth - canoo system,
 * lululemon, persona - and the three cards the board gives the whole screen
 * to are canoo brand, coco and persona. Each run of three promotes one card
 * and the other two pair off behind it.
 *
 * This is a reordering, not a second list: the same nine projects in a
 * different sequence, so nothing can be shown on a phone that is not on the
 * wall. It is applied with CSS `order`, which leaves the DOM in the order
 * data/projects.js gives - so the reading order a screen reader and the tab
 * key follow stays the wide field's, at every width, and only the picture
 * moves. */
const PHONE_SEQUENCE = [0, 2, 1, 4, 5, 3, 6, 7, 8];

export const FIELDS = [
  { columns: 4, from: null, place: PHONE, sequence: PHONE_SEQUENCE },
  { columns: 12, from: FROM_775, place: WIDE },
];

/* Which slot of a field a project falls into. Its own position, unless the
   field reorders - and then where the field's sequence asks for it. */
const slotOf = (field, index) => {
  const n = field.place.length;
  const i = index % n;
  return field.sequence ? field.sequence.indexOf(i) : i;
};

/* One card's placements, narrowest field first, in the order FIELDS is
   written. Returned as a set rather than one at a time because a card is a
   single element in a single grid - its column, shape, offset and position
   in the sequence all change together at the breakpoint, and reading them
   apart is how they get out of step. */
export const placementsFor = (index) =>
  FIELDS.map((field) => field.place[slotOf(field, index)]);

/* The shape a card takes in each field, in the form BlockThumb's Frame
   wants: narrowest first. */
export const ratiosFor = (index) =>
  placementsFor(index).map((at) => RATIO[at.ratio]);

/* Where a card comes in each field's reading of the list. */
export const ordersFor = (index) =>
  FIELDS.map((field) => slotOf(field, index));

/* The space between one row of cards and the next, by band.
 *
 * It was a flat 128 - eight times what the gutter then was - on the argument
 * that a row has to read as a row, so the space above and below it must beat
 * the space beside it by enough that nobody has to work out which band a card
 * belongs to. The argument was right and the number was not. 128 is a quarter
 * of a phone screen: on a 375 the wall stopped being a wall and became a
 * column of cards with holes in it, which is the thing the number was meant
 * to prevent.
 *
 * Four steps of the loose token instead, one per band, so the vertical rhythm
 * grows with the page:
 *
 *       below 900    32        1800 (XL)   128
 *       900  (M)     64        1400 (L)     96
 *
 * Which is the same set, step for step, as the clearance between the
 * statement and the first card (see pages/Home.js). That is the whole idea of
 * it: entering the wall is worth exactly one row break, no more, so the page
 * has one vertical interval and uses it twice rather than two intervals that
 * have to be held in some ratio. 128 is back at the top of the range, where
 * it was as a flat value - but it is 128 on a 1800 screen now instead of on a
 * 375, which is the part that was wrong.
 *
 * It beats the horizontal by a wide margin - the columns are 4px apart - so a
 * row is in no danger of reading as a column. Eight to one at the tightest
 * band, thirty-two to one at the widest.
 *
 * These are the theme's breakpoints, not the wall's own 775. The field
 * changes where a CARD stops fitting; this changes where the PAGE has more
 * room to spend, which is the same question the menu, the footer and the
 * clearance all answer at 900/1400/1800. */
export const ROW_GAP = [
  { from: null, step: 1 },
  { from: base.breakpoints.M, step: 2 },
  { from: base.breakpoints.L, step: 3 },
  { from: base.breakpoints.XL, step: 4 },
];

/* What a step of ROW_GAP measures. The loose token, which is also what the
   clearance above the wall counts in - and at the same steps, so the two are
   not merely on one scale, they are the same number at every width. */
export const ROW_GAP_UNIT = base.layout.space.loose;

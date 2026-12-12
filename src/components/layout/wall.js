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

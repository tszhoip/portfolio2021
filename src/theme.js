import { flex } from "styled-system";


const fontSizes = ["10px","10px", "14px", "14px","32px","48px","64px"];
fontSizes.xxs = fontSizes[0];
fontSizes.xs = fontSizes[1];
fontSizes.s = fontSizes[2];
fontSizes.m = fontSizes[3];
fontSizes.l = fontSizes[4];
fontSizes.xl = fontSizes[5];
fontSizes.xxl = fontSizes[6];

const fonts = ["Helvetica", "Inter", "Inter", "Inter"];
fonts.helvetica = fonts[0];
fonts.air = fonts[1];
fonts.hong = fonts[2];
fonts.pix = fonts[3];


const breakpoints = ["600px", "900px", "1400px", "1800px"];
breakpoints.S = breakpoints[0];
breakpoints.M = breakpoints[1];
breakpoints.L = breakpoints[2];
breakpoints.XL = breakpoints[3];

const widths = ["25%", "50%", "100%"];
widths.w25 = widths[0];
widths.w50 = widths[1];
widths.w100 = widths[2];

const flexDirection = ["row", "column"];
flexDirection.row = flexDirection[0];
flexDirection.column = flexDirection[1];

// The site-wide cap. Its own token rather than part of `layout`, because it
// is the one number that defines the page itself; everything in `layout`
// describes what happens inside it.
const maxWidth = '2000px';

// Layout tokens for the <Page>/<Section> system.
//
// A section is one of two heights and nothing else: it fills the viewport, or
// it is as tall as its content. Both are named here so the pair reads as a
// choice rather than one token and one default.

// Spacing is two scales of the same four steps, split by what they measure.
// `space` is the room around things - padding and margin. `gap` is the room
// between things - the gutter, and the gaps inside a grid or flex row.
//
// Separate names so a change to the gutter does not move every margin on the
// site with it, and they no longer hold the same numbers: `gap.tight` is 4
// where `space.tight` is 8. That is the split earning its keep rather than
// breaking - the two scales were always measuring different things, and the
// first time one of them needed to move on its own, it could.
//
// Why 4. The tightest gap on the site is the one between a thumbnail's label
// and its picture, and between two cards standing side by side on the home
// wall. Both are gaps that should read as "these belong together" rather than
// as a space, and 8 was enough to be read as a space. The tightest PADDING is
// a different measurement - room inside a box, where 4 is not enough to keep
// text off an edge - so space.tight stays where it was.
//
// Flat across every breakpoint. Making a step respond to viewport means
// giving that one step an array, not adding a token.
const steps = { none: '0px', tight: '8px', snug: '16px', loose: '32px' };

const space = { ...steps };
const gap = { ...steps, tight: '4px' };

// Card proportions. A ratio rather than a height, so a card is the same shape
// at every width instead of drifting from portrait to landscape as the window
// grows. Narrow screens get the portrait one, where a tall card uses the space
// a phone actually has.
const ratio = {
  portrait: '4 / 5',
  square: '1 / 1',
  landscape: '5 / 4',
};

// dvh, not vh, throughout: on a phone the browser chrome collapses as you
// scroll, and a band measured in vh is sized against the taller state and
// spills past the screen it was meant to fill.
// The field a band places things against: twelve columns with the standard
// gutter between them. Columns are a count, not widths - what a column
// measures depends on how wide the band is, so it is worked out where it is
// used rather than frozen into a number here.
const grid = {
  columns: 12,
  gutter: steps.snug,
};

const layout = {
  fullHeight: '100dvh',
  halfHeight: '50dvh',
  quarterHeight: '25dvh',
  fitContent: 'auto',
  ratio,
  grid,
  space,
  gap,
  fontStack: `'Switzer', -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Helvetica Neue', sans-serif`,
  // The face the menu is drawn in. Named apart from fontStack because only the
  // menu is specified in it so far - the rest of the site still asks for
  // Switzer, which is not among the fonts the page loads, so it is really
  // being set in whatever the system offers.
  uiStack: `'Geist', -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Helvetica Neue', sans-serif`,
  uiLight: 300,
  // The second cut, for type set small enough that Light goes grey on it. Both
  // are among the weights index.html actually fetches, so neither is being
  // faked by the browser.
  uiRegular: 400,
};

// Type tokens. Three sizes, two weights, three leadings — every style on the
// site is one combination of these.
//
// `scale` is a multiplier per size per breakpoint rather than a second table
// of values, so the responsive behaviour is a rule you can read rather than
// nine numbers to keep in sync.
const text = {
  // `size` is the size from the narrowest width up. `steps` names only the
  // breakpoints where it changes, and a size holds its last value until the
  // next one - so the empty object against S is the statement that S never
  // moves.
  //
  // These were multipliers, which read well until a step had to land on a
  // value the base did not divide into: 56 is not a multiple of 24. Pixels
  // say what renders, and that is what /system has to print anyway.
  size: { S: '10px', M: '14px', L: '24px' },
  // Three weights now. `light` is one step under reg, and it is here for
  // type set LARGE: a statement at 48 or 64px carries its colour at 300 and
  // reads as a voice rather than a notice, where the same 300 at 14 would go
  // grey. The size decides whether it is available to you, not the token.
  weight: { light: 300, reg: 400, bold: 700 },
  leading: { tight: 1, snug: 1.2, loose: 1.5 },
  steps: {
    S: {},
    M: { XL: '21px' },
    L: { M: '48px', XL: '64px' },
  },
  // leading paired to the size it was drawn against, so the common case needs
  // no decision; pass `leading` to override.
  defaultLeading: { S: 'loose', M: 'loose', L: 'snug' },
  tracking: '-0.02em',
  color: '#000',
};

export const base = {
  maxWidth,
  layout,
  text,
  // styled-system reads `theme.space` for every p/m prop, so the same scale
  // sits here under the name it looks for. That is what lets a call site say
  // p="tight" instead of an index into a table nobody can read.
  //
  // It also fails loudly: a leftover numeric index finds no key here and
  // renders no padding at all, rather than quietly rendering the wrong value
  // off styled-system's built-in scale the way the old `spaces` array did.
  space,
  colors: {
    nav10: "#3D63C6",
    nav20: "#0E2E81",
    nav30: "#132144",
    yel10: "#E7CA92",
    yel20: "#DCAB4C",
    yel30: "#BD871F",
    gre10: "#F4EFEA",
    gre20: "#D3C9BE",
    blk00: "#0F0F10",
    blk10: "#1B1B1E",
    blk20: "#313236",
    blk30: "#313236",
    blk40: "#5D5F68",
    blk50: "#787A87",
    blk60: "#A5A6B0",
    blk70: "#C2C3CE",
    // The light end of the ramp stops at blk70. White is its own value, named
    // so the panels that use it are not each carrying a literal.
    white: "#FFFFFF",
    
  },
    fontSizes,
    breakpoints,
    widths,
    fonts,
    flexDirection,
  };
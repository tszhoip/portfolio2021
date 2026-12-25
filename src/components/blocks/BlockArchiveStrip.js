import React, { useMemo } from 'react';
import styled, { keyframes } from 'styled-components';
import { base } from '../../theme';
import archive from '../../data/archive';
import { picture } from '../../utils/picture';

/**
 * BlockArchiveStrip - older work, still in rotation.
 *
 * A row that drifts left for as long as the page is open. No arrows, no
 * dots, nothing to operate: the wall above is where you choose something,
 * and this is the shelf you walk past on the way out.
 *
 * It is an animation, and that is the point.
 * -----------------------------------------
 * This was briefly a scroll container you could drag, which is the right
 * build for a row you are meant to work through, and the wrong one here.
 * A shelf you walk past does not need a handle - and the cost of having one
 * was that the drift moved to the main thread, where it shares a page with
 * three playing videos and a scroll-driven block.
 *
 * As a transform animation it runs on the compositor and cannot be made to
 * stutter by anything else on the page. Nothing to drive it, nothing to
 * measure, no listeners to tear down.
 *
 * Two rows, and a crosser.
 * -----------------------
 * The band is cut in half. Every column is two lockups stacked, each hanging
 * from the TOP of its own half - so there are two lines across the row, one
 * at the top of the band and one at the middle, and every picture starts on
 * one of them.
 *
 * Then every third column drops its second half, and the first grows to the
 * whole band and centres: one tall picture crossing both lines.
 *
 *     ┌────────┬────────┬────────┐
 *     │ ▄▄▄▄▄▄ │ ▗▄▄▖   │        │   top line
 *     │ ▀▀▀▀▀▀ │ ▝▀▀▘   │  ▗▄▖   │
 *     ├────────┼────────┤  ▐█▌   │   middle line
 *     │ ▗▄▄▄▖  │ ▄▄▄    │  ▐█▌   │
 *     │ ▝▀▀▀▘  │ ▀▀▀    │  ▝▀▘   │
 *     └────────┴────────┴────────┘
 *       pair     pair     crosser
 *
 * The beat is pair, pair, crosser, and it never varies. Two rows on their
 * own read as a table; the crosser is the only thing stopping that, which
 * is why it is in the beat rather than sprinkled about.
 *
 * Five pictures to every three columns.
 *
 * One height, and the width is the picture's own.
 * ----------------------------------------------
 * Every small lockup is the same height and every crosser is the same
 * height. Nothing about a picture changes how tall its slot is.
 *
 *     width = height x the picture's ratio
 *
 * so the box is the picture, and what varies across the row is width alone -
 * a 4:5 stands narrow, a 5:4 stands wide, and both are exactly as tall as
 * everything else on their line. The rhythm is made of shapes, not sizes.
 *
 * This replaced a set of seven varied heights copied from the reference,
 * which were there to keep the row from reading as a table. They are not
 * needed for that: three shapes at one height do it, and they do it without
 * the row looking like it was sized by hand. Do not reintroduce varied
 * heights - if this ever needs more variety, vary the shape mix.
 *
 * Shares, not pixels.
 * ------------------
 * Every measurement here is a fraction of the band, and the band is the one
 * thing with a size. So the whole row scales together: one custom property
 * changes and the lockups, the pictures, the gaps and the lap all follow.
 *
 * The numbers the fractions come from are the board's, at full height:
 * a 396 lockup, a 680 crosser, 32 between the two rows and 122 between
 * columns. Those are true on a tall window and proportionally smaller
 * everywhere else, which is what keeps the shapes exact at every size.
 *
 * The list comes from data/archive.js, written by scripts/render-archive.js
 * from whatever is in public/images/archive. Drop 12.jpg in the folder and
 * it joins the row; nothing here needs editing.
 *
 * The order is shuffled on every load, which is the whole reason the beat is
 * read off position rather than off the picture. The beat stays put and only
 * which picture stands where changes, so the row is composed and never the
 * same twice - and because every slot is now the same height, any picture
 * can stand in any slot without the composition caring.
 */

/* The board, at full height, in the units it was drawn in.
 *
 * `lockup` and `crosser` are the whole object - the two label lines AND the
 * picture under them - not the picture alone. That is the one thing about
 * these numbers that is easy to get wrong: a 396 lockup carries a 372
 * picture, because the label and its gap take 24 off the top.
 *
 * `row` is the air between the two lines across the band, and `column` the
 * air between columns. The column gap is large on purpose: a column is now
 * exactly as wide as its widest picture, so this gap IS the space between
 * pictures. It used to be 24 between cells that were much wider than what
 * stood in them, and the air came from the slack inside a cell rather than
 * from the gap. There is no slack now.
 *
 * The lockups came down from the board's 396 and 680 - to 360 and 600, then
 * to 344 and 560 - and the gaps opened, because the row kept reading
 * slightly tight. Smaller pictures and wider gaps pull in the same
 * direction, which is why both moved at once rather than one of them moving
 * twice as far.
 *
 * It has been opened in steps - 8%, then 10% on top of that, on both gaps -
 * and the row gap once more by 4% on its own, which is where the two part
 * company. The air stacked between two thumbnails in a column reads tighter
 * than the same number of pixels standing between two columns, because the
 * lower thumbnail's label sits in it and fills some of it up.
 *
 * Each step is left as its own factor rather than resolved to 1.188 and
 * 1.23552 - the same reason the 32 and 122 are kept visible with the
 * factors applied to them instead of multiplied out. Every step away from
 * the board stays legible, and any one of them undoes on its own. */
const LOOSER = 1.08 * 1.1;
const ROW_EXTRA = 1.04;
const BOARD = {
  lockup: 344,
  crosser: 560,
  row: 32 * LOOSER * ROW_EXTRA,
  column: 122 * LOOSER,
};

/* One label line, and the step down to the picture. 10 is the line set
   solid; the 4 is gap.tight, the same token the wall uses between a card's
   words and its frame. Taken off the lockup to leave the picture.

   It was 24 while the name and the discipline were stacked. At 10px that
   read as two weak lines rather than one label, so they now sit on one -
   and the 10 the second line was using goes back to the picture, since the
   lockup is a fixed height and the picture is whatever the label leaves. */
const CAPTION = 14;

/* The band: two lockups and the air between them. */
const BAND_FULL = BOARD.lockup * 2 + BOARD.row;

/* Everything above, as a fraction of the band. These are the only numbers
   the stylesheet below actually uses. */
const PICTURE = {
  pair: (BOARD.lockup - CAPTION) / BAND_FULL,
  crosser: (BOARD.crosser - CAPTION) / BAND_FULL,
};

/* THE PHONE HAS NO LABELS
 *
 * On a phone the row carries pictures and nothing else. Two lines of 10px
 * type above a 165px picture is a caption nearly a sixth as tall as the
 * thing it names, and at that size it stops reading as a label and starts
 * reading as clutter standing between the pictures. The work above has the
 * names on it; this row is the shelf you walk past.
 *
 * The space goes back to the picture rather than being left empty - the
 * whole lockup IS the picture here, which is the second table below. Left
 * empty it would be 24px of air above every picture with nothing in it, and
 * the two lines across the band would stop meaning anything.
 *
 * Note what this does NOT do: it does not shrink the type. 10px is the
 * site's one size of small, on the wall, in the menu and in the footer, and
 * a smaller one here would be a size that exists nowhere else on the site to
 * say something less important than everything else - which is not what the
 * archive is. Either the label is at the site's size or it is not there.
 *
 * breakpoints.S, imported rather than written as 600, and the two queries
 * are a true complement: the duration ladders below must never both apply,
 * and 600/600 written the usual sloppy way would overlap on exactly one
 * pixel column. */
const PICTURE_BARE = {
  pair: BOARD.lockup / BAND_FULL,
  crosser: BOARD.crosser / BAND_FULL,
};

const ON_PHONE = `(max-width: ${parseFloat(base.breakpoints.S) - 0.02}px)`;
const OFF_PHONE = `(min-width: ${base.breakpoints.S})`;
const GAP_SHARE = BOARD.column / BAND_FULL;
const LOCKUP_SHARE = BOARD.lockup / BAND_FULL;
const ROW_SHARE = BOARD.row / BAND_FULL;

/* Pixels a second, and genuinely pixels a second at every size.
 *
 * A single duration is not the same thing: the row would cross one lap in N
 * seconds whatever a lap measured, so a short window - smaller band, smaller
 * pictures, shorter lap - would quietly drift slower than a tall one. The
 * duration is worked out per height from the lap it actually has to cross.
 *
 * 55 was the reference's own speed, measured off it. It ran at 72 for a
 * while, a third past that, and was asked to go slower: 45 is a little under
 * the reference, slow enough to read a caption as it goes by.
 *
 * 72 was the top of the useful range. The
 * captions are 10px and they are moving, and somewhere not far above here
 * the row stops reading as something passing and starts reading as something
 * playing. If a later change makes it feel hurried, this is the number that
 * did it - and the thing to try first is more pictures, not less speed,
 * because a longer lap is what buys a fast row its calm. */
const SPEED = 45;

/* The band is the screen, between a floor and a ceiling.
 *
 * It used to be two fixed numbers - 482 on a phone, 764 from a small tablet
 * up - and the trouble with a fixed band is the screen it does not fit. A
 * band plus its label and padding that comes to more than the window means
 * the row arrives already cut off at the bottom, which is the one thing a
 * row of pictures must not do.
 *
 * So the section takes the viewport and is held between a floor and the
 * board's own height. Below the floor it stops shrinking and the page
 * scrolls; above the ceiling it stops growing, because a band that kept
 * going would be enormous on a 27" display and the archive would be shouting
 * over the work above it. Between them the section is exactly one screen.
 *
 * The 119 is everything in the section that is not the band: 42 of padding,
 * the 10px label, 16 under it, 51 of padding. Take it off and the band plus
 * its furniture is the screen, not the band alone.
 *
 * svh, not vh. On a phone `vh` is the LARGE viewport - the one you get only
 * once the address bar has gone - so `100vh` is taller than what you can
 * actually see and the bottom of the band sits under the browser's own
 * chrome. `svh` is the small viewport, always visible. `dvh` would track the
 * bar as it hides and shows, which is honest and also means the whole row
 * resizes mid-scroll. The vh line is the fallback for anything too old to
 * know svh, and it is wrong in the same direction it always was. */
const BAND_MIN = 482;
const BAND_MAX = BAND_FULL;
const BAND_CHROME = 119;

/* And a ceiling from the width, which is now the interesting one.
 *
 * With heights fixed, the widest thing in the row is a crosser carrying the
 * widest picture in the folder: 0.792 of the band tall, and that times its
 * ratio across. For a 5:4 that is very nearly a full band-height of width -
 * so on any screen narrower than it is tall, the WIDTH is what limits the
 * band, not the height.
 *
 * The old build never met this because it clamped an over-wide picture to
 * the cell and gave back the height. That is exactly what fixed heights
 * forbid, so the clamp is gone and the band shrinks instead. Nothing is
 * cropped at any size; a narrow screen simply gets a smaller row.
 *
 * Read off the folder rather than assumed, because it depends entirely on
 * what has been exported: a folder with no landscapes barely feels this, and
 * one with a 16:9 in it feels it hard. 92 rather than 100 so the widest
 * picture still has a little air at the edges of the screen. */
const WIDEST_ON_SCREEN = 92;

/* How many vw the band may be before the widest picture stops fitting.
   Taken against whichever share table is in force: a phone's pictures are
   the taller of the two, so its cap is the tighter one. */
const capVw = (maxRatio, share) => WIDEST_ON_SCREEN / (share.crosser * maxRatio);

/* The width cap sits OUTSIDE the clamp, not inside it, and that is the whole
   point of the shape of this expression.
 *
 * Written as clamp(min, min(height, cap), max) the floor wins whenever the
 * cap falls below it - so a 375px phone, whose cap is around 346, would be
 * handed the 482 floor anyway and the widest picture would stand at 102% of
 * the screen, cropped at both edges. The floor is there to stop a SHORT
 * window collapsing the row; it has no business overruling a NARROW one.
 *
 * So: clamp the height term, then take the smaller of that and the cap. The
 * cap always wins, and a narrow screen gets a genuinely smaller row rather
 * than a cropped one. */
const bandHeight = (maxRatio) => {
  const cap = capVw(maxRatio, PICTURE).toFixed(3);
  const bare = capVw(maxRatio, PICTURE_BARE).toFixed(3);
  return `
    --band: min(clamp(${BAND_MIN}px, calc(100vh - ${BAND_CHROME}px), ${BAND_MAX}px), ${cap}vw);
    --band: min(clamp(${BAND_MIN}px, calc(100svh - ${BAND_CHROME}px), ${BAND_MAX}px), ${cap}vw);

    /* A phone's crosser is 560 of the band rather than 536, so the same
       picture is wider there and the band has to give way sooner. Without
       this the widest 5:4 would stand at 96% of the screen instead of 92. */
    @media ${ON_PHONE} {
      --band: min(clamp(${BAND_MIN}px, calc(100vh - ${BAND_CHROME}px), ${BAND_MAX}px), ${bare}vw);
      --band: min(clamp(${BAND_MIN}px, calc(100svh - ${BAND_CHROME}px), ${BAND_MAX}px), ${bare}vw);
    }
  `;
};

/* The beat, and nothing else. It used to carry a height for every position
   across two full beats, because the heights varied and the variation had to
   be written down somewhere. They do not vary now, so this is three words. */
const PLACEMENT = ['pair', 'pair', 'crosser'];

/* A pair with only one picture left to give it becomes a crosser rather than
   a half-empty column. An archive of 5, 10, 15 or 20 fills whole beats and
   never hits this - everything else ends on one odd crosser, which is a
   column the row already has and not a hole. */

/* How wide a picture stands, as a fraction of the band: its own ratio times
   however tall its slot is. There is no clamp and no cell to clamp to - the
   width is whatever the shape asks for. */
const widthOf = (image, kind, share) => {
  const ratio = image.width && image.height ? image.width / image.height : 1;
  return share[kind] * ratio;
};

/* One lap, in band-units: every column at its own width, plus one gap each.
   A column is as wide as the widest picture in it, which for a pair is
   whichever of its two is wider. Takes the width key, because the row has
   two lengths now - with labels and without. */
const lapOf = (cells, key) =>
  cells.reduce((total, cell) => total + Math.max(...cell.slots.map((s) => s[key])) + GAP_SHARE, 0);

const band = (n) => `calc(var(--band) * ${n.toFixed(5)})`;

/* One lap, and the distance is the fiddly part.
 *
 * The list is rendered twice, so travelling exactly one copy's width puts
 * the second copy where the first began and the seam cannot be seen. The
 * obvious way to write that is -50%, and -50% is wrong.
 *
 * 2n columns carry 2n-1 gaps, not 2n: there is no gap after the last one. So
 * half the track is half a gap short of one copy, and the row steps sideways
 * at every wrap. Half the track plus half a gap is one copy exactly:
 *
 *     track = 2*sum + (2n-1)*gap
 *     lap   = sum + n*gap = track/2 + gap/2
 *
 * That holds however unequal the columns are, which matters now that no two
 * of them are the same width. */
const slide = keyframes`
  from { transform: translate3d(0, 0, 0); }
  to   { transform: translate3d(calc(-50% - var(--gap) / 2), 0, 0); }
`;

/* The duration, as a ladder of heights rather than one number.
 *
 * SPEED is pixels a second and this file means it literally. A band that
 * follows the window would otherwise break that: a short window gives a
 * smaller row and a shorter lap, and crossing it in the same time would be a
 * crawl at the floor and a drift at the ceiling.
 *
 * So the duration follows the window too. The obvious way is to measure the
 * band and divide, and that means a ResizeObserver - which this file argues
 * against above, and rightly. CSS cannot divide a length by a length to get
 * seconds, so the division happens here, once, at render rather than on
 * resize: walking the range of band heights and emitting a step wherever the
 * whole number of seconds changes. The row is within half a second of a true
 * one speed at every height, and after first paint there is no JavaScript in
 * this at all.
 *
 * It takes the lap in band-units because that is what the dealt row actually
 * measures - the columns are all different widths and which picture landed
 * where decides the total. */
const durationAt = (bandPx, lapUnits) =>
  Math.max(20, Math.round((lapUnits * bandPx) / SPEED));

/* What a window must be for the band to actually reach a given height.
 *
 * Keying the ladder on height alone is not enough any more, because the
 * width can hold the band below what the height would give it - on a phone,
 * always. A height step the width has already overruled would set a duration
 * for a band that is not there, which is how a 375x812 phone ended up
 * drifting at two thirds of SPEED.
 *
 * Tall enough AND wide enough, which is the same pair of conditions the band
 * itself is under. Below the floor the height term cannot bind at all - the
 * clamp holds it at BAND_MIN whatever the window does - so those steps carry
 * the width condition only. */
const reachedAt = (bandPx, cap) => {
  const wide = `(min-width: ${Math.ceil((bandPx * 100) / cap)}px)`;
  if (bandPx <= BAND_MIN) return wide;
  return `(min-height: ${Math.ceil(bandPx + BAND_CHROME)}px) and ${wide}`;
};

/* Walked over the band itself rather than over window heights, because the
   band is now what both axes are pushing on. */
const LADDER_FROM = 200;

const durationLadder = (lapUnits, maxRatio, share) => {
  const cap = capVw(maxRatio, share);
  let last = durationAt(LADDER_FROM, lapUnits);
  const steps = [`animation-duration: ${last}s;`];
  for (let b = LADDER_FROM; b <= BAND_MAX; b += 1) {
    const next = durationAt(b, lapUnits);
    if (next !== last) {
      steps.push(`@media ${reachedAt(b, cap)} { animation-duration: ${next}s; }`);
      last = next;
    }
  }
  return steps.join('\n  ');
};

const Frame = styled.div`
  width: 100%;
  /* The row is wider than the page by design; this is what stops it giving
     every page on the site a horizontal scrollbar. */
  overflow: hidden;
`;

const Track = styled.div`
  ${(props) => bandHeight(props.$maxRatio)}
  --gap: ${band(GAP_SHARE)};

  display: flex;
  /* Columns hang from the top of the band. The halves inside them do the
     vertical work - the flex box must not, or every column would centre and
     the two lines across the row would be gone. */
  align-items: flex-start;
  gap: var(--gap);
  width: max-content;
  height: var(--band);

  /* linear, not eased: an eased marquee speeds up and slows down every lap,
     which turns a drift into a pulse. */
  animation-name: ${slide};
  animation-timing-function: linear;
  animation-iteration-count: infinite;
  /* Two ladders, because a phone's row is a different length: its pictures
     are the whole lockup rather than the lockup less a label, so every
     column is 7.5% wider and a lap is 7.5% longer. Running the one ladder on
     both would hold the duration and let the speed drift up with the
     distance - 7% faster on a phone than everywhere else. The queries do
     not overlap, so exactly one of these applies at any width. */
  @media ${OFF_PHONE} {
    ${(props) => durationLadder(props.$lap, props.$maxRatio, PICTURE)}
  }
  @media ${ON_PHONE} {
    ${(props) => durationLadder(props.$lapBare, props.$maxRatio, PICTURE_BARE)}
  }

  /* A row that never stops is a real problem for some people - it pulls the
     eye off whatever they are reading, and for a few it is enough to cause
     nausea. If the system asks for less motion the row stands still, and
     everything is still there to look at. */
  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

/* A column, exactly as wide as the widest thing standing in it.
 *
 * max-content, not a fixed width. There is no cell any more: the column is
 * cut to its contents, and the air between pictures comes from the gap
 * either side of it rather than from slack left inside it. */
const Cell = styled.div`
  flex: 0 0 auto;
  width: max-content;
  height: 100%;
  display: flex;
  flex-direction: column;
  /* The air between the two lines across the row.
     It is a gap between two fixed-height lockups, not slack inside a half.
     Splitting the band into two equal halves and hanging a lockup from the
     top of each looks equivalent and is not: it puts HALF this much between
     the rows and leaves the other half as dead space under the bottom
     picture, so the row stops short of the band it was given. Lockup, gap,
     lockup adds up to the band exactly, which is how the board has it. */
  gap: ${band(ROW_SHARE)};
`;

/* One of the two rows, or the whole band when a crosser has it.
 *
 * Its only jobs are the height of the row and holding the lockup in the
 * middle of the column across - so the narrower of a column's two pictures
 * sits centred under the wider one, which is how the board has it.
 *
 * A pair's row is exactly one lockup tall. The two of them plus the gap
 * between them are the whole band, with nothing over. */
const Half = styled.div`
  flex: 0 0 auto;
  width: 100%;
  height: ${(props) => (props.$crosser ? '100%' : band(LOCKUP_SHARE))};
  display: flex;
  flex-direction: column;
  align-items: center;
`;

/* Picture and words travel together, at the width of the picture rather than
   of the column, so a label is ranged off its own picture's left edge and
   not off something else's.

   justify-content is the line the lockup starts on: flex-start hangs it from
   the top of its row, which is what gives the band its two lines. A crosser
   centres instead, so it reads as floating between the lines rather than
   starting on either. */
const Group = styled.div`
  width: ${(props) => band(props.$width)};
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: ${(props) => (props.$crosser ? 'center' : 'flex-start')};
  /* Words to picture, the same step and the same token as a card on the wall
     (component/Block.js, ThumbLink). The lockup is one object here as it is
     there, and it is one object because this gap is smaller than anything
     around it. */
  gap: ${(props) => props.theme.layout.gap.tight};

  /* Wider on a phone, by exactly the height the label is not taking. */
  @media ${ON_PHONE} {
    width: ${(props) => band(props.$widthBare)};
  }
`;

/* The box, and it is the picture's own shape - one height for its kind, and
   a width that is that height times its ratio. Nothing is letterboxed inside
   it, so this is a frame around the picture rather than a slot it sits in. */
const Slot = styled.div`
  width: 100%;
  height: ${(props) => band(PICTURE[props.$kind])};
  /* A flex child will shrink below its stated height to make room for the
     caption; this is the box holding the size it was given. */
  flex: 0 0 auto;

  /* No caption to make room for, so the picture is the whole lockup and the
     two lines across the band are drawn by the pictures themselves. */
  @media ${ON_PHONE} {
    height: ${(props) => band(PICTURE_BARE[props.$kind])};
  }
`;

/* The wall's label, reused whole: Geist Regular at 10, set solid, tracked
   half a pixel, two lines above the picture and ranged left off its edge.
   The same lockup a card on the wall carries, down to the 4 between the
   words and the frame - so a piece in this row and a project on the wall are
   the same kind of object, one of them simply older and moving.

   Set solid between the two lines, no step - 10 and 10 and nothing between,
   which is the 20 the wall's cards measure, and the 20 of the 24 this file
   takes off every lockup to leave the picture. */
const Caption = styled.div`
  font-family: ${(props) => props.theme.layout.uiStack};
  font-weight: ${(props) => props.theme.layout.uiRegular};
  font-size: 10px;
  line-height: 1;
  letter-spacing: 0.5px;
  text-align: left;
  color: #000000;

  /* Name and discipline on one line, with a dot between them.
     nowrap because the caption is a fixed 10px while the lockup's width
     scales with the band: on a short window the longest name would wrap,
     the label would become two lines again, and the lockup - the height
     every other measure here is taken from - would change under it. Letting
     it run past its lockup instead costs nothing, because what it runs into
     is the column gap, which is 96px at its narrowest against about 16px of
     overrun at the very worst. */
  display: flex;
  align-items: baseline;
  gap: 0.45em;
  white-space: nowrap;

  /* Taken out of the layout but left in the page. display:none would be
     the obvious way and it takes the words out of the accessibility tree
     with them - and these are the only words in the row, since every picture
     carries alt="" as decoration. A screen reader on a phone would be handed
     a band of nothing at all. Clipped to a pixel instead: no height, no
     width, out of the flex flow, still read aloud. */
  @media ${ON_PHONE} {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
`;

const Title = styled.div`
  text-transform: uppercase;
`;

/* The dot belongs to the subtitle rather than sitting between the two as its
   own element, so a piece with no row in archive.csv shows a bare name and
   not a name trailing a dot into nothing. :empty does the asking - an
   absent subtitle renders an empty div, which is exactly what it matches.
   No min-height is needed now: the title holds the line open on its own. */
const Subtitle = styled.div`
  &:not(:empty)::before {
    content: '·';
    margin-right: 0.45em;
  }
`;

const Shot = styled.img`
  display: block;
  width: 100%;
  height: 100%;
  /* The box is already the picture's shape, so contain has nothing to do
     here and is kept as the safety net: if a file is ever replaced without
     render-archive.js being run, its stored size is wrong and this is what
     stops the picture stretching. */
  object-fit: contain;
  object-position: 50% 100%;
  /* Held back a touch, like the cards on the wall above, so the row sits
     behind the current work rather than competing with it. */
  opacity: 0.9;
  /* A picture is draggable to the browser by default - press and move and
     you lift a ghost of it out of the page and into the next tab. The img
     also carries draggable="false", because WebKit wants the attribute and
     everyone else wants the property. */
  -webkit-user-drag: none;
  user-select: none;
`;

export const BlockArchiveStrip = ({ images = archive }) => {
  /* A new order every time the page is loaded.
   *
   * Fisher-Yates on a copy, never on the array itself: `images` defaults to
   * the shared module export, and shuffling that in place would reorder the
   * archive for the /archive page too - which wants to stay in the numbered
   * order the folder is in.
   *
   * useMemo, so the order is drawn once a mount rather than once a render.
   * Without it every re-render on the page - a hover on the wall above, a
   * resize - would deal a new hand and the row would jump. */
  const order = useMemo(() => {
    const deck = [...images];
    for (let i = deck.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    return deck;
  }, [images]);

  /* Deal the shuffled pictures into columns on the beat.
   *
   * A pair takes two, a crosser takes one, so three columns carry five
   * pictures. The beat is read off the column's position, which is what
   * keeps the rhythm fixed while the pictures move. Both copies walk this
   * same list, so whatever it ends on, the seam still matches. */
  const cells = useMemo(() => {
    const out = [];
    let i = 0;
    while (i < order.length) {
      const kind = PLACEMENT[out.length % PLACEMENT.length];
      if (kind === 'pair' && i + 1 < order.length) {
        out.push({
          crosser: false,
          slots: [
            {
              image: order[i],
              kind: 'pair',
              width: widthOf(order[i], 'pair', PICTURE),
              widthBare: widthOf(order[i], 'pair', PICTURE_BARE),
            },
            {
              image: order[i + 1],
              kind: 'pair',
              width: widthOf(order[i + 1], 'pair', PICTURE),
              widthBare: widthOf(order[i + 1], 'pair', PICTURE_BARE),
            },
          ],
        });
        i += 2;
      } else {
        out.push({
          crosser: true,
          slots: [
            {
              image: order[i],
              kind: 'crosser',
              width: widthOf(order[i], 'crosser', PICTURE),
              widthBare: widthOf(order[i], 'crosser', PICTURE_BARE),
            },
          ],
        });
        i += 1;
      }
    }
    return out;
  }, [order]);

  /* One lap, in band-units: every column at its own width, plus one gap each.
     A column is as wide as the widest picture in it, which for a pair is
     whichever of its two is wider. */
  const lap = useMemo(() => lapOf(cells, 'width'), [cells]);

  /* The same row with the labels off: every column as wide as its picture is
     tall times its ratio, and the picture is the whole lockup. Longer, so it
     needs its own duration or the phone would run fast. */
  const lapBare = useMemo(() => lapOf(cells, 'widthBare'), [cells]);

  /* The widest shape in the folder, which is what decides how far the band
     can grow before the row stops fitting across a narrow screen. */
  const maxRatio = useMemo(
    () =>
      images.reduce(
        (worst, i) => Math.max(worst, i.width && i.height ? i.width / i.height : 1),
        1
      ),
    [images]
  );

  /* Nothing in the folder, nothing on the page. An empty band under a
     heading says the site is broken; saying nothing says there is nothing
     here yet, which is true. */
  if (!images.length) return null;

  const run = (keySuffix, hidden) =>
    cells.map((cell, index) => (
      <Cell key={`cell-${index}${keySuffix}`} aria-hidden={hidden}>
        {cell.slots.map((slot) => (
          <Half key={slot.image.src} $crosser={cell.crosser}>
            <Group $width={slot.width} $widthBare={slot.widthBare} $crosser={cell.crosser}>
              {/* Always rendered, with or without words in it. The lockup is
                  a fixed height and the label is 14 of it, so a piece with
                  no row in archive.csv has to hold that space or its picture
                  would start 14 higher than everything on its line and the
                  row would lose the line it hangs from. */}
              <Caption>
                <Title>{slot.image.title}</Title>
                <Subtitle>{slot.image.subtitle}</Subtitle>
              </Caption>
              <Slot $kind={slot.kind}>
                <Shot
                  {...picture(slot.image.src, '700px')}
                  alt=""
                  width={slot.image.width}
                  height={slot.image.height}
                  loading="lazy"
                  draggable="false"
                />
              </Slot>
            </Group>
          </Half>
        ))}
      </Cell>
    ));

  /* Twice. The animation travels exactly one copy's width, so the row is
     never seen to end. The second copy is hidden from screen readers: it is
     the same pictures again. */
  return (
    <Frame>
      <Track $lap={lap} $lapBare={lapBare} $maxRatio={maxRatio}>
        {run('', undefined)}
        {run('-again', 'true')}
      </Track>
    </Frame>
  );
};

export default BlockArchiveStrip;

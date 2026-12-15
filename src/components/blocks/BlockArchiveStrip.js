import React from 'react';
import styled, { css, keyframes } from 'styled-components';
import archive from '../../data/archive';

/**
 * BlockArchiveStrip - older work, still in rotation.
 *
 * A row that drifts left for as long as the page is open. No arrows, no
 * dots, nothing to operate: the wall above is where you choose something,
 * and this is the shelf you walk past on the way out.
 *
 * The scatter is not scattered.
 * ----------------------------
 * The row looks irregular and is not. Every image sits in an identical
 * cell - same width, same height, same gap, every time - and what varies
 * is only how much of that cell the image takes up and where in it the
 * image sits. A narrow picture in a fixed-width cell leaves air down both
 * sides, and that air is the whole effect.
 *
 * Done the obvious way instead - every image set to one height, widths
 * falling where they may - you get a solid ribbon. Dense, tidy, and
 * nothing like this: with no empty space in the band there is nothing for
 * the pictures to be scattered IN.
 *
 * Two lanes do the vertical. A cell either holds its image at the top or
 * centres it, on a repeating top-top-centre beat. The two lanes overlap
 * through the middle of the band rather than reading as two rows, which
 * is what makes it weave instead of stack.
 *
 * The list comes from data/archive.js, written by scripts/render-archive.js
 * from whatever is in public/images/archive. Drop 11.jpg in the folder and
 * it joins the row; nothing here needs editing. Where it lands is decided
 * by its position, not by the file - so the beat holds no matter how many
 * images there are, and nobody has to choose a size when adding one.
 */

const GAP = 16;

/* Pixels a second on a wide screen. Slow enough to read as drift rather
   than as something playing at you.

   The lap is timed off the widest cell, so on a narrow screen - where the
   cells are smaller and the lap is shorter - the same seconds cover less
   ground and the row drifts slower. That is the right way round: less
   width to cross, less hurry to cross it. */
const SPEED = 40;

/* The cell and the band. Everything in PLACEMENT is a share of these two,
   so this pair is the only place the whole row is resized.

   They are not free numbers: the widest slot has to fit the cell, and the
   band has to stand taller than the tallest slot by enough for the centre
   lane to have somewhere to drop to. Shrink the band towards the tallest
   slot and the two lanes creep into line, which is the weave gone. */
const CELL = { wide: 430, mid: 335, small: 255 };
const TRACK = { wide: 650, mid: 500, small: 400 };

/* Where each image sits and how much room it gets, read off its position.
 *
 * Six entries, then it repeats, on a top-top-centre beat. Both measures are
 * a share - of the cell across, of the band down - so one pair of numbers
 * governs every screen and the proportions survive the breakpoints.
 *
 * Width matters as much as height, and it is the one easy thing to get
 * wrong. Leave every slot at the full width of its cell and the pictures
 * line up down both edges with no air beside them, which is the uniform
 * ribbon this layout exists to avoid. The slots have to be NARROWER than
 * the cell, by varying amounts, and centred in it - the leftover is the
 * scatter. Three widths against the cell: full, about three quarters,
 * about half.
 *
 * A short set on purpose. Genuinely arbitrary sizes in a moving row read
 * as sloppy; a few reused ones read as chosen.
 *
 * Set from the sizes the slots should come out at on a wide screen -
 * 300-400 across, 350-450 down - divided by the cell and the band to get
 * back to shares. That is why they are not round numbers: 69.8% of a 430
 * cell is 300px. Read them as the pixels they were chosen as.
 *
 *     width   69.8%  81.4%  93.0%         ->  300  350  400
 *     height  53.8%  58.2%  63.2%  69.2%  ->  350  378  411  450
 *
 * The row has been through three sizes. It began small and jumpy at
 * 154-320 across, settled at 200-300, and is now 300-400 - bigger each
 * time and tighter each time, the floor rising faster than the ceiling.
 * Ten images at this size is a shelf of real pictures rather than a strip
 * of thumbnails, which is what the archive is for.
 *
 * Changing these numbers alone will not resize the row: they are shares,
 * so they only say how much of the cell and the band a slot takes. The
 * pixels live in CELL and TRACK above. */
const PLACEMENT = [
  { lane: 'top',    width: '93.0%', height: '58.2%' },
  { lane: 'top',    width: '69.8%', height: '53.8%' },
  { lane: 'centre', width: '81.4%', height: '69.2%' },
  { lane: 'top',    width: '69.8%', height: '53.8%' },
  { lane: 'top',    width: '93.0%', height: '58.2%' },
  { lane: 'centre', width: '81.4%', height: '63.2%' },
];

const placementFor = (index) => PLACEMENT[index % PLACEMENT.length];

const slide = keyframes`
  from { transform: translate3d(0, 0, 0); }
  /* Half, not all. The list is rendered twice and this moves exactly one
     copy, so the moment it loops the second copy is sitting where the
     first began and the seam cannot be seen. */
  to   { transform: translate3d(-50%, 0, 0); }
`;

const Frame = styled.div`
  width: 100%;
  /* The row is wider than the page by design; this is what stops it giving
     every page on the site a horizontal scrollbar. */
  overflow: hidden;
`;

const Track = styled.div`
  display: flex;
  /* Cells hang from the top of the band. The lane, not the flex box, is
     what lifts an image down into the middle - otherwise every cell would
     centre and there would be no beat. */
  align-items: flex-start;
  gap: ${GAP}px;
  width: max-content;
  height: ${TRACK.small}px;

  @media (min-width: ${(props) => props.theme.breakpoints[0]}) {
    height: ${TRACK.mid}px;
  }

  @media (min-width: ${(props) => props.theme.breakpoints[2]}) {
    height: ${TRACK.wide}px;
  }

  /* linear, not eased: an eased marquee speeds up and slows down every
     lap, which turns a drift into a pulse. */
  animation: ${(props) => css`${slide} ${props.$seconds}s linear infinite`};

  /* A row that never stops is a real problem for some people - it pulls the
     eye off whatever they are reading, and for a few it is enough to cause
     nausea. If the system asks for less motion the row simply stands
     still, and everything is still there to look at. */
  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

const Cell = styled.div`
  flex: 0 0 auto;
  width: ${CELL.small}px;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: ${(props) => (props.$lane === 'centre' ? 'center' : 'flex-start')};

  @media (min-width: ${(props) => props.theme.breakpoints[0]}) {
    width: ${CELL.mid}px;
  }

  @media (min-width: ${(props) => props.theme.breakpoints[2]}) {
    width: ${CELL.wide}px;
  }
`;

/* The slot is a fixed box: a set share of the cell across and of the band
   down, centred in the cell by the flex box above. The picture is contained
   inside it, so the slot is the same size whatever lands in it and the row
   cannot jump as images arrive. */
const Slot = styled.div`
  width: ${(props) => props.$width};
  height: ${(props) => props.$height};
`;

const Shot = styled.img`
  display: block;
  width: 100%;
  height: 100%;
  /* contain, not cover. Cover would crop every picture to the slot and
     hand back the uniform ribbon this layout exists to avoid; contain lets
     a tall picture stay narrow and leave air beside it. */
  object-fit: contain;
  object-position: center;
  /* Held back a touch, like the cards on the wall above, so the row sits
     behind the current work rather than competing with it. */
  opacity: 0.9;
`;

export const BlockArchiveStrip = ({ images = archive }) => {
  /* Nothing in the folder, nothing on the page. An empty band under a
     heading says the site is broken; saying nothing says there is nothing
     here yet, which is true. */
  if (!images.length) return null;

  /* One lap is the cells, not the pictures - they are all the same size
     now - so the speed stays a speed as the archive grows. */
  const pass = images.length * (CELL.wide + GAP);
  const seconds = Math.max(20, Math.round(pass / SPEED));

  const run = (keySuffix, hidden) =>
    images.map((image, index) => {
      const at = placementFor(index);
      return (
        <Cell key={`${image.src}${keySuffix}`} $lane={at.lane} aria-hidden={hidden}>
          <Slot $width={at.width} $height={at.height}>
            <Shot
              src={image.src}
              alt=""
              width={image.width}
              height={image.height}
              loading="lazy"
            />
          </Slot>
        </Cell>
      );
    });

  /* Twice. The animation travels exactly one copy's width, so the row is
     never seen to end. The second copy is hidden from screen readers: it
     is the same pictures again. */
  return (
    <Frame>
      <Track $seconds={seconds}>
        {run('', undefined)}
        {run('-again', 'true')}
      </Track>
    </Frame>
  );
};

export default BlockArchiveStrip;

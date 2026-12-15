import React from 'react';
import styled, { css, keyframes } from 'styled-components';
import archive from '../../data/archive';

/**
 * BlockArchiveStrip - older work, still in rotation.
 *
 * A single row that drifts left for as long as the page is open. No arrows,
 * no dots, nothing to operate: the wall above is where you choose something,
 * and this is the shelf you walk past on the way out. Older projects stay
 * visible without asking for the attention the nine current ones get.
 *
 * The images keep their own proportions. Every one is set to the same
 * height and allowed whatever width that gives it, so the row comes out
 * uneven on purpose - a tall one next to a wide one next to a square. Made
 * uniform it would read as a second, smaller wall, and the wall above
 * already does that job better.
 *
 * The list comes from data/archive.js, which is written by
 * scripts/render-archive.js from whatever sits in public/images/archive.
 * Drop 11.jpg in the folder and it joins the row; nothing here needs
 * editing, and the row has the pixel size of every image before it loads,
 * so it holds its shape instead of jolting as each one arrives.
 */

const GAP = '16px';

/* Pixels a second on a wide screen. Slow enough to read as drift rather
   than as a thing playing at you, and slow enough that an image is on
   screen long enough to be looked at.

   The lap is timed off the wide band, so on a narrow screen - where the
   images are shorter and the lap is therefore shorter - the same number of
   seconds covers less ground and the row drifts slower. That is the right
   way round: less width to cross, less hurry to cross it. */
const SPEED = 40;

/* The row is one band tall and the images fill it. Smaller than a card on
   the wall above, because this is a footnote to it. */
const BAND = '200px';
const BAND_WIDE = '260px';

const slide = keyframes`
  from { transform: translate3d(0, 0, 0); }
  /* Half, not all. The list is rendered twice and the animation moves
     exactly one copy, so the moment it loops the second copy is sitting
     where the first began and the seam cannot be seen. */
  to   { transform: translate3d(-50%, 0, 0); }
`;

const Frame = styled.div`
  width: 100%;
  overflow: hidden;
  /* The row is wider than the page by design; this keeps it from giving
     every page on the site a horizontal scrollbar. */
`;

const Track = styled.div`
  display: flex;
  align-items: center;
  gap: ${GAP};
  width: max-content;

  /* linear, not eased: an eased marquee speeds up and slows down every
     lap, which turns a drift into a pulse. */
  animation: ${(props) => css`${slide} ${props.$seconds}s linear infinite`};

  /* A row that never stops is a real problem for some people - it pulls the
     eye away from whatever they are trying to read, and for a few it is
     enough to cause nausea. If the system says they want less motion, the
     row simply stands still. Everything is still there to look at. */
  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

const Shot = styled.img`
  display: block;
  height: ${BAND};
  width: auto;
  object-fit: cover;
  background-color: ${(props) => props.theme.colors.gre10};
  /* Held back a touch, like the cards on the wall, so the row sits behind
     the current work rather than competing with it. */
  opacity: 0.9;

  @media (min-width: ${(props) => props.theme.breakpoints[2]}) {
    height: ${BAND_WIDE};
  }
`;

export const BlockArchiveStrip = ({ images = archive }) => {
  /* Nothing in the folder, nothing on the page. An empty band with a
     heading over it says the site is broken; saying nothing says there is
     nothing here yet, which is true. */
  if (!images.length) return null;

  /* Width of one pass, so the speed is a speed rather than a duration -
     add five images and the row gets longer, not faster. Measured off the
     files' own pixel sizes, scaled to the band. */
  const band = parseInt(BAND_WIDE, 10);
  const gap = parseInt(GAP, 10);
  const pass = images.reduce((total, img) => total + (img.width / img.height) * band + gap, 0);
  const seconds = Math.max(20, Math.round(pass / SPEED));

  /* Twice. The animation travels exactly one copy's width, so the row is
     never seen to end. aria-hidden on the second: it is the same pictures
     again, and a screen reader should not read the archive twice. */
  return (
    <Frame>
      <Track $seconds={seconds}>
        {images.map((img) => (
          <Shot
            key={img.src}
            src={img.src}
            alt=""
            width={img.width}
            height={img.height}
            loading="lazy"
          />
        ))}
        {images.map((img) => (
          <Shot
            key={`${img.src}-again`}
            src={img.src}
            alt=""
            width={img.width}
            height={img.height}
            aria-hidden="true"
            loading="lazy"
          />
        ))}
      </Track>
    </Frame>
  );
};

export default BlockArchiveStrip;

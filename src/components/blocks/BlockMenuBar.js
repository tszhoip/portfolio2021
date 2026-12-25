import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { openHiChat } from './HiChat';

/**
 * BlockMenuBar - the site menu.
 *
 * Fixed to the top of the window, one state, no travel. It is out of flow, so
 * on a page with a hero the film runs its full height underneath; on a page
 * without one the bar would cover whatever the page starts with, so a spacer
 * gives that height back. That is the only thing here that needs measuring,
 * and the only reason this component runs any JS at all.
 *
 * THE FIELD
 *
 * Drawn at four widths - 380, 775, 1280 and 2000 - and each drawing carries
 * its own column count, so the bar does not sit on the site's twelve the whole
 * way down:
 *
 *            columns   gutter   mark   address      Work / About / Let's talk
 *     380       4         8      col 1   -          packed to the right
 *     775       6        16      col 1   col 2      packed to the right
 *     1280     12        16      col 1   col 3      packed to the right
 *     2000     12        16      col 1   col 3      packed to the right
 *
 * The boards gave the links a column each. They sit closer than that now, by
 * choice: see LINK_GAP. Let's talk opens the chat over the page
 * rather than leaving it, and ends on the right edge of the field.
 *
 * Shop is out until there is something in it. To bring it back, add a LinkCell
 * here and the page on the /Shop route in App.js. The running "Coming Soon" it
 * had for a while is in this file at commit 7ea8f19.
 *
 * The 1280 and 2000 drawings are the same layout at two widths, so they are
 * one rule here rather than two.
 *
 * THE ROW
 *
 * 64px at every width, and every item is placed by its distance from the top
 * of the bar, which is how the board measures:
 *
 *     mark     12 + 30 + 22 = 64
 *     address  22 + 20 + 22 = 64
 *     links    23 + 18 + 23 = 64
 *
 * Three different blocks on three different offsets, so nothing here sits on
 * a shared baseline - the mark's foot lands on 42, the address on 42 and the
 * links on 41. That is why these are top offsets rather than one
 * align-items: end.
 */

/* The bands, by the width each drawing covers. The names are the breakpoint
   token that OPENS the band, which is one step down from what the board calls
   the band itself: the board's "L" drawing is at 1280, so it opens at the M
   token, 900. Reading these as the board's own letters puts every rule one
   band too high. */
const FROM_775 = (props) => props.theme.breakpoints.S; /* 600 */
const FROM_1280 = (props) => props.theme.breakpoints.M; /* 900 */

const BAR_HEIGHT = '64px';
const MARK_TOP = '12px';
const MARK_HEIGHT = '30px';
const ROW_TOP = '23px';
const LINE_BOX = '18px';

/* Type is drawn to the pixel, so these are measures rather than steps of the
   scale.

   The links measure 56.1 and 55.1 wide on the board at every width. Geist as
   Google serves it draws wider than the cut the board was measured in - 26
   put Shop at 61 and 25 at 59 - and 24 lands on 56.5, which is the board.

   Set 20% under that now, by choice: 24 to 19. */
const LINK_SIZE = '19px';

/* The address is two lines set solid, so the size IS half the block: 10 at a
   leading of 1 makes the 20 that 22 + 20 + 22 needs. It reads as the same
   number as text.size.S and is deliberately not that token - the block only
   closes on 64 while this is exactly 10, so it must not move when the type
   scale does. */
const ADDRESS_SIZE = '10px';
const ADDRESS_LEADING = 1;
const ADDRESS_TOP = '22px';
/* Opened up, because 10px uppercase set at its default fit is tighter than
   the same face reads at 24: small caps need air between the letters to stay
   countable rather than becoming a grey bar. CSS puts this after the last
   letter too, so the block measures half a pixel wider than the letters
   actually run. */
const ADDRESS_TRACKING = '0.5px';

/* At 380 the three links are not one to a column: they run as a set from the
   left edge of column 3 to the right edge of column 4, drawn 13 apart. Not a step of
   the gap scale, because it is a word space between three words rather than a
   gutter between three fields. Closed by 30% and then 15% since, by choice: 13 to 8. */
const LINK_PACK_GAP = '8px';

/* From 775 up. Three fifths of the space Work and About had when each link was
   set to the right of its own column: a column step less the word About (65).
   That was the tightest pair, so every gap comes in by at least 40%. It still
   opens and closes with the window, and is even between every pair.

   Closed by another 30% and then 15% since. It stops at 8, the phone's own gap: any less
   and the three links read as one phrase. */
const LINK_GAP_775 = 'max(8px, calc(5.95vw - 23.8px))';
const LINK_GAP_1280 = 'max(8px, calc(2.975vw - 23.8px))';

/* The mark sits 16 from the window edge at all four widths. From 775 up that
   is the bar's own padding and it falls out; at 380 the bar pads 8, so the
   mark takes the other 8 itself rather than the bar moving off its drawn
   padding to suit one item. */
const MARK_INSET_S = '8px';

/* The mark turns to chrome, spins once round, then goes back to ink. The
   first showing comes just after the site opens, so a short visit sees it,
   and the clock runs from there: one every 30 seconds. */
const CHROME_FILE = '/images/logo-chrome-spin.mp4';
const CHROME_FIRST = 2000;
const CHROME_EVERY = 30000;
const CHROME_FADE = 0.4; /* seconds, at each end of the 11.4 second film */

/* A page with no hero has the bar covering whatever it starts with, and the
   bar is fixed, so the spacer gives that height back. It collapses to nothing
   on a page with a hero, where the film is meant to run underneath. */
const Spacer = styled.div`
  width: 100%;
`;

const Bar = styled.header`
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  z-index: 100;
  box-sizing: border-box;
  display: grid;
  /* minmax(0, 1fr), not 1fr: a plain 1fr track is free to grow past its share
     for content that does not fit, and a label wider than a column would pull
     the whole field out of true. */
  grid-template-columns: repeat(4, minmax(0, 1fr));
  column-gap: ${(props) => props.theme.layout.gap.tight};
  /* start, so each item can carry its own distance from the top of the bar,
     the way the board measures them. */
  align-items: start;
  height: ${BAR_HEIGHT};
  padding: 0 ${(props) => props.theme.layout.space.tight};
  background-color: ${(props) => props.theme.colors.white};

  @media (min-width: ${FROM_775}) {
    grid-template-columns: repeat(6, minmax(0, 1fr));
    column-gap: ${(props) => props.theme.layout.grid.gutter};
    padding: 0 ${(props) => props.theme.layout.space.snug};
  }

  @media (min-width: ${FROM_1280}) {
    grid-template-columns: repeat(12, minmax(0, 1fr));
  }
`;

const Item = styled.div`
  justify-self: start;
  min-width: 0;
  /* Flex, not block: a block wrapper inherits a line-height and adds leading
     around what it holds, which puts the links off their drawn offset. */
  display: flex;
  flex-direction: column;
`;

const MarkCell = styled(Item)`
  grid-column: 1;
  padding-top: ${MARK_TOP};
  padding-left: ${MARK_INSET_S};

  @media (min-width: ${FROM_775}) {
    padding-left: 0;
  }
`;

/* The address is drawn from 775 up. At 380 the bar has room for the mark and
   the links and nothing else. */
const AddressCell = styled(Item)`
  display: none;
  text-transform: uppercase;
  font-family: ${(props) => props.theme.layout.uiStack};
  /* Regular, not the Light the links are set in: at 10px a Light stroke thins
     out to grey next to 24px type in the same face, and the two read as
     different colours of ink rather than one bar. */
  font-weight: ${(props) => props.theme.layout.uiRegular};
  font-size: ${ADDRESS_SIZE};
  line-height: ${ADDRESS_LEADING};
  letter-spacing: ${ADDRESS_TRACKING};
  color: ${(props) => props.theme.colors.blk00};

  @media (min-width: ${FROM_775}) {
    display: block;
    grid-column: 2;
    padding-top: ${ADDRESS_TOP};
  }

  @media (min-width: ${FROM_1280}) {
    grid-column: 3;
  }
`;

/* The links are one grid item holding a flex row, not items loose in the
   bar's field: they pack to the right edge as a set, at every width. */
const LinkGroup = styled.div`
  /* Columns 2 to the end, not the 3-4 the drawing fills, because at 380 the
     set is already a shade wider than two columns: Geist as Google serves it
     draws wider than the cut the board was measured in, which is the same
     3.6% that put the links on 24 rather than the board's 26. Given the room
     it needs, the set sits to the right edge and finds its own left, so the
     three words keep their gap at any width instead of being squeezed into a
     box that is 11 short and running into each other by 320. */
  grid-column: 2 / -1;
  padding-top: ${ROW_TOP};
  display: flex;
  justify-content: flex-end;
  gap: ${LINK_PACK_GAP};

  @media (min-width: ${FROM_775}) {
    grid-column: 3 / -1;
    gap: ${LINK_GAP_775};
  }

  @media (min-width: ${FROM_1280}) {
    gap: ${LINK_GAP_1280};
    grid-column: 5 / -1;
  }
`;

const LinkCell = styled.div`
  display: flex;
  justify-content: flex-end;
  min-width: 0;
  /* No shrinking: the set is sized by its words, and a cell that gives ground
     pulls its word off the gap set between them. */
  flex-shrink: 0;
`;

/* The mark is a 181x65 vector drawn in white on nothing, so on this white bar
   it would be invisible as exported. invert flips it to black. It is a pure
   monochrome mark, so inverting is exact rather than approximate - there is
   no mid-tone to go muddy - and it leaves the asset as it came out of the
   drawing tool, white, which is what a dark bar would want.

   aspect-ratio matches the viewBox so the width is right from the first paint
   rather than after the file lands, which would otherwise shunt the row. */
const Mark = styled.img`
  display: block;
  height: ${MARK_HEIGHT};
  width: auto;
  aspect-ratio: 181 / 65;
  cursor: pointer;
  user-select: none;
  filter: invert(1);
`;

/* Holds the film on the drawn mark. */
const MarkStack = styled.div`
  position: relative;
  width: fit-content;
`;

/* The film is wider and taller than the mark, because a letter swinging
   toward you stands above and below the line. At rest the letters are 1583x565
   of its 1664x742, 41 in and 98 down, and these percentages lay them exactly
   over the drawn ones. It is on white, so it covers the mark
   while it shows, and clicks go through it. The brightness lifts the film's
   white from 253 to the bar's 255, or its box would show. */
const ChromeFilm = styled.video`
  position: absolute;
  left: -2.59%;
  top: -17.35%;
  width: 105.12%;
  height: 131.33%;
  max-width: none;
  object-fit: fill;
  pointer-events: none;
  filter: brightness(1.02);
  opacity: ${(props) => (props.$on ? 1 : 0)};
  transition: opacity ${CHROME_FADE}s ease;
`;

const ChromeMark = ({ onClick }) => {
  const filmRef = useRef(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    const show = () => {
      const film = filmRef.current;
      if (!film || still.matches || document.hidden) return;
      film.currentTime = 0;
      // A phone on low power refuses to play. The drawn mark simply stays.
      const started = film.play();
      if (started) started.then(() => setOn(true)).catch(() => setOn(false));
    };
    let first;
    let every;
    const start = () => {
      /* The film at the top of the page goes first. This one waits for it
         rather than sharing the line with it. */
      const hero = document.querySelector('[data-hero] video');
      if (hero && hero.readyState < 4 && !hero.error) {
        first = window.setTimeout(start, 500);
        return;
      }
      show();
      every = window.setInterval(show, CHROME_EVERY);
    };
    first = window.setTimeout(start, CHROME_FIRST);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(every);
    };
  }, []);

  /* Starts back to ink before the last frame, so it never stops on one. */
  const onTimeUpdate = (event) => {
    const { currentTime, duration } = event.currentTarget;
    if (duration && currentTime > duration - CHROME_FADE - 0.25) setOn(false);
  };

  return (
    <MarkStack>
      <Mark
        src="/images/logo-mhzdesignoffice.svg"
        alt="MHZ Design Office"
        onClick={onClick}
      />
      <ChromeFilm
        ref={filmRef}
        src={CHROME_FILE}
        muted
        playsInline
        preload="none"
        aria-hidden="true"
        tabIndex={-1}
        $on={on}
        onTimeUpdate={onTimeUpdate}
        onEnded={() => setOn(false)}
      />
    </MarkStack>
  );
};

const Link = styled.button`
  appearance: none;
  background: none;
  border: 0;
  padding: 0;
  margin: 0;
  cursor: pointer;
  font-family: ${(props) => props.theme.layout.uiStack};
  font-weight: ${(props) => props.theme.layout.uiLight};
  color: ${(props) => props.theme.colors.blk00};
  white-space: nowrap;
  line-height: ${LINE_BOX};
  font-size: ${LINK_SIZE};
  transition: opacity 0.2s ease;

  &:hover {
    opacity: 0.6;
  }
`;

export const BlockMenuBar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const barRef = useRef(null);
  const spacerRef = useRef(null);

  useEffect(() => {
    const bar = barRef.current;
    const spacer = spacerRef.current;
    if (!bar || !spacer) return undefined;

    const measure = () => {
      const hero = document.querySelector('[data-hero]');
      spacer.style.height = hero ? '0px' : `${bar.offsetHeight}px`;
    };

    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [location.pathname]);

  return (
    <>
      <Bar ref={barRef}>
        <MarkCell>
          <ChromeMark onClick={() => navigate('/')} />
        </MarkCell>

        <AddressCell>
          <div>mhzdesignoffice</div>
          <div>Los Angeles</div>
        </AddressCell>

        <LinkGroup>
          <LinkCell>
            <Link onClick={() => navigate('/work')}>Work</Link>
          </LinkCell>
          <LinkCell>
            <Link onClick={() => navigate('/About')}>About</Link>
          </LinkCell>
          <LinkCell>
            <Link onClick={openHiChat} aria-haspopup="dialog">Let’s talk</Link>
          </LinkCell>
        </LinkGroup>
      </Bar>
      <Spacer ref={spacerRef} aria-hidden="true" />
    </>
  );
};

export default BlockMenuBar;

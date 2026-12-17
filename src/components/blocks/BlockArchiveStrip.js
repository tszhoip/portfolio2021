import React, { useEffect, useRef } from 'react';
import styled from 'styled-components';
import archive from '../../data/archive';

/**
 * BlockArchiveStrip - older work, still in rotation.
 *
 * A row that drifts left for as long as the page is open, and that you can
 * take hold of and push. No arrows and no dots: the row itself is the
 * control, the way a shelf is. The wall above is where you choose something;
 * this is what you walk past on the way out, and can stop to look through.
 *
 * It moves by scrolling, not by animating.
 * --------------------------------------
 * The row used to be a CSS transform animation, which is the better way to
 * do it right up until you want to drag it - at which point the animation
 * and your hand are both trying to set the same transform, and keeping them
 * in step means reading matrices back out of the computed style and working
 * out a new animation-delay on every release.
 *
 * So the frame is a scroll container instead, and the drift is a scroll
 * position moved a little each frame. Then dragging is not a feature bolted
 * on: it is the scroll container doing what it already does. Trackpad swipe,
 * touch swipe and their momentum all arrive free and feel native, because
 * they ARE native - the only thing written by hand is the mouse drag, which
 * is the one gesture a scroll container does not come with.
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

/* Pixels a second. Slow enough to read as drift rather than as something
   playing at you.

   It is now genuinely pixels a second at every size. Under the animation
   this was a duration, so the row crossed one lap in N seconds whatever a
   lap measured, and the narrow breakpoints - shorter cells, shorter lap -
   quietly drifted slower. Moving a scroll position by hand means the speed
   is the speed everywhere. */
const SPEED = 40;

/* How long the row waits after you touch it before taking over again.
   Shorter and it fights the tail of a trackpad fling - every frame it
   writes a scroll position is a frame of your momentum thrown away. Longer
   and it feels like it has stopped for good. */
const IDLE = 900;

/* The cell and the band. Everything in PLACEMENT is a share of these two,
   so this pair is the only place the whole row is resized.

   They are not free numbers: the widest slot has to fit the cell, and the
   band has to stand taller than the tallest slot by enough for the centre
   lane to have somewhere to drop to. Shrink the band towards the tallest
   slot and the two lanes creep into line, which is the weave gone. */
const CELL = { wide: 768, mid: 480, small: 300 };
const TRACK = { wide: 900, mid: 580, small: 380 };

/* The narrow sizes stopped scaling with the wide one here. Carried up in
   proportion the cell would be 380px on a 375px phone - wider than the
   screen it sits on - so below the top breakpoint the cell is set to what
   a phone can hold and the band follows it at the same 0.64 ratio. The
   shares in PLACEMENT do the rest, which is the point of keeping them
   shares: the row is laid out the same way at every size, just smaller. */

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
 * 480-720 across and 480-720 down - divided by the cell and the band to get
 * back to shares. Read them as the pixels they were chosen as.
 *
 *     width   62.5%  78.1%  93.8%         ->  480  600  720
 *     height  53.3%  61.0%  69.6%  80.0%  ->  480  549  626  720
 *
 * Across and down now run the same 480-720, which is what lets a slot be
 * landscape, square or portrait instead of leaning one way: 720x549,
 * 480x480, 600x720, 480x480, 720x549, 600x626. The shape of a slot is a
 * choice again rather than a consequence of the band being taller than the
 * cell is wide.
 *
 * The band is 900 to the cell's 768, so it is no longer taller than the
 * window - the whole row can be seen at once again, which the last size
 * could not manage. Six cells of real pictures, about two of them across a
 * 1500px window.
 *
 * Changing these numbers alone will not resize the row: they are shares,
 * so they only say how much of the cell and the band a slot takes. The
 * pixels live in CELL and TRACK above. */
const PLACEMENT = [
  { lane: 'top',    width: '93.8%', height: '61.0%' },
  { lane: 'top',    width: '62.5%', height: '53.3%' },
  { lane: 'centre', width: '78.1%', height: '80.0%' },
  { lane: 'top',    width: '62.5%', height: '53.3%' },
  { lane: 'top',    width: '93.8%', height: '61.0%' },
  { lane: 'centre', width: '78.1%', height: '69.6%' },
];

const placementFor = (index) => PLACEMENT[index % PLACEMENT.length];

const Frame = styled.div`
  width: 100%;

  /* The row is wider than the page by design. auto across, hidden down: the
     width is the row's own business and the page keeps its own scrollbar
     out of it. */
  overflow-x: auto;
  overflow-y: hidden;

  /* No scrollbar. It would be the only one on the site, it would sit under
     the captions, and on a row that moves by itself a bar sliding along
     narrates the thing instead of letting it drift. The gesture is the
     interface; the handle is not needed. Three spellings for three engines,
     all of them still required. */
  scrollbar-width: none;
  -ms-overflow-style: none;
  &::-webkit-scrollbar {
    display: none;
  }

  /* Say it can be taken hold of. The row drifts whether or not anyone
     touches it, so without this there is nothing to suggest that it can be
     pushed - and a thing you can drag that does not look draggable may as
     well not be draggable. */
  cursor: grab;
  &[data-dragging='true'] {
    cursor: grabbing;
    /* Dragging across pictures and words would otherwise select them, and
       you would finish the gesture holding a block of highlighted text. */
    user-select: none;
  }

  /* Stop a horizontal fling at the end of the row from being handed to the
     page behind it - on a trackpad that is the browser's back gesture, and
     leaving the site is a steep price for pushing a shelf too hard. */
  overscroll-behavior-x: contain;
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
`;

const Cell = styled.div`
  flex: 0 0 auto;
  width: ${CELL.small}px;
  height: 100%;
  display: flex;
  /* Only the horizontal job: hold the group in the middle of the cell so the
     leftover width falls evenly either side of the picture. The vertical job
     belongs to the group, which is where the lane lives.

     justify-content, not align-items. This is a row, so align-items would
     centre the group top to bottom - which looks like nothing at all, since
     the group already stands the full height - and leave it pinned to the
     left, with every picture's left edge on the same line and all the air
     piled up on the right. That is the grid look this layout is for
     avoiding, and it is invisible until you measure it. */
  justify-content: center;

  @media (min-width: ${(props) => props.theme.breakpoints[0]}) {
    width: ${CELL.mid}px;
  }

  @media (min-width: ${(props) => props.theme.breakpoints[2]}) {
    width: ${CELL.wide}px;
  }
`;

/* Picture and words travel together: this is what the lane positions, and it
   is the slot's width rather than the cell's so the caption lines up with the
   left edge of the picture above it, the way the labels do on the wall.
   Centring the caption under the picture instead would be the only centred
   type on the site.

   It stands the full height of the band for two reasons. It is what the
   slot's percentage height is a percentage OF - against an auto-height
   parent a percentage has nothing to measure against and the slot collapses
   onto the picture, which is exactly what happened the first time this
   wrapper went in. And it is what gives the lane room to work: top hangs the
   pair from the top of the band, centre floats it, caption included, the way
   the reference does it. */
const Group = styled.div`
  width: ${(props) => props.$width};
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: ${(props) => (props.$lane === 'centre' ? 'center' : 'flex-start')};
`;

/* The slot is a fixed box: the group's full width and a set share of the
   band. The picture is contained inside it, so the slot is the same size
   whatever lands in it and the row cannot jump as images arrive. */
const Slot = styled.div`
  width: 100%;
  height: ${(props) => props.$height};
  /* A flex child will shrink below its stated height to make room for the
     caption; this is the slot holding the size it was given. */
  flex: 0 0 auto;
`;

/* The site's small type, the same setting as the card labels on the wall and
   every line in the footer: Geist Regular at 10, set solid, tracked half a
   pixel. One size of small, everywhere. */
const Caption = styled.div`
  margin-top: ${GAP}px;
  font-family: ${(props) => props.theme.layout.uiStack};
  font-weight: ${(props) => props.theme.layout.uiRegular};
  font-size: 10px;
  line-height: 1;
  letter-spacing: 0.5px;
  color: #000000;
`;

const Title = styled.div`
  text-transform: uppercase;
`;

/* Held open even when there is nothing in it, so a piece with no second line
   does not sit a line shorter than its neighbours and knock the row about.
   The same reason the wall's cards do it. */
const Subtitle = styled.div`
  min-height: 10px;
  margin-top: 4px;
`;

const Shot = styled.img`
  display: block;
  width: 100%;
  height: 100%;
  /* contain, not cover. Cover would crop every picture to the slot and
     hand back the uniform ribbon this layout exists to avoid; contain lets
     a tall picture stay narrow and leave air beside it. */
  object-fit: contain;
  /* Bottom, not centre, and this is the line that puts the caption where it
     belongs. The slot is a fixed box and the picture is contained inside it,
     so a landscape picture in a square slot leaves a band of empty slot
     under it - about 96px on a 480 slot - and a caption measured from the
     slot's edge ends up adrift that far below the picture, with the margin
     on top of that. Sitting the picture on the floor of its slot closes
     that gap to the margin alone, whatever shape turns up.

     It also buys the row a baseline. The slot's foot is fixed per
     placement, so every picture in a lane now rests on the same line and
     only their tops vary - which is why the reference does it this way. The
     leftover room moves above the picture, where it reads as air rather
     than as a mistake.

     Left, for the same reason, and this is where we part from the
     reference. It centres horizontally - 50% 100% - and can afford to,
     because every one of its boxes is cut to its own picture's ratio, so
     there is no spare width inside a box to centre within. These slots are
     a few fixed shapes shared by whatever lands in them, so a portrait
     picture in a square slot does have spare width - about 48px a side -
     and centring it leaves the caption, which starts at the slot's edge,
     hanging out to the left of the picture it belongs to. Pinning the
     picture to the slot's left edge puts the two on one line. The spare
     width goes to the right, and the scatter is unharmed: it never came
     from inside the slot, it comes from the slot sitting centred in a
     wider cell. */
  object-position: 0% 100%;
  /* Held back a touch, like the cards on the wall above, so the row sits
     behind the current work rather than competing with it. */
  opacity: 0.9;
  /* A picture is draggable to the browser by default - press and move and
     you lift a ghost of it out of the page and into the next tab. On a row
     whose whole gesture is press and move, that is the gesture broken. The
     img also carries draggable="false", because WebKit wants the attribute
     and everyone else wants the property. */
  -webkit-user-drag: none;
  user-select: none;
`;

export const BlockArchiveStrip = ({ images = archive }) => {
  const frameRef = useRef(null);

  /* Everything the loop needs, in one box that survives a frame without
     causing a render. A drag updates sixty times a second; putting any of
     this in state would re-render twenty cells on every one of them. */
  const live = useRef({ lap: 0, at: 0, dragging: false, from: 0, held: 0, until: 0 });

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return undefined;

    /* A lap is one copy of the list, measured rather than worked out. The
       cell width changes at two breakpoints and the row's length changes
       every time a picture is added to the folder, so the only number that
       is reliably right is the one the browser is already holding.

       Half the track plus half a gap, which is not fussiness. Twenty cells
       carry nineteen gaps between them, not twenty - there is no gap after
       the last one - so half the track is half a gap short of one copy, and
       wrapping there drops the row 8px sideways every lap. The old
       animation travelled -50% and had the same 8px in it, which is small
       enough to have gone unnoticed and real enough to have been there. A
       lap is the cells and their gaps: (20c + 19g + g) / 2 = 10c + 10g. */
    const measure = () => {
      live.current.lap = (frame.scrollWidth + GAP) / 2;
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(frame);

    /* Scroll position wrapped into the first copy. Either copy shows the
       same pictures, so landing back at the same point in the other one is
       invisible - that is the whole reason the list is rendered twice. */
    const wrap = (x) => {
      const { lap } = live.current;
      if (!lap) return x;
      return ((x % lap) + lap) % lap;
    };

    /* Read once, not per frame: this object updates itself. */
    const still = window.matchMedia('(prefers-reduced-motion: reduce)');

    let raf = 0;
    let last = 0;

    const tick = (now) => {
      raf = window.requestAnimationFrame(tick);
      const step = last ? Math.min(now - last, 100) : 0;
      last = now;
      const s = live.current;

      /* Hands off while a hand is on it, for a moment after, and for anyone
         who has asked the system for less motion. A row that never stops
         pulls the eye off whatever is being read, and for some people is
         enough to cause nausea - so it stands still, and every picture is
         still there to be pushed through by hand.

         Following the real scroll position while idle is what makes the
         handover seamless in both directions: when the row takes over again
         it carries on from wherever it was left, not from wherever it would
         have got to. */
      if (s.dragging || now < s.until || still.matches) {
        s.at = frame.scrollLeft;
        return;
      }

      s.at = wrap(s.at + (SPEED * step) / 1000);
      frame.scrollLeft = s.at;
    };
    raf = window.requestAnimationFrame(tick);

    /* The browser clamps scrollLeft at nought, so a fling to the right ends
       at the start of the row and stops dead. One copy along is the same
       picture in the same place, so stepping there turns the wall into more
       row. Only while someone is actually pushing: during the drift the row
       passes through nought every lap and must not be bounced out of it. */
    const onScroll = () => {
      const s = live.current;
      if (s.dragging || !s.lap || performance.now() >= s.until) return;
      if (frame.scrollLeft < 1) frame.scrollLeft = s.lap - 1;
    };

    /* Anything the browser is already scrolling for us - trackpad, mouse
       wheel, touch - needs no help, only room. */
    const onIntent = () => {
      live.current.until = performance.now() + IDLE;
    };

    /* Mouse only. On touch the browser pans the container itself, with
       momentum no hand-written drag will match, and it announces the
       takeover by cancelling the pointer mid-gesture - so the two would
       trade the row back and forth for the first few pixels of every swipe.
       The mouse is the one pointer a scroll container ignores, and the only
       one this needs to handle. */
    const onDown = (event) => {
      if (event.pointerType !== 'mouse' || event.button !== 0) return;
      const s = live.current;
      s.dragging = true;
      s.from = event.clientX;
      s.held = frame.scrollLeft;
      s.until = performance.now() + IDLE;
      frame.dataset.dragging = 'true';
      /* Keeps the gesture even when the cursor leaves the row, which on a
         row this tall it will. Without it the drag dies the moment you
         cross the edge, mid-throw. */
      frame.setPointerCapture(event.pointerId);
    };

    const onMove = (event) => {
      const s = live.current;
      if (!s.dragging) return;
      event.preventDefault();
      /* Minus: the row follows the hand. Dragging left has to send the row
         left, which means scrolling further in. */
      s.at = wrap(s.held - (event.clientX - s.from));
      frame.scrollLeft = s.at;
    };

    const onUp = (event) => {
      const s = live.current;
      if (!s.dragging) return;
      s.dragging = false;
      s.until = performance.now() + IDLE;
      delete frame.dataset.dragging;
      if (frame.hasPointerCapture(event.pointerId)) {
        frame.releasePointerCapture(event.pointerId);
      }
    };

    frame.addEventListener('scroll', onScroll, { passive: true });
    frame.addEventListener('wheel', onIntent, { passive: true });
    frame.addEventListener('touchstart', onIntent, { passive: true });
    frame.addEventListener('pointerdown', onDown);
    frame.addEventListener('pointermove', onMove);
    frame.addEventListener('pointerup', onUp);
    frame.addEventListener('pointercancel', onUp);

    return () => {
      window.cancelAnimationFrame(raf);
      observer.disconnect();
      frame.removeEventListener('scroll', onScroll);
      frame.removeEventListener('wheel', onIntent);
      frame.removeEventListener('touchstart', onIntent);
      frame.removeEventListener('pointerdown', onDown);
      frame.removeEventListener('pointermove', onMove);
      frame.removeEventListener('pointerup', onUp);
      frame.removeEventListener('pointercancel', onUp);
    };
  }, [images.length]);

  /* Nothing in the folder, nothing on the page. An empty band under a
     heading says the site is broken; saying nothing says there is nothing
     here yet, which is true. */
  if (!images.length) return null;

  const run = (keySuffix, hidden) =>
    images.map((image, index) => {
      const at = placementFor(index);
      return (
        <Cell key={`${image.src}${keySuffix}`} aria-hidden={hidden}>
          <Group $width={at.width} $lane={at.lane}>
            <Slot $height={at.height}>
              <Shot
                src={image.src}
                alt=""
                width={image.width}
                height={image.height}
                loading="lazy"
                draggable="false"
              />
            </Slot>
            {/* No words, no caption - an empty label under a picture reads
                as something that failed to load. The words come from
                archive.csv; a picture with no row in the sheet simply goes
                without. */}
            {(image.title || image.subtitle) && (
              <Caption>
                <Title>{image.title}</Title>
                <Subtitle>{image.subtitle}</Subtitle>
              </Caption>
            )}
          </Group>
        </Cell>
      );
    });

  /* Twice. The row wraps after exactly one copy's width, so the picture it
     wraps to is the one already in that place and the row is never seen to
     end - in either direction, which is what lets it be dragged backwards.
     The second copy is hidden from screen readers: it is the same pictures
     again. */
  return (
    <Frame ref={frameRef}>
      <Track>
        {run('', undefined)}
        {run('-again', 'true')}
      </Track>
    </Frame>
  );
};

export default BlockArchiveStrip;

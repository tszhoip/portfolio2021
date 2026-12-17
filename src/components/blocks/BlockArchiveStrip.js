import React, { useMemo } from 'react';
import styled, { keyframes } from 'styled-components';
import archive from '../../data/archive';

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
 * Two fixes found while it was a scroll container are kept, because both
 * were wrong here before that and would have gone back to being wrong: the
 * distance it travels, and the speed being a real speed at every size. See
 * SPEED and the keyframes below.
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
 *
 * The order is shuffled on every load, which is the whole reason the sizes
 * are read off position rather than off the picture. The shapes stay put -
 * the same six slots in the same beat, every time - and only which picture
 * stands in which slot changes. So the row is composed and never the same
 * twice, and an archive of thirty pieces does not spend its life showing
 * the first six to anyone who does not wait.
 */

const GAP = 16;

/* Pixels a second, and genuinely pixels a second at every size.

   The first version of this was a single duration, which is not the same
   thing: the row crossed one lap in N seconds whatever a lap measured, so
   the narrow breakpoints - smaller cells, shorter lap - quietly drifted
   slower than the wide one. The duration is now worked out per breakpoint
   from the lap it actually has to cross, which is three numbers instead of
   one and the only way a speed stays a speed.

   Was 40, which read as careful; at 52 it reads as moving. Slow enough
   still to be drift rather than something playing at you. */
const SPEED = 52;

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

/* One lap, and the distance is the fiddly part.
 *
 * The list is rendered twice, so travelling exactly one copy's width puts
 * the second copy where the first began and the seam cannot be seen. The
 * obvious way to write that is -50%, and -50% is wrong.
 *
 * Twenty cells carry nineteen gaps, not twenty: there is no gap after the
 * last one. So half the track is half a gap short of one copy, and the row
 * steps 8px sideways at every wrap. Small enough that it went unnoticed
 * here for eight commits, and real enough to have been there the whole
 * time. Half the track plus half a gap is one copy exactly:
 *
 *     track = 2n*cell + (2n-1)*gap
 *     lap   = n*cell + n*gap = track/2 + gap/2
 *
 * As a calc it needs no measuring and holds at every breakpoint and every
 * number of pictures, which is what keeps this a stylesheet rather than a
 * resize observer. */
const slide = keyframes`
  from { transform: translate3d(0, 0, 0); }
  to   { transform: translate3d(calc(-50% - ${GAP / 2}px), 0, 0); }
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

  /* linear, not eased: an eased marquee speeds up and slows down every lap,
     which turns a drift into a pulse. */
  animation-name: ${slide};
  animation-timing-function: linear;
  animation-iteration-count: infinite;

  /* The duration is the only part that changes with the screen, because the
     lap does. Three durations for three cell widths is what makes SPEED a
     speed rather than a wish - see the note on it. */
  animation-duration: ${(props) => props.$small}s;

  @media (min-width: ${(props) => props.theme.breakpoints[0]}) {
    height: ${TRACK.mid}px;
    animation-duration: ${(props) => props.$mid}s;
  }

  @media (min-width: ${(props) => props.theme.breakpoints[2]}) {
    height: ${TRACK.wide}px;
    animation-duration: ${(props) => props.$wide}s;
  }

  /* A row that never stops is a real problem for some people - it pulls the
     eye off whatever they are reading, and for a few it is enough to cause
     nausea. If the system asks for less motion the row stands still, and
     everything is still there to look at.

     Standing still now means standing still: with the drag gone there is no
     way to reach the pictures past the right-hand edge. The first six are
     a fair showing, and the shuffle means they are different six every
     time - which is a better answer for these readers than it was, and
     still not as good as being able to move it. */
  @media (prefers-reduced-motion: reduce) {
    animation: none;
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
  /* A new order every time the page is loaded.
   *
   * Fisher-Yates on a copy, never on the array itself: `images` defaults to
   * the shared module export, and shuffling that in place would reorder the
   * archive for the /archive page too - which wants to stay in the numbered
   * order the folder is in.
   *
   * useMemo, so the order is drawn once a mount rather than once a render.
   * Without it every re-render on the page - a hover on the wall above, a
   * resize - would deal a new hand and the row would jump.
   *
   * Both copies walk this one array, so the second is still the first again
   * and the seam holds. Shuffling them separately would be a visible break
   * at the wrap, which is the one place the row cannot afford one. */
  const order = useMemo(() => {
    const deck = [...images];
    for (let i = deck.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    return deck;
  }, [images]);

  /* One lap, per breakpoint, in seconds. A lap is the cells and their gaps -
     the pictures are all different sizes and none of them is the measure.

     The floor is there for a short archive: three pictures on a phone is a
     1000px lap, which at this speed would be over in 19 seconds and read as
     a slideshow rather than a shelf. */
  const lap = (cell) => Math.max(20, Math.round((order.length * (cell + GAP)) / SPEED));

  /* Nothing in the folder, nothing on the page. An empty band under a
     heading says the site is broken; saying nothing says there is nothing
     here yet, which is true. */
  if (!images.length) return null;

  const run = (keySuffix, hidden) =>
    order.map((image, index) => {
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

  /* Twice. The animation travels exactly one copy's width, so the row is
     never seen to end. The second copy is hidden from screen readers: it is
     the same pictures again. */
  return (
    <Frame>
      <Track
        $small={lap(CELL.small)}
        $mid={lap(CELL.mid)}
        $wide={lap(CELL.wide)}
      >
        {run('', undefined)}
        {run('-again', 'true')}
      </Track>
    </Frame>
  );
};

export default BlockArchiveStrip;

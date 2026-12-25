import React from 'react';
import styled from 'styled-components';
import { BlockThumb } from '../component/Block';
import { Page } from '../components/layout/Page';
import { Section } from '../components/layout/Section';
import { BlockHero } from '../components/blocks/BlockHero';
import { BlockB } from '../components/blocks/BlockB';
import { BlockArchiveStrip } from '../components/blocks/BlockArchiveStrip';
import {
  FIELDS,
  placementsFor,
  ratiosFor,
  ordersFor,
  ROW_GAP,
  ROW_GAP_UNIT,
  WALL_GUTTER,
} from '../components/layout/wall';
import { wallOrder } from '../components/layout/wallOrder';

/* The studio blurb. Every claim here is one the site itself can stand behind:
   the city comes from the page's own description, who leads it is the
   studio's own wording, the names are projects in /work. Deliberately absent are a founding year, an award
   count, press features and a team size - those are the studio's to state,
   not this file's to invent. */
const BLURB = [
  'MHZ Design Office is a brand design studio in Los Angeles, led by Michelle and Tsz. We build identities and the systems that hold them together, so a brand still reads as itself in the hands that run it next.',
  'Most of the work is for companies making physical things: Canoo, Coco Robotics, Persona Robotics, lululemon, Nike, Aboard. Brand and system are one job here, and the system outlasts the launch.',
];

/* Lighter copies of hero-placeholder.mp4, whole and with the middle cut out
   for a phone. The two pictures are their first frames, and public/index.html
   shows them before any of this has loaded: a new film needs all four. */
const HERO = {
  video: '/images/hero-web.mp4',
  poster: '/images/hero-web-poster.jpg',
  upright: '/images/hero-web-phone.mp4',
  uprightPoster: '/images/hero-web-phone-poster.jpg',
};

/* The wall.
 *
 * Two up until 1400, which covers every phone and tablet, then twelve
 * columns. Left, not centred: the wall rarely divides evenly, and a centred
 * short row floats its last card into the middle of the page where it lines
 * up with nothing. Grid is left-packed by default, so this comes free. */
/* The archive band. The label takes the page gutter so it lines up with
   everything else that is set in type; the row below it does not, because
   it is meant to run past the edge.

   The space on either side of it is 30% more than it was drawn: 32 to 42 over
   the label, and 64 to 83 from the row to the footer's headline. The footer
   brings 32 of that itself on every page, so the rest is given here and the
   other pages keep their footer as it is. BAND_CHROME in BlockArchiveStrip
   counts both of these. */
const ArchiveBand = styled.div`
  padding-top: calc(${(props) => props.theme.layout.space.loose} * 1.3);
  padding-bottom: calc(${(props) => props.theme.layout.space.loose} * 1.6);
`;

/* The label is the only thing in this band that is set in type, so it is the
   only thing that has to agree with the rest of the page.

   It takes the page cap and the gutter, the same pair <Section> gives every
   other band - because the band around it bleeds, and without this the label
   would sit 16px from the edge of the window while the wall directly above
   it stops at 2000px centred. On a 1440 screen those are the same line and
   nothing shows; past 2000 they part by half the overflow, and on a 2560
   display the label ends up 264px to the left of everything it labels.
   box-sizing so the gutter comes out of the cap rather than being added to
   it, which is how Section's inner does it.

   The row below keeps bleeding. That is the arrangement the reference uses
   too: its heading sits in the capped container and its strip runs out past
   the right-hand edge of it. */
const ArchiveLabel = styled.div`
  box-sizing: border-box;
  max-width: ${(props) => props.theme.maxWidth};
  margin-left: auto;
  margin-right: auto;
  font-family: ${(props) => props.theme.layout.uiStack};
  font-weight: ${(props) => props.theme.layout.uiRegular};
  font-size: 10px;
  line-height: 1;
  letter-spacing: 0.5px;
  text-transform: uppercase;
  color: ${(props) => props.theme.colors.blk00};
  padding: 0 ${(props) => props.theme.layout.space.snug};
  margin-bottom: ${(props) => props.theme.layout.space.snug};
`;

/* The field, at each of its three widths. Written off the FIELDS table
   rather than typed out here, so the wall and its placements cannot disagree
   about how many columns there are - which they would, silently, the first
   time one of them was edited and the other was not.

   minmax(0, 1fr), not 1fr: a plain 1fr track is free to grow past its share
   for content that does not fit, and one oversized picture would pull the
   whole field out of true. Same reason the menu and the footer write it that
   way. */
const field = () =>
  FIELDS.map(({ columns, from }) => {
    const track = `grid-template-columns: repeat(${columns}, minmax(0, 1fr));`;
    return from ? `@media (min-width: ${from}) { ${track} }` : track;
  }).join('\n  ');

const Wall = styled.div`
  display: grid;

  /* Rows breathe, columns do not. 4px between cards in a row keeps them
     reading as one row; 32 to 128 between rows, by band, is what separates
     one row from the next, so the eye never has to work out which band a card
     belongs to. Eight to one at the tightest, thirty-two to one at the widest
     - the steps are in layout/wall.js, and they are the same four as the
     clearance below.

     The 4 is the wall's own, set in layout/wall.js, and a quarter of what the
     menu and the footer put between their columns. That costs less alignment
     than it sounds like - under 11px at the twelfth column - and the reason
     is written there. */
  column-gap: ${WALL_GUTTER};
  ${ROW_GAP.map(({ from, step }) => {
    const rule = `row-gap: calc(${ROW_GAP_UNIT} * ${step});`;
    return from ? `@media (min-width: ${from}) { ${rule} }` : rule;
  }).join('\n  ')}

  /* start, not the stretch a grid does by default, and it is the whole of the
     vertical rule: every card in a row hangs from that row's top line and
     keeps its own shape, so a shorter card is shorter at the bottom.
     Stretching instead would make every card in a row the same height and
     throw away the ratio the placement table just chose for it. */
  align-items: start;

  ${field()}
`;

/* One cell, placed once per field.
 *
 * Every field writes both properties, even where it is only restating the
 * default. A field that set one and left the next one silent would carry its
 * value upward into a band that never asked for it, and the bug would show
 * on a laptop and nowhere else - the hardest kind to see, because the two
 * states are never on screen together.
 *
 * Vertical alignment is not among them. It is set once on the grid, for
 * every card at every width, so the wall cannot grow a card that sits low
 * because one placement asked and the rest did not.
 *
 * order is how the phone promotes a different card to its full-width slot.
 * It moves the box without moving the element, so the DOM stays in the order
 * data/projects.js gives and the tab key still walks the wall the way the
 * wide field reads.
 *
 * The card inside is always 100% of its cell, so nothing below here has to
 * know the window width. */
const place = (at, order) => `
    grid-column: ${at.start} / span ${at.span};
    order: ${order};
  `;

const Cell = styled.div`
  min-width: 0;

  ${(props) =>
    FIELDS.map(({ from }, band) => {
      const rules = place(props.$at[band], props.$order[band]);
      return from ? `@media (min-width: ${from}) { ${rules} }` : rules;
    }).join('\n  ')}
`;

/* The statement band is as tall as the statement, plus the clearance below.
   The white carries on through that padding rather than stopping at the last
   line, so the rest is part of the band and not a gap above the wall.

   THE CLEARANCE, AND WHY IT IS NO LONGER A SCREEN FRACTION

   It was 25dvh - a quarter of the window - and that made it the only vertical
   space on this page that answered the window rather than the page. The wall
   below it is on 128 between rows at every size, so the two drifted against
   each other: on a 700-tall laptop the gap before the wall measured 207
   against a 128 row gap, and on a 1200-tall monitor 332 against the same 128.
   The same page read as two different compositions depending on how tall
   somebody's browser happened to be, which is not a decision anyone made.

   Four steps of the loose token instead, one per band, so it grows with the
   WIDTH of the page like everything else here:

       below 900     32
       900  (M)      64
       1400 (L)      96
       1800 (XL)    128

   These are the WHOLE gap, not a part of it. A <Section> that does not bleed
   carries 32 of its own above and below (the rhythm, in layout/Section.js),
   so for one pass these numbers were landing on screen as 64/96/128/160 -
   the set, plus a number from another file that nobody reading this one
   would see. The wall's section gives up its top padding just below, which
   leaves exactly one place on the page that decides how far the statement
   stands from the wall.

   These are also, exactly, the wall's row gaps - same token, same four steps
   - so stepping into the wall is worth one row break at every width rather
   than at one lucky width. The page has one vertical interval and spends it
   twice. If one of the two ever moves, the other was probably meant to. */
const CLEARANCE = (steps) => (props) =>
  `calc(${props.theme.layout.space.loose} * ${steps})`;



/* The wall's own band, with both of the rhythm's edges taken off.
 *
 * <Section> gives a non-bleeding band 32 above and below, and the wall wants
 * neither. Above, because the statement band's clearance is already the whole
 * gap and a second number from another file would only make it harder to read
 * off. Below, because the wall ends on its own last row and the archive strip
 * starts on its own label - two things with their own spacing, and a third
 * number between them that belonged to neither.
 *
 * Not changed on <Section> itself, where every other section on the site
 * still wants its flat 32.
 *
 * `&&` rather than a single class: Section passes className down to its own
 * styled element, and two classes beat the one the rhythm is written in
 * whatever order the sheet ends up in. Without it this rule wins or loses by
 * injection order, which is not a thing to leave to chance. */
const WallSection = styled(Section)`
  && {
    padding-top: 0;
    padding-bottom: 0;
  }
`;

const StatementBand = styled.div`
  width: 100%;
  background-color: ${(props) => props.theme.colors.white};
  padding-bottom: ${CLEARANCE(1)};

  @media (min-width: ${(props) => props.theme.breakpoints.M}) {
    padding-bottom: ${CLEARANCE(2)};
  }

  @media (min-width: ${(props) => props.theme.breakpoints.L}) {
    padding-bottom: ${CLEARANCE(3)};
  }

  @media (min-width: ${(props) => props.theme.breakpoints.XL}) {
    padding-bottom: ${CLEARANCE(4)};
  }
`;

/**
 * Home - the hero, the statement, then the thumbnail wall.
 *
 * The first two bands bleed: each carries a colour or a film that has to meet
 * the edges of the screen. The wall does not. It takes the section gutter, so
 * the cards sit in from the edge and apart from each other, and the grid reads
 * as a grid rather than as one unbroken sheet of image.
 *
 * Every card is given its width here rather than through BlockThumb's
 * defaultProps. Those are set on the shared component at render time, so Work
 * sets them too and whichever page rendered last wins - which is survivable
 * while both pages want a plain half, and not once this one wants a half that
 * has had a gutter taken out of it.
 */

function Home() {
  return (
    <Page>
      <Section bleed>
        <BlockHero {...HERO} />
      </Section>

      {/* The statement stands on its own band rather than sitting over the
          film: white between a black hero and the wall, and the only place on
          this page the eye gets to rest. */}
      <Section bleed>
        <StatementBand>
          <BlockB lines={BLURB} tone="light" measure="wide" collapse />
        </StatementBand>
      </Section>

      <WallSection>
        <Wall>
          {/* A new order each visit, in the same frames */}
          {wallOrder().map((project, index) => {
            return (
            <Cell key={project.id} $at={placementsFor(index)} $order={ordersFor(index)}>
              <BlockThumb
                width="100%"
                ratio={ratiosFor(index)}
                locked={project.locked}
                img={project.thumbnail}
                imgHover={project.thumbnailHover}
                imgPoster={project.thumbnailPoster}
                to={project.route}
                title={project.title}
                name={project.name}
                kind={project.kind}
              />
            </Cell>
            );
          })}
        </Wall>
      </WallSection>

      {/* Older work, still in rotation. Bleed, because a row that drifts
          needs to run off both edges - stopped inside the gutter it reads
          as a thing that has got stuck rather than one passing through.
          Last on the page on purpose: the nine above are what the studio
          is asking to be judged on, and this is the back catalogue. */}
      <Section bleed>
        <ArchiveBand>
          <ArchiveLabel>Archive</ArchiveLabel>
          <BlockArchiveStrip />
        </ArchiveBand>
      </Section>
    </Page>
  );
}

export default Home;

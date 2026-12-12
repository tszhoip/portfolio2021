import React from 'react';
import styled from 'styled-components';
import { BlockThumb } from '../component/Block';
import { Container } from '../component/Core';
import { Page } from '../components/layout/Page';
import { Section } from '../components/layout/Section';
import { BlockHero } from '../components/blocks/BlockHero';
import { BlockB } from '../components/blocks/BlockB';
import { base } from '../theme';
import projects from '../data/projects';

/* The studio blurb. Every claim here is one the site itself can stand behind:
   the city comes from the page's own description, who leads it is the
   studio's own wording, the names are projects in /work. Deliberately absent are a founding year, an award
   count, press features and a team size - those are the studio's to state,
   not this file's to invent. */
const BLURB = [
  'MHZ Design Office is a brand design studio in Los Angeles, led by M. Han and Tsz. We build identities and the systems that hold them together, so a brand still reads as itself in the hands that run it next.',
  'Most of the work is for companies making physical things: Canoo, Coco Robotics, Persona Robotics, lululemon, Nike, Aboard. Brand and system are one job here, and the system outlasts the launch.',
];

const HERO_VIDEO = '/images/hero-placeholder.mp4';

/* A row of n cards carries n-1 gutters, so a card is what is left of the row
   once those are taken out. Written off the same token the gap is set from,
   so the two cannot drift apart and leave a card wrapping. */
const GUTTER = base.layout.gap.snug;
const card = (n) => `calc((100% - ${n - 1} * ${GUTTER}) / ${n})`;

/* Two up, and three from L, where there is width for a third without the
   cards dropping below the size their titles need. The array is indexed by
   breakpoint, so position 3 is L. */
const CARD_WIDTH = [card(2), card(2), card(2), card(3)];
// A wide project holds the whole row until there is room to set two of them.
const CARD_WIDTH_WIDE = ['100%', '100%', card(2), card(3)];

/* Left, not centred. The wall rarely divides evenly - nine cards two-up
   leaves one over - and a centred row floats that last card into the middle
   of the page, where it lines up with nothing and reads as a mistake. Set to
   the left it stays on the same edge as every card above it and the short
   row simply ends early, which is what a short row should look like. */
const Wall = styled(Container)`
  gap: ${(props) => props.theme.layout.gap.snug};
  justify-content: flex-start;
`;

/* The statement band is as tall as the statement, plus a quarter of a screen
   under it. The white carries on through that padding rather than stopping at
   the last line, so the rest is part of the band and not a gap above the
   wall. */
const StatementBand = styled.div`
  width: 100%;
  background-color: ${(props) => props.theme.colors.white};
  padding-bottom: ${(props) => props.theme.layout.quarterHeight};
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
        <BlockHero video={HERO_VIDEO} />
      </Section>

      {/* The statement stands on its own band rather than sitting over the
          film: white between a black hero and the wall, and the only place on
          this page the eye gets to rest. */}
      <Section bleed>
        <StatementBand>
          <BlockB lines={BLURB} tone="light" measure="wide" collapse />
        </StatementBand>
      </Section>

      <Section>
        <Wall width={[1]} display="flex" flexDirection="row" flexWrap="wrap">
          {/* Dynamically render project cards from works/ folders */}
          {projects.map((project) => (
            <BlockThumb
              key={project.id}
              width={project.wide ? CARD_WIDTH_WIDE : CARD_WIDTH}
              img={project.thumbnail}
              imgHover={project.thumbnailHover}
              to={project.route}
              title={project.title}
              name={project.name}
              kind={project.kind}
              opacity={project.hasContent ? 1 : 0.5}
            />
          ))}
        </Wall>
      </Section>
    </Page>
  );
}

export default Home;

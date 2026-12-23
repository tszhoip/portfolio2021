import React from 'react';
import styled from 'styled-components';
import { BlockThumb } from '../component/Block';
import { Page } from '../components/layout/Page';
import { Section } from '../components/layout/Section';
import { BlockHero } from '../components/blocks/BlockHero';
import { BlockB } from '../components/blocks/BlockB';
import { BlockArchiveStrip } from '../components/blocks/BlockArchiveStrip';
import { placementFor, RATIO, GRID_FROM, ROW_GAP } from '../components/layout/wall';
import projects from '../data/projects';

/* The studio blurb. Every claim here is one the site itself can stand behind:
   the city comes from the page's own description, who leads it is the
   studio's own wording, the names are projects in /work. Deliberately absent are a founding year, an award
   count, press features and a team size - those are the studio's to state,
   not this file's to invent. */
const BLURB = [
  'MHZ Design Office is a brand design studio in Los Angeles, led by Michelle and Tsz. We build identities and the systems that hold them together, so a brand still reads as itself in the hands that run it next.',
  'Most of the work is for companies making physical things: Canoo, Coco Robotics, Persona Robotics, lululemon, Nike, Aboard. Brand and system are one job here, and the system outlasts the launch.',
];

const HERO_VIDEO = '/images/hero-placeholder.mp4';

/* The wall.
 *
 * Two up until 1400, which covers every phone and tablet, then twelve
 * columns. Left, not centred: the wall rarely divides evenly, and a centred
 * short row floats its last card into the middle of the page where it lines
 * up with nothing. Grid is left-packed by default, so this comes free. */
/* The archive band. The label takes the page gutter so it lines up with
   everything else that is set in type; the row below it does not, because
   it is meant to run past the edge. */
const ArchiveBand = styled.div`
  padding-top: ${(props) => props.theme.layout.space.loose};
  padding-bottom: ${(props) => props.theme.layout.space.loose};
`;

const ArchiveLabel = styled.div`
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

const Wall = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);

  /* Rows breathe, columns do not. 16px between cards in a row keeps them
     reading as one row; 64px between rows is what separates one row from the
     next, so the eye never has to work out which band a card belongs to.
     Every width, not just the grid - a phone has the same problem and less
     room to be ambiguous in. */
  column-gap: ${(props) => props.theme.layout.gap.snug};
  row-gap: ${ROW_GAP};

  @media (min-width: ${GRID_FROM}) {
    grid-template-columns: repeat(12, 1fr);
  }
`;

/* One cell. Below the grid every card takes one of two columns; above it,
   the span the project was given. The card inside is always 100% of its
   cell, so nothing has to know the window width. */
const Cell = styled.div`
  @media (min-width: ${GRID_FROM}) {
    grid-column: ${(props) => props.$start} / span ${(props) => props.$span};
  }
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
        <Wall>
          {/* Dynamically render project cards from works/ folders */}
          {projects.map((project, index) => {
            const at = placementFor(index);
            return (
            <Cell key={project.id} $start={at.start} $span={at.span}>
              <BlockThumb
                width="100%"
                ratio={RATIO[at.ratio]}
                locked={project.locked}
                img={project.thumbnail}
                imgHover={project.thumbnailHover}
                imgPoster={project.thumbnailPoster}
                imgSmall={project.thumbnailSmall}
                to={project.route}
                title={project.title}
                name={project.name}
                kind={project.kind}
              />
            </Cell>
            );
          })}
        </Wall>
      </Section>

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

import React from 'react';
import { BlockThumb } from '../component/Block';
import styled from 'styled-components';
import { Container } from '../component/Core';
import { CARD_WIDTH, CARD_WIDTH_WIDE } from '../components/layout/wall';
import projects from '../data/projects';

/* Same wall as Home, and now the same rules.
 *
 * Work was a bare Container: no gutter between cards, no padding against the
 * window, and rows centred. Centring is the one that reads as a mistake -
 * nine cards two-up leaves one over, and a centred short row floats that
 * last card into the middle of the page where it lines up with nothing.
 * Left, it sits on the same edge as every card above it.
 *
 * Padding lives here rather than on a Section because this page has none;
 * Home gets the same 16px from the Section it is wrapped in. */
const Wall = styled(Container)`
  gap: ${(props) => props.theme.layout.gap.snug};
  justify-content: flex-start;
  padding: ${(props) => props.theme.layout.space.snug};
`;

function Work() {
  /* Removed: this used to assign BlockThumb.defaultProps here, inside the
     render. That reaches into the shared component and changes it for every
     page that uses it, Home included - whichever rendered last won. Every
     card is given an explicit width now, so nothing needs a default. */
  return (
    <Wall width={[1]} display="flex" flexDirection="row" flexWrap="wrap">
      {/* Dynamically render project cards from works/ folders */}
      {projects.map((project) => (
        <BlockThumb
          key={project.id}
          width={project.wide ? CARD_WIDTH_WIDE : CARD_WIDTH}
          img={project.thumbnail}
          imgHover={project.thumbnailHover}
          imgPoster={project.thumbnailPoster}
          locked={project.locked}
          to={project.route}
          title={project.title}
          name={project.name}
          kind={project.kind}
          opacity={project.hasContent ? 1 : 0.5}
        />
      ))}
    </Wall>
  );
}

export default Work;

import React from 'react';
import styled from 'styled-components';
import { ThemeProvider } from 'styled-components';
import { base } from '../theme';
import { BlockThumb } from '../component/Block';
import { RATIO } from './layout/wall';
import projects from '../data/projects';

/**
 * FeaturedProjects - the related work at the foot of a project page.
 *
 * The card is the wall's own, BlockThumb, not a copy of it: the same picture,
 * the same film where there is one, the same label and hover. They were two
 * components once, and this one was left behind showing the logo tiles after
 * the wall had moved on to photographs.
 *
 * What is on it is the wall's too: a project hidden there is hidden here. Which
 * ones a page shows depends on the page; see PICKS. The size is not: the wall's cards only fit three to a row, and
 * this row wants four, so they are all one size and stand up like most of the
 * wall does.
 */

const FeaturedContainer = styled.div`
  width: 100vw;
  background-color: transparent;
  margin-left: calc(-50vw + 50%);
  box-sizing: border-box;
  /* The top keeps the labels off the bar with the arrow and Info in it. */
  padding: ${(props) => props.theme.layout.space.loose} ${(props) => props.theme.layout.space.snug} 0;
`;

const FeaturedGrid = styled.div`
  display: grid;
  /* minmax(0, 1fr) so a long title cannot push its own column wider than the
     share the grid gave it. */
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: ${(props) => props.theme.layout.gap.snug};
  width: 100%;

  @media (min-width: ${(props) => props.theme.breakpoints.S}) {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  @media (min-width: ${(props) => props.theme.breakpoints.L}) {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
`;

/* One row, always: the cards past the current column count are hidden. */
const Cell = styled.div`
  &:nth-child(n + 3) {
    display: none;
  }

  @media (min-width: ${(props) => props.theme.breakpoints.S}) {
    &:nth-child(3) {
      display: block;
    }
  }

  @media (min-width: ${(props) => props.theme.breakpoints.L}) {
    &:nth-child(4) {
      display: block;
    }
  }
`;

/* Which of the others to show, counted along the wall from the project being
   looked at. This was the first four of the wall, so every page ended on
   Aboard and Canoo and nothing else was seen. Counting from the current
   project gives each page its own set and every project the same number of
   appearances.

   A phone shows only the first two, so those are far enough apart never to be
   both Canoos, both lululemons, or two pages that ask for a password. */
const PICKS = [0, 4, 6, 2];

const relatedTo = (id) => {
  const at = projects.findIndex((project) => project.id === id);
  const others = [...projects.slice(at + 1), ...projects.slice(0, Math.max(at, 0))];
  return PICKS.map((step) => others[step]).filter(Boolean);
};

export const FeaturedProjects = ({ currentProjectNumber }) => {
  const displayedProjects = relatedTo(currentProjectNumber);

  if (displayedProjects.length === 0) {
    return null;
  }

  return (
    <ThemeProvider theme={base}>
      <FeaturedContainer>
        <FeaturedGrid>
          {displayedProjects.map((project) => (
            <Cell key={project.id}>
              <BlockThumb
                width="100%"
                ratio={RATIO.portrait}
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
          ))}
        </FeaturedGrid>
      </FeaturedContainer>
    </ThemeProvider>
  );
};

export default FeaturedProjects;

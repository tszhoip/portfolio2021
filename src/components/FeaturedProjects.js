import React from 'react';
import styled from 'styled-components';
import { useNavigate } from 'react-router-dom';
import { ThemeProvider } from 'styled-components';
import { base } from '../theme';
import { projectPath, projectMedia } from '../data/projectsMetadata';
import { projectLabel } from '../data/projects';

/**
 * FeaturedProjects - the related work at the foot of a project page.
 *
 * Same card as the wall on Home and Work: a two-line label in the site's
 * small type above the picture, always visible, and a hover that brings the
 * picture up while taking the words back. It used to be a framed tile - 16px
 * of grey padding that went white under the pointer - which read as a
 * different kind of object from the cards everywhere else on the site.
 *
 * The frame is gone and the gutter moved to the grid, so the spacing between
 * pictures is the site's 16 rather than two paddings meeting.
 */

const FeaturedContainer = styled.div`
  width: 100vw;
  background-color: transparent;
  margin-left: calc(-50vw + 50%);
  box-sizing: border-box;
  padding: 0 ${(props) => props.theme.layout.space.snug};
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

const LABEL_INK = '#000000';
const LABEL_SIZE = '10px';
const LABEL_HOVER = 0.6;
const SHOT_REST = 0.9;

// Text section above the image
const Label = styled.div`
  font-family: ${(props) => props.theme.layout.uiStack};
  font-weight: ${(props) => props.theme.layout.uiRegular};
  font-size: ${LABEL_SIZE};
  line-height: 1;
  letter-spacing: 0.5px;
  color: ${LABEL_INK};
  transition: opacity 0.2s ease;
`;

const Name = styled.div`
  text-transform: uppercase;
`;

const Kind = styled.div`
  min-height: ${LABEL_SIZE};
`;

// Image inside the card
const ProjectImage = styled.img`
  width: 100%;
  height: auto;
  object-fit: cover;
  aspect-ratio: 3 / 2;
  display: block;
  margin: 0;
  padding: 0;
  background-color: #f5f5f5;
  opacity: ${SHOT_REST};
  transition: opacity 0.2s ease;
`;

const ProjectCard = styled.div`
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: ${(props) => props.theme.layout.gap.tight};

  &:hover ${ProjectImage} {
    opacity: 1;
  }

  &:hover ${Label} {
    opacity: ${LABEL_HOVER};
  }

  /* One row, always. Four cards are rendered and the ones past the current
     column count are hidden, rather than the count being measured in JS and
     kept in step with the grid by hand - which is how 900-1024 ended up
     showing four cards in two columns. */
  &:nth-child(n + 3) {
    display: none;
  }

  @media (min-width: ${(props) => props.theme.breakpoints.S}) {
    &:nth-child(3) {
      display: flex;
    }

    &:nth-child(n + 4) {
      display: none;
    }
  }

  @media (min-width: ${(props) => props.theme.breakpoints.L}) {
    &:nth-child(4) {
      display: flex;
    }
  }
`;

export const FeaturedProjects = ({ currentProjectNumber, allProjects }) => {
  const navigate = useNavigate();
  if (!allProjects || !currentProjectNumber) {
    return null;
  }

  const featured = Object.entries(allProjects)
    .filter(([projectNum, project]) => {
      const num = parseInt(projectNum, 10);
      return num !== currentProjectNumber && project.feature === true;
    })
    .map(([projectNum, project]) => ({
      number: parseInt(projectNum, 10),
      ...project,
    }))
    .sort((a, b) => a.number - b.number);

  /* Four is the most any width shows; CSS hides what the current column
     count has no room for. */
  const displayedProjects = featured.slice(0, 4);

  if (displayedProjects.length === 0) {
    return null;
  }

  const handleCardClick = (projectNumber) => {
    navigate(projectPath(projectNumber));
  };

  return (
    <ThemeProvider theme={base}>
      <FeaturedContainer>
        <FeaturedGrid>
          {displayedProjects.map((project) => (
            <ProjectCard
              key={project.number}
              onClick={() => handleCardClick(project.number)}
            >
              <Label>
                <Name>{projectLabel(project.number).name}</Name>
                <Kind>{projectLabel(project.number).kind}</Kind>
              </Label>
              <ProjectImage
                src={`${projectMedia(project.number)}/thumb.jpg`}
                alt={project.title}
                loading="lazy"
              />
            </ProjectCard>
          ))}
        </FeaturedGrid>
      </FeaturedContainer>
    </ThemeProvider>
  );
};

export default FeaturedProjects;

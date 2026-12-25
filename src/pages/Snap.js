import React from 'react';
import styled, { ThemeProvider } from 'styled-components';
import { base } from '../theme';
import archive from '../data/archive';
import { picture } from '../utils/picture';
import { Page } from '../components/layout/Page';
import { Section } from '../components/layout/Section';
import { EmptyState } from '../components/layout/EmptyState';
import { Type } from '../components/layout/Type';

/**
 * Archive Page
 * Reached from the footer "Resource" link (/archive, /snap).
 *
 * Images come from data/archive.js, which scripts/render-archive.js writes
 * from whatever is in public/images/archive. No API, no auth, nothing to
 * expire, and the same list the home page's rotation reads - one folder,
 * read once, so the two can never disagree about what is in the archive.
 *
 * It used to find them by asking the server for 1.jpg, 2.jpg and so on
 * until a batch came back empty. That worked, but every visitor paid for
 * the guessing: a round trip per slot and a wall of 404s in the console,
 * every time the page opened. Reading the folder at build time costs
 * nothing at all here.
 *
 * With the folder empty the page shows a closed state. Drop files in, run
 * the dev server or a build, and it swaps to the grid with no code change.
 */

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 0;
  width: 100%;

  @media (max-width: ${(props) => props.theme.breakpoints[2]}) {
    grid-template-columns: repeat(3, 1fr);
  }

  @media (max-width: ${(props) => props.theme.breakpoints[1]}) {
    grid-template-columns: repeat(2, 1fr);
  }
`;

const Tile = styled.div`
  width: 100%;
  aspect-ratio: 1;
  overflow: hidden;
  background-color: ${(props) => props.theme.colors.gre10};

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
`;

function Snap() {
  const images = archive;

  /* Nothing in public/images/archive yet, so the page reads as closed.
     There is no loading state to wait through any more - the list is in
     the bundle, so the page knows on its first frame whether it is empty. */
  if (images.length === 0) {
    return (
      <ThemeProvider theme={base}>
        <Page>
          <EmptyState title="Archive" note="Coming soon" />
        </Page>
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider theme={base}>
      <Page>
        <Section>
          <Type as="h1" size="L">Archive</Type>
          <Type size="M" muted>
            A curated collection of modern minimalist &amp; wabi-sabi graphic design
          </Type>
        </Section>

        <Section bleed>
          <Grid>
            {images.map((image) => (
              <Tile key={image.src}>
                <img
                  {...picture(image.src, '(min-width: 1400px) 32vw, (min-width: 900px) 42vw, 63vw')}
                  alt=""
                  width={image.width}
                  height={image.height}
                  loading="lazy"
                />
              </Tile>
            ))}
          </Grid>
        </Section>

        <Section>
          <Type size="M" muted>{`${images.length} saved`}</Type>
        </Section>
      </Page>
    </ThemeProvider>
  );
}

export default Snap;

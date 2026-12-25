import React, { useEffect, useRef, useState } from 'react';
import styled from 'styled-components';
import { Type } from '../layout/Type';

/**
 * BlockHero - the full screen of film a visitor lands on.
 *
 * The film fills the viewport and is cropped to do it, which is the trade a
 * full-screen hero makes: the window decides the shape, so the clip wants a
 * subject that survives being cut at either edge.
 *
 * The stage is marked data-hero. BlockMenuBar looks that marker up to decide
 * where it starts from, so a page with a hero gets the menu over the middle
 * of the film and a page without one gets it docked at the top.
 *
 * It plays rather than scrubs: this is the first thing on the page and there
 * is nothing yet to tell anyone their cursor means something. BlockScrub is
 * for a block they have already scrolled to.
 *
 * Unlike every other video here it loads immediately - it is above the fold
 * by definition, so deferring it would only mean a black screen while the
 * visitor waits for the thing they came to see.
 */

const Stage = styled.div`
  position: relative;
  width: 100%;
  height: ${(props) => props.theme.layout.fullHeight};
  overflow: hidden;
  background-color: ${(props) => props.theme.colors.blk00};
`;

const Film = styled.video`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  margin: 0;
`;

/* The statement sits above the film and takes half the width from M, the same
   measure BlockB uses, so a line of it breaks where a line of a headline
   breaks. */
const Statement = styled.div`
  position: absolute;
  left: 0;
  bottom: 0;
  box-sizing: border-box;
  width: 100%;
  padding: ${(props) => props.theme.layout.space.snug};
  /* The main menu is sticky to the bottom of the viewport and sits over this
     corner, so the statement clears a step more than it otherwise would.
     Expressed on the scale rather than as the menu's measured 48px, which is
     a number that would quietly go stale the moment the menu's type moves. */
  padding-bottom: calc(${(props) => props.theme.layout.space.loose} * 2);

  @media (min-width: ${(props) => props.theme.breakpoints.M}) {
    width: 50%;
  }
`;

/* An upright screen shows only the middle of the film, so it is sent only the
   middle. The same rule picks the first picture in public/index.html. */
const UPRIGHT = '(max-aspect-ratio: 3/4)';

export const BlockHero = ({ video, poster, upright, uprightPoster, statement }) => {
  const [cut] = useState(() => Boolean(upright) && window.matchMedia(UPRIGHT).matches);
  const filmRef = useRef(null);

  useEffect(() => {
    const film = filmRef.current;
    if (!film) return undefined;

    const onMeta = () => {
      const played = film.play();
      /* iOS refuses autoplay outright under Low Power Mode. There is nothing
         to recover - the poster is what the visitor sees - so the rejection is
         swallowed rather than left to surface as an unhandled rejection. */
      if (played && played.catch) played.catch(() => {});
    };

    film.addEventListener('loadedmetadata', onMeta);
    if (film.readyState >= 1) onMeta();

    return () => film.removeEventListener('loadedmetadata', onMeta);
  }, [video]);

  return (
    <Stage data-hero>
      <Film
        ref={filmRef}
        src={cut ? upright : video}
        poster={cut ? uprightPoster : poster}
        preload="auto"
        autoPlay
        muted
        loop
        playsInline
      />
      {statement && (
        <Statement>
          <Type as="h1" size="L" color="#fff">{statement}</Type>
        </Statement>
      )}
    </Stage>
  );
};

export default BlockHero;

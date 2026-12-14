import React, { useEffect, useRef } from 'react';
import styled, { css } from 'styled-components';

/**
 * BlockScrub - a video whose playhead is the cursor.
 *
 * Where a pointer can hover, the clip does not play: horizontal position
 * across the block maps to position in the timeline, so moving left to right
 * runs it forward and moving back runs it back. Where there is no pointer -
 * touch - it simply loops at half speed, because there is nothing to scrub
 * with.
 *
 * The playhead eases toward the cursor rather than snapping to it. A direct
 * write tracks the hand exactly and reads as mechanical; a lerp gives it
 * weight. That is the one thing a tween library would be doing here, so it is
 * ten lines rather than a dependency.
 *
 * Granularity is an encoding property, not a code one: currentTime seeks to
 * the nearest keyframe, so a clip authored with keyframes seconds apart will
 * step between them however smoothly this asks. If it stutters, the file wants
 * re-encoding with a shorter keyframe interval, not a different component.
 */

const Holder = styled.div`
  position: relative;
  width: 100%;
  box-sizing: border-box;
  overflow: hidden;

  /* Given children, the block is a bed for them: they set its height and the
     film fills whatever that turns out to be. Given none, it is a block in
     its own right and the ratio sets the height. The listener stays on this
     element either way, which is the point of nesting the content rather
     than layering it - a sibling laid over the film would swallow the
     mousemove wherever it covered it, and the scrub would die under the
     text. */
  ${(props) => (props.$bed
    ? css`
        isolation: isolate;
      `
    : css`
        aspect-ratio: ${props.$ratio};
      `)}

  @media (hover: hover) {
    cursor: ew-resize;
  }
`;

const Film = styled.video`
  display: block;
  width: 100%;
  height: 100%;
  ${(props) => props.$bed && css`
    position: absolute;
    inset: 0;
    z-index: 0;
  `}
  /* cover fills the block and crops whatever does not fit; contain keeps the
     whole frame and lets the panel show through where the shapes differ.
     Only matters when the ratio passed in is not the file's own. */
  object-fit: ${(props) => props.$fit};
  margin: 0;
`;

/* Children ride above the film. Position plus z-index rather than order
   alone, so a child that paints its own background cannot slide under. */
const Over = styled.div`
  position: relative;
  z-index: 1;
`;

/**
 * How much of the gap to the cursor the playhead closes each frame.
 *
 * 1 tracks the cursor exactly. Lower values trail it, and they trail it by
 * longer than the number suggests: at 0.12 the playhead needs about 40 frames
 * to arrive, which is a third of a second of visible lag and never catches up
 * while the hand is still moving.
 *
 * Heavy easing also costs more than it looks. A seek takes roughly one frame
 * to decode, so creeping toward the target issues a seek on every frame for
 * half a second rather than a few large ones, and the decoder falls behind.
 *
 * 0.5 arrives in about three frames - enough to take the edge off coarse
 * mousemove events, not enough to feel like lag.
 */
const DEFAULT_EASE = 0.5;

export const BlockScrub = ({
  video,
  poster,
  ratio = '3 / 2',
  ease = DEFAULT_EASE,
  fit = 'cover',
  children,
}) => {
  const bed = Boolean(children);
  const holderRef = useRef(null);
  const filmRef = useRef(null);

  useEffect(() => {
    const holder = holderRef.current;
    const film = filmRef.current;
    if (!holder || !film) return undefined;

    const canHover = window.matchMedia('(hover: hover)').matches;

    /* Nothing is fetched until the block is near the viewport. Scrubbing wants
       the whole file buffered, so once it is close the preload goes to auto -
       seeking into a range that has not downloaded is what stuttering usually
       turns out to be. */
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        film.preload = canHover ? 'auto' : 'metadata';
        if (!film.src) film.src = video;
        io.disconnect();
      },
      { rootMargin: '300px' }
    );
    io.observe(holder);

    const onMeta = () => {
      if (canHover) {
        film.pause();
        return;
      }
      // looping belongs to the mobile path only; scrubbing never plays
      film.loop = true;
      /* set after metadata: a rate set before load is reset by some browsers */
      film.playbackRate = 0.5;
      const played = film.play();
      // autoplay is refused under iOS Low Power Mode; the poster stands in
      if (played && played.catch) played.catch(() => {});
    };
    film.addEventListener('loadedmetadata', onMeta);

    if (!canHover) {
      return () => {
        io.disconnect();
        film.removeEventListener('loadedmetadata', onMeta);
      };
    }

    let frame = null;
    let target = 0;
    let current = 0;

    const step = () => {
      const duration = film.duration;
      if (!duration || Number.isNaN(duration)) {
        frame = requestAnimationFrame(step);
        return;
      }

      current += (target - current) * ease;
      /* never seek to the exact end: landing on duration fires the clip's end
         behaviour, which with loop set wraps the playhead to zero while the
         lerp is still pushing forward, and the two fight each other */
      const next = Math.min(current * duration, duration - 0.05);
      /* Writing while a seek is still in flight queues work the element will
         never catch up on, so the playhead drifts further behind the longer
         the cursor keeps moving. Skipping the frame costs nothing: the next
         one carries a target that is more current anyway. */
      if (!film.seeking && Math.abs(film.currentTime - next) > 0.01) {
        film.currentTime = next;
      }

      frame = Math.abs(target - current) > 0.0005 ? requestAnimationFrame(step) : null;
    };

    const onMove = (event) => {
      const box = holder.getBoundingClientRect();
      const fraction = (event.clientX - box.left) / box.width;
      target = Math.min(1, Math.max(0, fraction));
      if (frame === null) frame = requestAnimationFrame(step);
    };

    holder.addEventListener('mousemove', onMove);

    return () => {
      io.disconnect();
      film.removeEventListener('loadedmetadata', onMeta);
      holder.removeEventListener('mousemove', onMove);
      if (frame !== null) cancelAnimationFrame(frame);
    };
  }, [video, ease]);

  return (
    <Holder ref={holderRef} $ratio={ratio} $bed={bed}>
      <Film
        ref={filmRef}
        poster={poster}
        preload="none"
        muted
        playsInline
        aria-hidden={bed ? 'true' : undefined}
        $fit={fit}
        $bed={bed}
      />
      {bed && <Over>{children}</Over>}
    </Holder>
  );
};

export default BlockScrub;

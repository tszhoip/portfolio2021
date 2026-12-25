import { useEffect, useRef } from 'react';

/**
 * A silent looping film that is only downloaded when it is about to be seen,
 * and rests when it is not on screen.
 *
 * autoplay ignores preload: every film on a page starts downloading at once,
 * and on a phone the ones far below take the line from the one being watched.
 * So the film gets its first picture when it is a screen or so away, and
 * itself when it is close.
 */
const PICTURE_FROM = '1200px';
const FILM_FROM = '300px';

const watch = (element, rootMargin, onChange) => {
  const observer = new IntersectionObserver(
    (entries) => onChange(entries[entries.length - 1].isIntersecting, observer),
    { rootMargin }
  );
  observer.observe(element);
  return observer;
};

export const useNearFilm = (src, poster) => {
  const ref = useRef(null);

  useEffect(() => {
    const film = ref.current;
    if (!film || !src) return undefined;

    const picture = watch(film, PICTURE_FROM, (near, observer) => {
      if (!near) return;
      if (poster) film.poster = poster;
      observer.disconnect();
    });

    const player = watch(film, FILM_FROM, (near) => {
      if (!near) {
        film.pause();
        return;
      }
      if (film.getAttribute('src') !== src) film.src = src;
      const played = film.play();
      // Low Power Mode refuses; the first picture stands in.
      if (played && played.catch) played.catch(() => {});
    });

    return () => {
      picture.disconnect();
      player.disconnect();
    };
  }, [src, poster]);

  return ref;
};

/* A phone gets the smaller film where there is one. */
export const filmFor = (film, phone) =>
  (phone && window.matchMedia('(max-width: 599px)').matches ? phone : film);

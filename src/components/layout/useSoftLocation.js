import { useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useLocation, useNavigationType } from 'react-router-dom';

/**
 * useSoftLocation - one page fades into the next.
 *
 * Returns the location the site should be drawing, which trails the address
 * bar by a moment: the browser takes a picture of the page being left, the new
 * one is put in its place, and the two crossfade. How long is in
 * style/app.css under PAGE TO PAGE.
 *
 * A browser that cannot do it, or a visitor who asked for less motion, gets
 * the plain switch.
 *
 * It also looks after the scroll. A new page starts at the top, and Back
 * returns to where that page was left.
 */
export const useSoftLocation = () => {
  const location = useLocation();
  const type = useNavigationType();
  const [shown, setShown] = useState(location);
  const places = useRef(new Map());

  /* The browser would move the page being left, before the new one is there.
     It gets the job back on the way out, so a reload stays in place. */
  useLayoutEffect(() => {
    const manual = () => { window.history.scrollRestoration = 'manual'; };
    const auto = () => { window.history.scrollRestoration = 'auto'; };
    manual();
    window.addEventListener('pageshow', manual);
    window.addEventListener('pagehide', auto);
    return () => {
      window.removeEventListener('pageshow', manual);
      window.removeEventListener('pagehide', auto);
      auto();
    };
  }, []);

  useLayoutEffect(() => {
    if (location === shown) return;

    // The same page with another #tab or ?query is not a change of page.
    if (location.pathname === shown.pathname) {
      setShown(location);
      return;
    }

    places.current.set(shown.key, window.scrollY);
    const top = type === 'POP' ? places.current.get(location.key) || 0 : 0;
    const change = () => {
      flushSync(() => setShown(location));
      window.scrollTo(0, top);
    };

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!document.startViewTransition || still) {
      setShown(location);
      window.scrollTo(0, top);
      return;
    }

    const fade = document.startViewTransition(change);
    // Clicking on before a fade is over cuts it short, which is not an error.
    fade.ready.catch(() => {});
    fade.finished.catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location]);

  return shown;
};

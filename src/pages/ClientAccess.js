import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import styled, { createGlobalStyle, css } from 'styled-components';

/**
 * The client area: /client/<slug>.
 *
 * What this page is NOT is the security. The real gate is proxy.js, which
 * runs at the edge and refuses the deck pages themselves. This page only asks
 * for the code and shows what comes back - if it were deleted tomorrow the
 * files would still be shut. That split is deliberate: a gate drawn in React
 * is a picture of a lock.
 *
 * Layout follows the soft-space reference: a hairline frame around the whole
 * thing, tab-shaped labels sitting on the header rule, and a rail of page
 * thumbnails down the right. The rail is the part that earns its keep - on a
 * deck of this length a reviewer wants to see where they are and jump back to
 * slide four without scrolling past ten others.
 *
 * It does not go through PageWrapper. A client opening a link to their own
 * deck should not be handed the portfolio's Work / Shop / Hi navigation -
 * they were sent to one thing, and the page is that thing.
 */

const LABEL = '10px';
const TRACKING = '0.5px';
const RAIL = '132px';
/* How long the observer stays quiet after a jump - long enough to cover the
   browser's own smooth-scroll, which runs a few hundred milliseconds whether
   the move is one slide or ten. */
const GLIDE_MS = 700;
const FRAME = '1px';

/* The rail is the first thing to go when the window narrows: below this the
   thumbnails would be too small to tell apart, and the deck itself needs the
   width more than the index does. */
const RAIL_FROM = (props) => props.theme.breakpoints.M; /* 900 */

/* The bar's height. Named once because three things depend on it: the bar
   itself, the scroll offset that stops a slide tucking under it, and the
   rail beside it. Set as a number so they cannot drift apart. */
const HEAD_H = '32px';

/* Friction, not protection - and worth being honest about which.
 *
 * A screenshot cannot be prevented on the web. There is no API for it: the
 * operating system takes the picture and the page is never asked. What can
 * be stopped is the easy, thoughtless copy - the drag to the desktop, the
 * right-click Save Image, the long-press on a phone, Cmd-S, Cmd-P. Those are
 * how a deck usually escapes, not espionage.
 *
 * The genuine protection is upstream and already in place: these files sit
 * behind the gate, so a URL copied out of the inspector is a 401 for anyone
 * without the cookie. A determined person with a screen can always keep what
 * they see; the answer to that is a watermark and an NDA, not JavaScript. */
const noTaking = css`
  user-select: none;
  -webkit-user-select: none;
  -webkit-user-drag: none;
  /* Stops the iOS long-press sheet, which is the whole save flow on a phone. */
  -webkit-touch-callout: none;
`;

/* Printing is Save-as-PDF with one more step, so the deck is withheld from
   it and a notice is printed instead. */
const NoPrint = createGlobalStyle`
  @media print {
    body * { visibility: hidden !important; }
    body::after {
      visibility: visible !important;
      content: 'This presentation is confidential and not for printing.';
      position: fixed;
      top: 40%;
      left: 0;
      right: 0;
      text-align: center;
      font-family: ${(props) => props.theme.layout.uiStack};
      font-size: 12px;
      letter-spacing: 0.5px;
      text-transform: uppercase;
    }
  }
`;

const Caps = styled.div`
  font-family: ${(props) => props.theme.layout.uiStack};
  font-weight: ${(props) => props.theme.layout.uiRegular};
  font-size: ${LABEL};
  line-height: 1;
  letter-spacing: ${TRACKING};
  text-transform: uppercase;
  color: ${(props) => props.theme.colors.blk00};
`;

const Shell = styled.div`
  ${noTaking}
  width: 100%;
  min-height: 100dvh;
  box-sizing: border-box;
  background-color: ${(props) => props.theme.colors.white};
  font-family: ${(props) => props.theme.layout.uiStack};
  /* Flush to the top-left corner. The inset that used to sit there pushed
     the deck away from the two edges a reader's eye starts from, and bought
     nothing: the frame's own rule already separates the document from the
     window. Padding is kept on the right and bottom, where the rail needs
     room and the last slide needs somewhere to end. */
  padding: 0 ${(props) => props.theme.layout.space.tight}
    ${(props) => props.theme.layout.space.tight} 0;

  @media (min-width: ${RAIL_FROM}) {
    padding: 0 calc(${RAIL} + ${(props) => props.theme.layout.space.snug} * 2)
      ${(props) => props.theme.layout.space.snug} 0;
  }
`;

/* The frame. soft-space draws one hairline box around the entire page and
   lets everything sit inside it; it is what makes the thing read as a
   document rather than a web page that happens to be white. */
const Frame = styled.div`
  border: ${FRAME} solid ${(props) => props.theme.colors.blk70};
  background-color: ${(props) => props.theme.colors.white};
  min-height: calc(100dvh - ${(props) => props.theme.layout.space.tight});
  box-sizing: border-box;
  display: flex;
  flex-direction: column;

  @media (min-width: ${RAIL_FROM}) {
    min-height: calc(100dvh - ${(props) => props.theme.layout.space.snug});
  }
`;

/* The header: the two labels, then the hint and the position counter. */
const Head = styled.header`
  display: flex;
  height: ${HEAD_H};
  box-sizing: border-box;
  /* Centred, not bottom-aligned: with a set height the labels sit in the
     middle of the bar rather than hanging off its lower edge. */
  align-items: center;
  gap: 0;
  padding: 0 ${(props) => props.theme.layout.space.snug} 0
    ${(props) => props.theme.layout.space.snug};
  border-bottom: ${FRAME} solid ${(props) => props.theme.colors.blk70};

  /* Sticky, because the counter on the right is the only thing telling a
     reader where they are in the deck, and a position indicator that
     scrolls off the top after the first page is not an indicator. Opaque, or
     the deck would run underneath it. */
  position: sticky;
  top: 0;
  z-index: 2;
  background-color: ${(props) => props.theme.colors.white};
`;

/* Plain labels. These were drawn as overlapping folder tabs - rounded tops,
   hairline borders, a soft shadow, each tucked under the last. It was a
   costume: nothing here is a tab, neither one is clickable, and nothing
   switches when you look at them. Set as plain text they say the same thing
   without promising an interaction that does not exist. */
const Tab = styled(Caps)`
  padding-right: ${(props) => props.theme.layout.space.snug};
  white-space: nowrap;

  /* The client's name is the one that matters; the studio's is the prefix. */
  &:first-child { color: ${(props) => props.theme.colors.blk50}; }
`;

const Meta = styled(Caps)`
  margin-left: auto;
  color: ${(props) => props.theme.colors.blk50};
`;

/* Keyboard paging that nobody is told about is keyboard paging nobody uses.
   soft-space labels its one interaction "drag me" for the same reason.
   Hidden on narrow screens, where there are no arrow keys to press. */
const Hint = styled(Caps)`
  display: none;
  color: ${(props) => props.theme.colors.blk70};
  margin-left: auto;

  @media (min-width: ${RAIL_FROM}) {
    display: block;
  }

  /* With the hint present it takes the auto margin, so the counter sits
     beside it rather than being pushed to the far right on its own. */
  & + * { margin-left: ${(props) => props.theme.layout.space.snug}; }
`;

/* No padding. The slides run to the frame's rule on every side, so the
   hairline is the only edge in the layout and the images get the full width
   of it. The gate below sets its own margins, since a login form flush
   against a border is not the same thing as a slide flush against one. */
const Body = styled.div`
  flex: 1;
`;

/* ---- the gate ---- */

const Gate = styled.form`
  display: flex;
  flex-direction: column;
  gap: ${(props) => props.theme.layout.gap.snug};
  max-width: 320px;
  /* Below the top rather than dead centre: a vertically centred form jumps
     as the error line appears and disappears beneath it. */
  margin: 18vh auto ${(props) => props.theme.layout.space.loose};
`;

const Field = styled.input`
  font-family: ${(props) => props.theme.layout.uiStack};
  font-weight: ${(props) => props.theme.layout.uiRegular};
  font-size: ${(props) => props.theme.text.size.M};
  line-height: 1;
  padding: ${(props) => props.theme.layout.space.snug};
  border: ${FRAME} solid ${(props) => props.theme.colors.blk70};
  border-radius: 0;
  background-color: ${(props) => props.theme.colors.white};
  color: ${(props) => props.theme.colors.blk00};
  box-sizing: border-box;
  width: 100%;

  &:focus {
    outline: none;
    border-color: ${(props) => props.theme.colors.blk00};
  }
`;

const Enter = styled.button`
  font-family: ${(props) => props.theme.layout.uiStack};
  font-weight: ${(props) => props.theme.layout.uiRegular};
  font-size: ${LABEL};
  line-height: 1;
  letter-spacing: ${TRACKING};
  text-transform: uppercase;
  padding: ${(props) => props.theme.layout.space.snug};
  border: none;
  border-radius: 0;
  background-color: ${(props) => props.theme.colors.blk00};
  color: ${(props) => props.theme.colors.white};
  cursor: pointer;
  transition: opacity 0.2s ease;

  &:hover { opacity: 0.6; }
  &:disabled { opacity: 0.3; cursor: default; }
`;

const Note = styled(Caps)`
  text-transform: none;
  letter-spacing: 0;
  line-height: 1.5;
  color: ${(props) => props.theme.colors.blk50};
`;

/* ---- the deck ---- */

/* No gap. The slides stack edge to edge and the hairline under each one is
   the only thing between them, which is how a deck reads on paper - one
   page ends, the next begins, nothing in between. A 32px channel of white
   between two slides that are themselves mostly white read as a mistake in
   the artwork rather than a space in the layout. */
const Deck = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${(props) => props.theme.layout.gap.none};
`;

/* One slide. The page number and title that used to sit above it are gone:
   the slides carry their own numbering in the artwork, the sticky counter
   gives the position, and the rail gives the overview - three answers to a
   question that was only asked once. */
const Sheet = styled.figure`
  margin: 0;
  display: flex;
  flex-direction: column;
  /* So a jump from the rail does not tuck the slide under the sticky head. */
  scroll-margin-top: ${HEAD_H};
`;

/* A pane of glass over each slide.
 *
 * -webkit-touch-callout is the documented way to stop the iOS long-press
 * save sheet, but it is a Safari-only property, which means it cannot be
 * verified anywhere else and quietly does nothing if it is ever dropped.
 * A transparent layer on top is not a property at all: the long press, the
 * drag and the right-click land on an empty div, and there is no image
 * under the finger to offer. The image keeps its lazy loading and its alt
 * text, which rendering it as a CSS background would have cost. */
const Plate = styled.div`
  position: relative;
  line-height: 0;

  &::after {
    content: '';
    position: absolute;
    inset: 0;
    /* Transparent, but present. Scrolling passes through; a save gesture
       does not, because it has nothing to take hold of. The watermark rides
       on this same layer - one overlay doing both jobs, and tiled rather
       than drawn once so cropping a corner cannot remove it. */
    background-image: ${(props) => props.$stamp || 'none'};
    background-repeat: repeat;
  }
`;

const Spread = styled.img`
  ${noTaking}
  width: 100%;
  height: auto;
  display: block;
  aspect-ratio: 16 / 9;
  background-color: ${(props) => props.theme.colors.gre10};
  /* A rule underneath and nowhere else. A full box around every slide drew
     one frame per slide inside one frame; the slides are already rectangles of
     artwork on white and did not need outlining. What they do need is a
     line saying where one ends and the next begins. */
  border-bottom: ${FRAME} solid ${(props) => props.theme.colors.blk70};
  box-sizing: border-box;
`;

/* ---- the rail ---- */

const Rail = styled.nav`
  display: none;

  @media (min-width: ${RAIL_FROM}) {
    display: block;
    position: fixed;
    top: ${(props) => props.theme.layout.space.snug};
    right: ${(props) => props.theme.layout.space.snug};
    bottom: ${(props) => props.theme.layout.space.snug};
    width: ${RAIL};
    overflow-y: auto;
    /* The rail is an index, not a feature. No scrollbar chrome competing
       with the thumbnails in a 132px column. */
    scrollbar-width: none;
    &::-webkit-scrollbar { display: none; }
  }
`;

const Chip = styled.button`
  display: block;
  width: 100%;
  padding: 0;
  margin: 0 0 ${(props) => props.theme.layout.gap.tight};
  border: ${FRAME} solid
    ${(props) => (props.$here ? props.theme.colors.blk00 : props.theme.colors.blk70)};
  background: none;
  cursor: pointer;
  line-height: 0;
  opacity: ${(props) => (props.$here ? 1 : 0.45)};
  transition: opacity 0.2s ease, border-color 0.2s ease;

  &:hover { opacity: 1; }

  img { ${noTaking} width: 100%; height: auto; display: block; }
`;

/* The watermark tile, built as an SVG and repeated across the slide.
 *
 * A screenshot cannot be stopped, so the next best thing is to make sure it
 * carries its provenance with it. Faint enough to read the deck through -
 * this is work being presented, not a proof copy - and dark enough to
 * survive a screenshot and a recompression.
 *
 * Drawn in the overlay rather than burnt into the files so the originals
 * stay clean and the mark can be turned off per client without re-exporting
 * the deck. */
const stamp = (label) => {
  const when = new Date()
    .toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
    .toUpperCase();
  /* Uppercased to match every other label on the page; SVG text has no
     text-transform, so it has to be done to the string. */
  const text = `${label} · CONFIDENTIAL · ${when}`
    .toUpperCase()
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="420" height="260">` +
    `<text x="10" y="150" transform="rotate(-24 10 150)" ` +
    `font-family="Geist, Helvetica, sans-serif" font-size="11" ` +
    `letter-spacing="1.6" fill="rgba(15,15,16,0.12)">${text}</text>` +
    `</svg>`;

  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
};

const ClientAccess = () => {
  const { client } = useParams();
  const slug = (client || '').toLowerCase();

  /* folder and "still asking" are ONE piece of state deliberately. They were
     two, set from .then() and .finally() of the same fetch - and React 17
     does not batch across promise callbacks, so that produced a render with
     the folder loaded but the deck not yet drawn. The observer effect below
     fired on exactly that render, found no figures to watch, and never ran
     again, because its dependency had already finished changing. One object
     means one render and no gap to fall through. */
  const [view, setView] = useState({ asking: true, folder: null });
  const { asking, folder } = view;
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [here, setHere] = useState(0);

  const sheets = useRef([]);
  /* Where we last deliberately went, as opposed to where the page currently
     happens to be scrolled. A keypress counts from this: during a smooth
     scroll the observer is still reporting the slides being passed, and
     counting from those turns a quick second press into a dropped one. */
  const aim = useRef(0);
  /* Until when the observer should keep quiet, for the same reason. */
  const quiet = useRef(0);
  /* True once a code has been accepted on this visit. */
  const entered = useRef(false);

  /* Ask first whether the cookie from a previous visit is still good. The
     cookie is HttpOnly, so the page genuinely cannot tell on its own. */
  useEffect(() => {
    let live = true;
    fetch(`/api/client-files?client=${encodeURIComponent(slug)}`)
      .then((response) => (response.ok ? response.json() : null))
      .catch(() => null)
      .then((data) => live && setView({ asking: false, folder: data }));
    return () => {
      live = false;
    };
  }, [slug]);

  /* A client whose deck is a web page goes straight to it. replace(), so Back
     leaves the client area rather than bouncing off this page again. */
  /* With a door, it goes to that address: proxy.js serves the deck there once
     the code is in. Standing at the door already signed in means proxy.js did
     not answer, so open the page itself rather than reload for ever. */
  const direct = folder && folder.site ? `/client/${folder.client}/${folder.site}` : null;
  const atDoor = folder && folder.door === slug && !entered.current;
  const site = direct && folder.door && !atDoor ? `/client/${folder.door}` : direct;
  useEffect(() => {
    if (site) window.location.replace(site);
  }, [site]);

  /* Which page the reader is on, for the rail. Watching a band across the
     middle of the window rather than the whole of it, so the answer is
     "the page you are looking at" and not "any page partly on screen" -
     with 16:9 slides two are nearly always visible at once. */
  useEffect(() => {
    if (!folder) return undefined;
    /* The observer is used only as a cheap "something moved" signal; the
       answer is then worked out from the DOM. Reading it off the entries
       instead looks simpler and is wrong: on a jump from slide 4 to the end,
       four slides cross the band in a single callback and arrive in one
       batch, in no guaranteed order, so taking the last intersecting entry
       picks an arbitrary one of them. Measuring which slide is nearest the
       middle of the window cannot be ambiguous. */
    const settle = () => {
      if (Date.now() < quiet.current) return;
      const middle = window.innerHeight / 2;
      let best = 0;
      let nearest = Infinity;
      sheets.current.forEach((node, index) => {
        if (!node) return;
        const box = node.getBoundingClientRect();
        const gap = Math.abs((box.top + box.bottom) / 2 - middle);
        if (gap < nearest) {
          nearest = gap;
          best = index;
        }
      });
      aim.current = best;
      setHere(best);
    };

    const observer = new IntersectionObserver(settle, {
      rootMargin: '-45% 0px -45% 0px',
    });
    sheets.current.filter(Boolean).forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [folder]);

  /* Every move animates - arrow keys and rail clicks alike. The position is
     claimed up front rather than waiting for the scrolling to finish, which
     is what lets the animation be smooth without the paging going wrong: the
     counter and the rail update at once, and the next keypress counts from
     the slide being travelled to rather than from whichever one the window
     is passing over mid-flight. Retargeting an animation that is already
     running is fine - the browser picks up from where it has got to. */
  /* Right-click Save Image, and the two shortcuts that save a page or turn
     it into a PDF. Each is one obvious gesture away from a copy on a desk,
     and each is cheap to refuse. None of this stops anyone determined - see
     the note by `noTaking`. */
  const refuse = useCallback((event) => {
    event.preventDefault();
    return false;
  }, []);

  useEffect(() => {
    if (!folder) return undefined;
    const onKey = (event) => {
      const held = event.metaKey || event.ctrlKey;
      if (!held) return;
      const pressed = event.key.toLowerCase();
      if (pressed === 's' || pressed === 'p') event.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [folder]);

  const jump = useCallback((index) => {
    const node = sheets.current[index];
    if (!node) return;
    aim.current = index;
    setHere(index);
    quiet.current = Date.now() + GLIDE_MS;
    node.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  /* Up / Left go back a slide, Down / Right go on one, each gliding to the
     next rather than cutting to it. Both axes because a deck is paged
     horizontally in every other tool and scrolled vertically in this one,
     and a reader should not have to work out which it is here. */
  useEffect(() => {
    if (!folder) return undefined;

    const onKey = (event) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const node = event.target;
      const tag = (node.tagName || '').toLowerCase();
      /* Never swallow an arrow the person meant for a text field. */
      if (tag === 'input' || tag === 'textarea' || node.isContentEditable) return;

      const back = event.key === 'ArrowUp' || event.key === 'ArrowLeft';
      const on = event.key === 'ArrowDown' || event.key === 'ArrowRight';
      if (!back && !on) return;

      /* Stopped even at the two ends, so the deck never half-scrolls off a
         slide it is pinned to. */
      event.preventDefault();

      const last = folder.files.length - 1;
      const next = Math.min(last, Math.max(0, aim.current + (on ? 1 : -1)));
      if (next !== aim.current) jump(next);
    };

    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [folder, jump]);

  const submit = useCallback(
    (event) => {
      event.preventDefault();
      setBusy(true);
      setError('');

      fetch('/api/client-login', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ client: slug, code }),
      })
        .then(async (response) => {
          const data = await response.json().catch(() => ({}));
          if (!response.ok) throw new Error(data.error || 'That code was not recognised.');
          entered.current = true;
          setView({ asking: false, folder: data });
          setCode('');
        })
        .catch((reason) => setError(reason.message))
        .finally(() => setBusy(false));
    },
    [slug, code]
  );

  /* Rebuilt only when the client changes, not on every scroll tick - this
     is a string the browser has to parse into an image. */
  const mark = useMemo(
    () => (folder && folder.watermark ? stamp(folder.label) : null),
    [folder]
  );

  const count = folder ? folder.files.length : 0;
  const position = useMemo(
    () => (count ? `${String(here + 1).padStart(2, '0')} / ${String(count).padStart(2, '0')}` : ''),
    [here, count]
  );

  if (asking || site) return <Shell />;

  if (!folder) {
    return (
      <Shell>
        <Frame>
          <Head>
            <Tab>MHZ&trade;</Tab>
            <Meta>Private</Meta>
          </Head>
          <Body>
            <Gate onSubmit={submit}>
              <Caps>Access code</Caps>
              <Field
                type="password"
                value={code}
                onChange={(event) => setCode(event.target.value)}
                autoComplete="current-password"
                    aria-label="Access code"
              />
              <Enter type="submit" disabled={busy || !code}>
                {busy ? 'Checking' : 'Enter'}
              </Enter>
              {error ? <Note>{error}</Note> : null}
              <Note>This page is private. If you need a code, reply to the email it came with.</Note>
            </Gate>
          </Body>
        </Frame>
      </Shell>
    );
  }

  return (
    <Shell onContextMenu={refuse} onDragStart={refuse}>
      <NoPrint />
      <Frame>
        <Head>
          <Tab>MHZ&trade;</Tab>
          <Tab>{folder.label}</Tab>
          <Hint aria-hidden="true">&uarr; &darr; to page</Hint>
          <Meta>{position}</Meta>
        </Head>
        <Body>
          <Deck>
            {folder.files.map((sheet, index) => (
              <Sheet
                key={sheet.file}
                ref={(node) => {
                  sheets.current[index] = node;
                }}
              >
                <Plate $stamp={mark}>
                  <Spread
                    src={`/client/${folder.client}/${sheet.file}`}
                  alt={sheet.title}
                    draggable={false}
                    onContextMenu={refuse}
                    onDragStart={refuse}
                    /* The cover is what the page is judged on, so it is
                       fetched straight away; the other thirteen wait until
                       they are near. At ~580 KB a slide, that is the
                       difference between a page that opens and a page that
                       downloads. */
                    loading={index === 0 ? 'eager' : 'lazy'}
                  />
                </Plate>
              </Sheet>
            ))}
          </Deck>
        </Body>
      </Frame>

      <Rail aria-label="Deck pages">
        {folder.files.map((sheet, index) => (
          <Chip
            key={sheet.file}
            type="button"
            $here={index === here}
            onClick={() => jump(index)}
            aria-label={`Page ${sheet.page}, ${sheet.title}`}
            aria-current={index === here ? 'true' : undefined}
          >
            <img
              src={`/client/${folder.client}/thumbs/${sheet.file}`}
              alt=""
              loading="lazy"
              draggable={false}
              onContextMenu={refuse}
              onDragStart={refuse}
            />
          </Chip>
        ))}
      </Rail>
    </Shell>
  );
};

export default ClientAccess;

import React, { useEffect, useRef, useState } from 'react';
import styled, { ThemeProvider, keyframes } from 'styled-components';
import { base } from '../../theme';

/**
 * HiChat - what Hi opens.
 *
 * Paced and worded like a person texting, but the lines are written ahead: it
 * is not a language model, costs nothing to run and can only say what is in
 * SCRIPT and ANSWERS below. It never claims somebody is there right now; it
 * says one of us will write back, which is what happens. Everything the
 * visitor wrote is posted to the endpoint the contact form uses, and
 * api/hi-notify.js rings our phones from the first message on.
 *
 * Mounted once in App.js. Anything that wants it open calls openHiChat().
 */

const OPEN = 'mhz:hi';
export const openHiChat = () => window.dispatchEvent(new Event(OPEN));

const EMAIL = 'hello@mhzdesignoffice.com';

/* Every word the chat says. A list is sent as separate messages. */
const SCRIPT = {
  hello: ['Say hi. Big idea, small idea, half an idea, we’ll write back.', 'Oh, and who’s this? Drop your name and email so we don’t lose you.'],
  needEmail: (name) => [`Hey ${name}!`, 'What’s your email, so we can write you back?'],
  needName: ['Got it. And what should we call you?'],
  /* They skipped the question and went straight to the project. */
  needBoth: ['Ooh, tell us more.', 'But first, who’s this? Drop your name and email so we don’t lose you.'],
  badEmail: ['Hmm, that email looks a little off. Typo, maybe?'],
  message: (name) => [`Nice to meet you, ${name}!`, 'So, what are you working on?'],
  done: (name, email) => [`Love it. Thanks, ${name}!`, `We’ll write you at ${email}. Talk soon.`],
  failed: ['Ugh, that didn’t go through. Sorry, that’s on us.', 'Try once more, or just email us.'],
};

/* Things people ask instead of answering: what to look for, the answer, and
   the way back to what they are working on. While the name or email is still
   missing, that is asked for instead of the last part. */
const ANSWERS = [
  [/^(hi+|hello|hey+|yo|good (morning|afternoon|evening))( there)?[\s!.,]*$/i, 'Hey!', 'What’s on your mind?'],
  [/how much|pric(e|ing)|\bcosts?\b|\brates?\b|\bquote\b/i, 'Depends on the project, so we’d love to hear about it first.', 'What do you have in mind?'],
  [/where are you|where.*(based|located)|your (office|location)/i, 'Sunny Los Angeles.', 'So, what are you working on?'],
  [/what (do|can) you (guys )?(do|offer|make)|your services/i, 'Brand identities mostly, and the systems that keep them consistent.', 'Is there something you need a hand with?'],
  [/are you (a |an )?(real|human|person|bot|robot|ai)\b/i, 'This part is automatic, but your message comes straight to us and one of us writes back.', 'So, what’s on your mind?'],
];

const EMAIL_IN = /[^\s@<>(),;]+@[^\s@<>(),;]+\.[^\s@<>(),;]*[a-z0-9]/i;

/* "I'm Ana", "my name is Ana" and "Ana, my email is" are all Ana. */
const nameIn = (text) =>
  text
    .replace(EMAIL_IN, ' ')
    .replace(/[\s,;:.!/|()<>-]*\b(and )?((my |the )?e-?mail( address)?( is|['\u2019]?s)?|reach me( at| on)?|at)[\s:]*[.!]*\s*$/i, '')
    .replace(/^(hi|hey|hello)[,!. ]+/i, '')
    .replace(/^(i['\u2019]?m|i am|my name is|my name['\u2019]s|name:?|this is|it['\u2019]s)\s+/i, '')
    .replace(/^[\s,;:.!/|()<>-]+|[\s,;:.!/|()<>-]+$/g, '')
    .slice(0, 100);

/* Somebody describing a project rather than giving a name. */
const isMessage = (text) =>
  /[?？]/.test(text) ||
  text.split(/\s+/).length > 6 ||
  /[\u3040-\u30ff\u4e00-\u9fff]{7,}/.test(text) ||
  /\b(we|need|want|looking|help|project|logo|branding|rebrand|website|packaging|identity)\b/i.test(text);

/* The sound of a message arriving: two soft notes, made in the browser, so
   there is no file to load. Browsers only allow sound after a click, which is
   why the audio is woken when Hi is pressed. No audio is never an error. */
let audio = null;
const wakeSound = () => {
  try {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!audio && Audio) audio = new Audio();
    if (audio?.state === 'suspended') audio.resume().catch(() => {});
  } catch (error) {
    audio = null;
  }
};
const chime = () => {
  if (audio?.state !== 'running') return;
  [[659, 0], [880, 0.09]].forEach(([pitch, wait]) => {
    const at = audio.currentTime + wait;
    const note = audio.createOscillator();
    const volume = audio.createGain();
    note.frequency.value = pitch;
    volume.gain.setValueAtTime(0.0001, at);
    volume.gain.exponentialRampToValueAtTime(0.07, at + 0.015);
    volume.gain.exponentialRampToValueAtTime(0.0001, at + 0.3);
    note.connect(volume).connect(audio.destination);
    note.start(at);
    note.stop(at + 0.32);
  });
};

/* About as long as it takes to type, within reason. */
const pace = (text) => Math.min(1800, 600 + text.length * 18);

/* The endpoint turns away anything longer. */
const LIMIT = 4000;

/* Left alone this long, the chat starts over. */
const IDLE = 10 * 60 * 1000;

/* Rings our phones. Sent and forgotten: the email is the record, so an alert
   that fails must never show in the chat. keepalive lets it finish when the
   visitor closes the page straight after writing. */
const notify = (stage, { name, email }, text) => {
  fetch('/api/hi-notify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    keepalive: true,
    body: JSON.stringify({ stage, name, email, text: text.slice(0, 3300), page: window.location.pathname }),
  }).catch(() => {});
};

/* A finger rather than a mouse, so typing brings up a keyboard on the screen. */
const isTouch = () => window.matchMedia('(pointer: coarse)').matches;

const EMPTY = { name: '', email: '', message: '' };

const Panel = styled.section`
  position: fixed;
  z-index: 110;
  /* The whole right side, flush: from the foot of the 64px menu to the foot
     of the window, with no gap on any edge. A third of the width, which is
     the wall's own column. The 16 inside it is the menu's, so Close sits
     under the end of Hi. */
  top: 64px;
  right: 0;
  bottom: 0;
  width: max(360px, 33.333vw);
  /* Most pages are white too, so one hairline says where it begins. */
  border-left: 1px solid ${(props) => props.theme.colors.blk70};
  display: flex;
  flex-direction: column;
  /* The About page's grey, so it stands apart from the white menu above. */
  background-color: #f5f5f5;
  font-family: ${(props) => props.theme.layout.uiStack};
  font-size: 14px;
  line-height: ${(props) => props.theme.text.leading.loose};
  letter-spacing: ${(props) => props.theme.text.tracking};
  color: ${(props) => props.theme.colors.blk00};
  text-align: left;

  /* Closed is hidden, not unmounted, so a half-written message is still there
     when it is opened again. visibility keeps it out of the tab order. */
  visibility: ${(props) => (props.$open ? 'visible' : 'hidden')};
  /* A drawer: solid all the way, one movement, no fade. It arrives fast and
     settles; it leaves quicker than it came. */
  transform: translateX(${(props) => (props.$open ? '0' : '100%')});
  transition: ${(props) =>
    props.$open
      ? 'transform 0.5s cubic-bezier(0.22, 1, 0.36, 1), visibility 0s'
      : 'transform 0.35s cubic-bezier(0.5, 0, 0.2, 1), visibility 0s linear 0.35s'};

  @media (max-width: ${(props) => props.theme.breakpoints.S}) {
    width: 100%;
    border-left: 0;
  }

  /* More of the same grey below the foot. The phone's keyboard and the bar on
     top of it are see-through, and the page would show behind them. */
  @media (pointer: coarse) {
    &::after {
      content: '';
      position: absolute;
      top: 100%;
      left: 0;
      right: 0;
      height: 100vh;
      background-color: inherit;
      pointer-events: none;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

const Head = styled.div`
  display: flex;
  justify-content: flex-end;
  padding: ${(props) => props.theme.layout.space.snug};
`;

const Text = styled.button`
  appearance: none;
  background: none;
  border: 0;
  padding: 0;
  font: inherit;
  letter-spacing: inherit;
  color: inherit;
  cursor: pointer;
  transition: opacity 0.2s ease;

  &:hover {
    opacity: 0.6;
  }

  &:disabled {
    opacity: 0.4;
    cursor: default;
  }
`;

const Log = styled.div`
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 0 ${(props) => props.theme.layout.space.snug} ${(props) => props.theme.layout.space.snug};
  display: flex;
  flex-direction: column;
  gap: ${(props) => props.theme.layout.gap.snug};

  /* The talk gathers at the foot, next to where the answer is typed. An auto
     margin rather than justify-content: end, which cannot be scrolled up. */
  > :first-child {
    margin-top: auto;
  }
`;

const Line = styled.p`
  margin: 0;
  /* Lines run to 80% of the chat before they break. */
  max-width: 80%;
  align-self: ${(props) => (props.$mine ? 'flex-end' : 'flex-start')};
  color: ${(props) => (props.$mine ? props.theme.colors.blk00 : props.theme.colors.blk40)};
  background-color: ${(props) => props.theme.colors.white};
  padding: ${(props) => props.theme.layout.space.tight};
  white-space: pre-wrap;
  overflow-wrap: anywhere;
`;

const blink = keyframes`
  0%, 60%, 100% { opacity: 0.2; }
  30% { opacity: 1; }
`;

const Typing = styled.div`
  display: flex;
  align-items: center;
  align-self: flex-start;
  gap: 4px;
  height: 21px;
  box-sizing: content-box;
  padding: ${(props) => props.theme.layout.space.tight};
  background-color: ${(props) => props.theme.colors.white};

  span {
    width: 4px;
    height: 4px;
    border-radius: 50%;
    background-color: ${(props) => props.theme.colors.blk40};
    animation: ${blink} 1.2s infinite;
  }

  span:nth-child(2) { animation-delay: 0.15s; }
  span:nth-child(3) { animation-delay: 0.3s; }

  @media (prefers-reduced-motion: reduce) {
    span { animation: none; }
  }
`;

const Choices = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${(props) => props.theme.layout.gap.tight};
`;

const Choice = styled(Text)`
  border: 1px solid ${(props) => props.theme.colors.blk00};
  padding: 6px 12px;
`;

const Form = styled.form`
  display: flex;
  align-items: flex-end;
  gap: ${(props) => props.theme.layout.gap.snug};
  border-top: 1px solid ${(props) => props.theme.colors.blk70};
  padding: ${(props) => props.theme.layout.space.snug};

  textarea {
    /* One line that grows with what is written. */
    field-sizing: content;
    max-height: 126px;
    flex: 1;
    min-width: 0;
    border: 0;
    padding: 0;
    outline: none;
    resize: none;
    background: none;
    border-radius: 0;
    font: inherit;
    letter-spacing: inherit;
    color: inherit;

    /* An iPhone zooms the whole page into any field set smaller than 16. */
    @media (pointer: coarse) {
      font-size: 16px;
    }
  }

  ::placeholder {
    color: ${(props) => props.theme.colors.blk50};
    opacity: 1;
  }
`;

const MailLink = styled.a`
  color: inherit;
`;

export const HiChat = () => {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState('who');
  const [lines, setLines] = useState([]);
  const [answers, setAnswers] = useState(EMPTY);
  const [typed, setTyped] = useState('');
  const [typing, setTyping] = useState(false);
  const panelRef = useRef(null);
  const logRef = useRef(null);
  const fieldRef = useRef(null);
  const openerRef = useRef(null);
  const timers = useRef([]);
  /* Read by the timers, so a message landing after Close stays quiet. */
  const openNow = useRef(false);
  openNow.current = open;

  /* When the visitor last did anything in the chat. */
  const activeAt = useRef(Date.now());
  const touch = () => {
    activeAt.current = Date.now();
  };

  /* The whole talk, both sides, for the copy the studio gets by email. A ref,
     so the line just added is in it when the email goes out. */
  const talkRef = useRef([]);

  const add = (from, text) => {
    talkRef.current.push({ from, text });
    setLines((now) => [...now, { from, text }]);
  };

  /* One message at a time, each after the time it takes to write. */
  const talk = (texts) => {
    setTyping(true);
    let at = 300;
    texts.forEach((text, index) => {
      at += pace(text);
      timers.current.push(
        setTimeout(() => {
          add('mhz', text);
          if (openNow.current) chime();
          if (index === texts.length - 1) setTyping(false);
        }, at)
      );
    });
  };

  const close = () => {
    fieldRef.current?.blur();
    setOpen(false);
    if (openerRef.current?.focus) openerRef.current.focus({ preventScroll: true });
  };

  useEffect(() => {
    const show = () => {
      /* Hi closes it too, when it is already open. */
      if (openNow.current) {
        close();
        return;
      }
      openerRef.current = document.activeElement;
      touch();
      wakeSound();
      setOpen(true);
    };
    const waiting = timers.current;
    window.addEventListener(OPEN, show);
    return () => {
      window.removeEventListener(OPEN, show);
      waiting.forEach(clearTimeout);
    };
  }, []);

  /* Says hello the first time it is opened, and starts afresh after a talk
     that was finished. */
  useEffect(() => {
    if (!open || (lines.length > 0 && step !== 'done') || typing) return;
    talkRef.current = [];
    setLines([]);
    setAnswers(EMPTY);
    setStep('who');
    talk(SCRIPT.hello);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  /* Closing the browser or reloading starts over by itself: nothing is kept on
     the visitor's side. This is for a page left open. An open chat goes back to
     its first lines at once and without the sound, as nobody is there; a closed
     one is emptied and says hello when it is next opened. Looking again when the
     page comes back into view covers a computer that was asleep. */
  useEffect(() => {
    const check = () => {
      if (step === 'sending' || Date.now() - activeAt.current < IDLE) return;
      touch();
      timers.current.forEach(clearTimeout);
      timers.current.length = 0;
      const hello = openNow.current ? SCRIPT.hello.map((text) => ({ from: 'mhz', text })) : [];
      talkRef.current = [...hello];
      setLines(hello);
      setAnswers(EMPTY);
      setTyped('');
      setTyping(false);
      setStep('who');
    };
    const every = setInterval(check, 15000);
    document.addEventListener('visibilitychange', check);
    return () => {
      clearInterval(every);
      document.removeEventListener('visibilitychange', check);
    };
  }, [step]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key === 'Escape') close();
    };
    /* A click anywhere else puts it away, and what was written stays. On the
       page that is all the click does, so nobody lands in a project by
       accident. The menu still works as a menu; the wait lets Hi go first. */
    const onClick = (event) => {
      if (panelRef.current?.contains(event.target)) return;
      if (event.target.closest?.('header')) {
        setTimeout(() => openNow.current && close(), 0);
        return;
      }
      event.preventDefault();
      event.stopPropagation();
      close();
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('click', onClick, true);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('click', onClick, true);
    };
  }, [open]);

  useEffect(() => {
    if (open && logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [open, lines, typing]);

  /* Not on a phone: there it would throw the keyboard over the greeting before
     anybody has read it. A tap on the field brings it up. */
  useEffect(() => {
    if (open && !isTouch()) (fieldRef.current || panelRef.current)?.focus({ preventScroll: true });
  }, [open, step]);

  /* A phone's keyboard covers the page without making it any shorter, and the
     phone then slides the page up to show the field, taking Close with it.
     visualViewport is the part that can really be seen, so while the keyboard
     is up the chat fills exactly that, over the menu. The page behind is held
     still meanwhile, or it scrolls away under the chat. */
  useEffect(() => {
    const view = window.visualViewport;
    const panel = panelRef.current;
    if (!open || !view || !panel || !isTouch()) return undefined;
    const root = document.documentElement;
    const before = root.style.overflow;
    root.style.overflow = 'hidden';

    const fit = () => {
      const keyboard = view.scale < 1.05 && root.clientHeight - view.height > 120;
      panel.style.top = keyboard ? `${view.offsetTop}px` : '';
      panel.style.bottom = keyboard ? 'auto' : '';
      panel.style.height = keyboard ? `${view.height}px` : '';
    };
    /* The last message stays in sight when the room changes. */
    const resized = () => {
      fit();
      if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
    };
    resized();
    view.addEventListener('resize', resized);
    view.addEventListener('scroll', fit);
    return () => {
      view.removeEventListener('resize', resized);
      view.removeEventListener('scroll', fit);
      root.style.overflow = before;
      panel.style.top = '';
      panel.style.bottom = '';
      panel.style.height = '';
    };
  }, [open]);

  const send = async ({ name, email, message }) => {
    const copy = talkRef.current
      .map((line) => `${line.from === 'me' ? name : 'mhz (automatic)'}: ${line.text}`)
      .join('\n');
    /* The endpoint refuses more than 5000, so a very long talk is cut at the
       end rather than lost. */
    const body = `${message}\n\nThe full chat\n\n${copy}`.slice(0, 5000);
    setStep('sending');
    setTyping(true);
    let sent = false;
    try {
      const response = await fetch('/api/send-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, message: body, subject: 'Hi, from the website' }),
      });
      // The dev server answers /api with the page itself, so a 200 alone does
      // not mean the mail went out. Require JSON.
      const json = (response.headers.get('content-type') || '').includes('application/json');
      const result = json ? await response.json() : null;
      sent = Boolean(response.ok && result?.success);
    } catch (error) {
      sent = false;
    }
    notify('finished', { name, email }, sent ? copy : `(The email copy did not go out.)\n\n${copy}`);
    setStep(sent ? 'done' : 'failed');
    talk(sent ? SCRIPT.done(name, email) : SCRIPT.failed);
  };

  const reply = (event) => {
    event.preventDefault();
    const text = typed.trim();
    if (!text || typing) return;
    setTyped('');
    add('me', text);

    const next = { ...answers };
    const first = !lines.some((line) => line.from === 'me');
    const had = answers.email;
    next.email = text.match(EMAIL_IN)?.[0].slice(0, 254) || answers.email;
    const keep = () => {
      next.message = [answers.message, text].filter(Boolean).join('\n').slice(0, LIMIT);
    };
    const known = text.length < 120 && ANSWERS.find(([ask]) => ask.test(text));

    if (step === 'who') {
      const name = nameIn(text);
      const badEmail = !next.email && text.includes('@');
      if (known || isMessage(name)) keep();
      else if (!next.name && !badEmail) next.name = name;
      setAnswers(next);
      if (first) notify('started', next, text);
      else if (next.email && !had) notify('email', next, next.message || text);

      if (next.name && next.email) {
        /* Already told us what it is about: nothing left to ask. */
        if (next.message && !ANSWERS.some(([ask]) => ask.test(next.message) && next.message.length < 120)) {
          send(next);
          return;
        }
        setStep('message');
        talk(SCRIPT.message(next.name));
        return;
      }
      if (badEmail) talk(SCRIPT.badEmail);
      else if (next.email) talk(known ? [known[1], 'And what should we call you?'] : SCRIPT.needName);
      else if (next.name) talk(known ? [known[1], 'What’s your email, so we can write you back?'] : SCRIPT.needEmail(next.name));
      else talk(known ? [known[1], 'Who’s this, by the way? Drop your name and email so we don’t lose you.'] : SCRIPT.needBoth);
      return;
    }

    keep();
    setAnswers(next);
    if (known) {
      talk([known[1], known[2]]);
      return;
    }
    send(next);
  };

  /* Enter sends, Shift+Enter breaks the line. Enter that is only choosing a
     character in a Chinese or Japanese keyboard does neither. */
  const onEnter = (event) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) reply(event);
  };

  const asking = ['who', 'message'].includes(step);

  return (
    <ThemeProvider theme={base}>
      <Panel
        ref={panelRef}
        $open={open}
        role="dialog"
        aria-label="Chat with mhz"
        tabIndex={-1}
        style={{ outline: 'none' }}
        onKeyDownCapture={touch}
        onInputCapture={touch}
        onPointerDownCapture={touch}
        onWheelCapture={touch}
        onTouchMoveCapture={touch}
      >
        <Head>
          <Text type="button" onClick={close}>Close</Text>
        </Head>

        <Log ref={logRef} role="log" aria-live="polite">
          {lines.map((line, index) => (
            // eslint-disable-next-line react/no-array-index-key
            <Line key={index} $mine={line.from === 'me'}>{line.text}</Line>
          ))}

          {typing && (
            <Typing aria-hidden="true">
              <span />
              <span />
              <span />
            </Typing>
          )}

          {step === 'failed' && !typing && (
            <>
              <Choices>
                <Choice type="button" onClick={() => send(answers)}>Try again</Choice>
              </Choices>
              <MailLink href={`mailto:${EMAIL}`}>{EMAIL}</MailLink>
            </>
          )}
        </Log>

        {asking && (
          <Form onSubmit={reply} noValidate>
            <textarea
              ref={fieldRef}
              rows={1}
              value={typed}
              onChange={(event) => setTyped(event.target.value)}
              onKeyDown={onEnter}
              placeholder="Write a message"
              aria-label="Write a message"
              maxLength={LIMIT}
              autoComplete="off"
              enterKeyHint="send"
              data-gramm="false"
            />
            {/* Pressing Send leaves the cursor in the field, so the keyboard stays. */}
            <Text type="submit" disabled={!typed.trim() || typing} onMouseDown={(event) => event.preventDefault()}>Send</Text>
          </Form>
        )}
      </Panel>
    </ThemeProvider>
  );
};

export default HiChat;

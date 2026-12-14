import React, { useState } from 'react';
import styled from 'styled-components';

/**
 * BlockPasswordGate - holds a project's content behind a word.
 *
 * WHAT THIS IS NOT
 *
 * It is not security, and nothing about it should be relied on as security.
 * The page is a static bundle: the word below ships inside the JavaScript, so
 * anyone who opens the dev tools can read it, and every image stays on a
 * public URL that can be fetched directly whether or not the gate was passed.
 * The blur is a CSS filter over content that is already in the document.
 *
 * What it IS is a courtesy screen - enough to say "this is not for browsing"
 * to someone who lands here, which is what a soft NDA screen on a portfolio
 * is usually for. Work that genuinely cannot be seen has to be left out of
 * the build, or served from behind an actual login.
 */

const PASSWORD = '888';

// Held for the tab, so moving between locked projects asks once rather than
// once per page. Closing the tab locks them again.
const STORE_KEY = 'mhz-unlocked';

const BLUR = '32px';

const Frame = styled.div`
  position: relative;
  width: 100%;
`;

const Veiled = styled.div`
  width: 100%;
  /* The content is still here and still in the DOM - it is only out of focus.
     pointer-events and user-select stop it being clicked through or dragged
     out while it is veiled. */
  filter: blur(${BLUR});
  pointer-events: none;
  user-select: none;
`;

const Scrim = styled.div`
  position: fixed;
  inset: 0;
  z-index: 200;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: ${(props) => props.theme.layout.space.snug};
  background-color: rgba(15, 15, 16, 0.25);
  /* Dims the page without swallowing it. A fixed sheet across the viewport
     catches every click on its way down, so the menu was painted, readable
     and dead - and a visitor who arrived on a shared link, with no history
     to go back to, had no way off the page but closing the tab. The gate is
     meant to withhold one project, not the site. Clicks pass through to the
     menu underneath; the panel below takes its own back. The veiled content
     stays unclickable on its own pointer-events, not on this. */
  pointer-events: none;
`;

const Panel = styled.form`
  pointer-events: auto;
  width: 100%;
  max-width: 320px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: ${(props) => props.theme.layout.space.snug};
  padding: ${(props) => props.theme.layout.space.loose};
  background-color: ${(props) => props.theme.colors.gre10};
  font-family: ${(props) => props.theme.layout.uiStack};
  font-weight: ${(props) => props.theme.layout.uiLight};
  color: ${(props) => props.theme.colors.blk00};
`;

const Prompt = styled.label`
  font-size: ${(props) => props.theme.text.size.M};
  line-height: 1.3;
`;

const Field = styled.input`
  appearance: none;
  width: 100%;
  box-sizing: border-box;
  padding: ${(props) => props.theme.layout.space.tight};
  border: 1px solid ${(props) => props.theme.colors.blk00};
  background-color: ${(props) => props.theme.colors.white};
  font-family: inherit;
  font-size: ${(props) => props.theme.text.size.M};
  color: inherit;

  &:focus {
    outline: 2px solid ${(props) => props.theme.colors.blk00};
    outline-offset: 1px;
  }
`;

const Enter = styled.button`
  appearance: none;
  padding: ${(props) => props.theme.layout.space.tight};
  border: 0;
  cursor: pointer;
  background-color: ${(props) => props.theme.colors.blk00};
  color: ${(props) => props.theme.colors.white};
  font-family: inherit;
  font-size: ${(props) => props.theme.text.size.M};
  transition: opacity 0.2s ease;

  &:hover {
    opacity: 0.8;
  }
`;

/* Spoken by the screen reader the moment it changes, so a wrong word is not
   something only a sighted visitor finds out about. */
const Wrong = styled.p`
  margin: 0;
  font-size: ${(props) => props.theme.text.size.S};
  color: ${(props) => props.theme.colors.blk00};
`;

export const BlockPasswordGate = ({ locked = false, children }) => {
  const [open, setOpen] = useState(() => {
    if (!locked || typeof window === 'undefined') return true;
    try {
      return window.sessionStorage.getItem(STORE_KEY) === 'yes';
    } catch (err) {
      // Private browsing can refuse sessionStorage; ask again rather than throw
      return false;
    }
  });
  const [typed, setTyped] = useState('');
  const [missed, setMissed] = useState(false);

  if (!locked || open) return <>{children}</>;

  const submit = (event) => {
    event.preventDefault();
    if (typed.trim() !== PASSWORD) {
      setMissed(true);
      setTyped('');
      return;
    }
    try {
      window.sessionStorage.setItem(STORE_KEY, 'yes');
    } catch (err) {
      // Not being able to remember it is survivable; the page still opens.
    }
    setOpen(true);
  };

  return (
    <Frame>
      <Veiled aria-hidden="true">{children}</Veiled>
      <Scrim>
        <Panel onSubmit={submit}>
          <Prompt htmlFor="gate-word">Enter password</Prompt>
          <Field
            id="gate-word"
            type="password"
            value={typed}
            autoComplete="off"
            aria-describedby={missed ? 'gate-missed' : undefined}
            onChange={(event) => {
              setTyped(event.target.value);
              setMissed(false);
            }}
          />
          {missed && (
            <Wrong id="gate-missed" role="alert">
              Not that one. Try again.
            </Wrong>
          )}
          <Enter type="submit">Enter</Enter>
        </Panel>
      </Scrim>
    </Frame>
  );
};

export default BlockPasswordGate;

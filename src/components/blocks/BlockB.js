import React, { useState } from 'react';
import styled from 'styled-components';
import { Type } from '../layout/Type';
import { base } from '../../theme';

/**
 * BlockB - the headline panel. One or more lines knocked out white on a black
 * band that bleeds the full width of the page.
 *
 *   <BlockB lines={['Canoo', 'A brand identity that...']} />
 *   <BlockB lines={['Build for the work. Not the showroom.']} />
 *
 * Every line is deliberately the same style. Only the first is a heading -
 * the rest are paragraphs that happen to look identical, which is the point
 * of keeping tag and style on separate axes.
 *
 * `measure` is how much of the band the text takes:
 *
 *   <BlockB lines={[...]} />                   half the width, capped at 720px
 *   <BlockB lines={[...]} measure="wide" />    80% of it, uncapped
 *
 * Both go full width below M, where a fraction of a column is too narrow to
 * set type in at all.
 *
 * `tone` flips the band without changing anything else:
 *
 *   <BlockB lines={[...]} />                 knocked out white on blk00
 *   <BlockB lines={[...]} tone="light" />    set in blk00 on white
 *
 * One component rather than two, because the only thing that differs between
 * a dark headline band and a light one is which end of the ramp each half
 * takes.
 *
 * `collapse` holds everything after the first line back behind a toggle, so a
 * long blurb costs the page one paragraph of height until someone asks for
 * the rest:
 *
 *   <BlockB lines={[opening, rest]} collapse />
 */

const TONES = {
  dark: { panel: base.colors.blk00, text: base.colors.white },
  light: { panel: base.colors.white, text: base.colors.blk00 },
};

const Panel = styled.div`
  width: 100%;
  box-sizing: border-box;
  background-color: ${(props) => props.$panel};
`;

/* How much of the band the text takes once there is room to choose. `half` is
   the reading measure, capped so a line stays readable however wide the band
   gets. `wide` is for a statement that is meant to fill its band rather than
   be read as a paragraph, so it takes the width and drops the cap. */
const MEASURES = {
  half: { width: '50%', cap: '720px' },
  wide: { width: '80%', cap: 'none' },
};

const Content = styled.div`
  width: 100%;
  max-width: ${(props) => props.$cap};
  box-sizing: border-box;
  padding: ${(props) => props.theme.layout.space.snug};
  padding-bottom: ${(props) => props.theme.layout.space.loose};
  display: flex;
  flex-direction: column;
  gap: ${(props) => props.theme.layout.space.snug};

  /* Full width below M, where a fraction of a column is too narrow to set
     type in at all. */
  @media (min-width: ${(props) => props.theme.breakpoints.M}) {
    width: ${(props) => props.$measure};
  }
`;

const Toggle = styled.button`
  appearance: none;
  background: none;
  border: 0;
  padding: 0;
  margin: 0;
  align-self: flex-start;
  cursor: pointer;
  font-family: ${(props) => props.theme.layout.fontStack};
  font-size: ${(props) => props.theme.text.size.M};
  font-weight: ${(props) => props.theme.text.weight.reg};
  color: ${(props) => props.$ink};
  /* Underlined rather than left as a bare word: at the end of a paragraph set
     in the same face, nothing else would say it can be clicked. */
  text-decoration: underline;
  text-underline-offset: 0.25em;
  transition: opacity 0.2s ease;

  &:hover {
    opacity: 0.6;
  }
`;

export const BlockB = ({
  lines = [],
  tone = 'dark',
  measure = 'half',
  collapse = false,
}) => {
  const [open, setOpen] = useState(false);
  const { panel, text } = TONES[tone] || TONES.dark;
  const { width, cap } = MEASURES[measure] || MEASURES.half;

  const hasRest = collapse && lines.length > 1;
  const shown = hasRest && !open ? lines.slice(0, 1) : lines;

  return (
    <Panel $panel={panel}>
      <Content $measure={width} $cap={cap}>
        {shown.map((line, index) => (
          <Type key={line} as={index === 0 ? 'h1' : 'p'} size="L" color={text}>
            {line}
          </Type>
        ))}
        {hasRest && (
          <Toggle
            type="button"
            $ink={text}
            aria-expanded={open}
            onClick={() => setOpen((was) => !was)}
          >
            {open ? 'less' : 'more'}
          </Toggle>
        )}
      </Content>
    </Panel>
  );
};

export default BlockB;

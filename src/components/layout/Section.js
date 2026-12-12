import React from 'react';
import styled, { css } from 'styled-components';

/**
 * Section - one horizontal band of a page.
 *
 * Two independent axes. `variant` is the height, and is one of the heights the
 * theme names; `bleed` is whether the band runs edge to edge.
 *
 *   <Section>                     content height, gutter and cap
 *   <Section variant="half">      half the viewport, gutter and cap
 *   <Section variant="full">      fills the viewport, gutter and cap
 *   <Section bleed>               content height, edge to edge
 *   <Section variant="full" bleed>fills the viewport, edge to edge
 *
 * `half` and `full` are given a height rather than taking one from their
 * contents, so they have room to place them in; `fit` has none to give.
 * `full` centres what it holds. `half` tops it out and lets it grow to the
 * full height instead, so a panel that carries its own colour paints the
 * whole band.
 *
 * They were one `variant` before, which made "edge to edge" a third height
 * and left no way to say an image wall is content height AND full width.
 *
 * The outer element is always full width so a background can span the whole
 * viewport. The inner one carries the maxWidth cap and the gutter, and bleed
 * is what skips it - along with the vertical rhythm, so a bleed section has
 * no padding on any side.
 */

const heights = {
  fit: css`
    min-height: ${(props) => props.theme.layout.fitContent};
  `,
  half: css`
    min-height: ${(props) => props.theme.layout.halfHeight};
    display: flex;
    flex-direction: column;

    /* Content sits at the top of the band, not in the middle of it. The child
       still grows to fill the height so that a panel with a colour of its own
       covers the whole band rather than leaving the page showing beneath. */
    > * {
      flex: 1 0 auto;
    }
  `,
  full: css`
    min-height: ${(props) => props.theme.layout.fullHeight};
    display: flex;
    flex-direction: column;
    justify-content: center;
  `,
};

const rhythm = css`
  padding-top: ${(props) => props.theme.layout.space.loose};
  padding-bottom: ${(props) => props.theme.layout.space.loose};
`;

const Outer = styled.section`
  width: 100%;
  box-sizing: border-box;
  ${(props) => heights[props.$variant] || heights.fit};
  ${(props) => !props.$bleed && rhythm};
`;

// The gutter is one value at every width. It used to step 16/24/32 with the
// viewport; the scale is flat, so a wide screen now gets the same inset as a
// phone and the cap does the work of keeping lines readable.
const Inner = styled.div`
  width: 100%;
  box-sizing: border-box;
  max-width: ${(props) => props.theme.maxWidth};
  margin: 0 auto;
  padding-left: ${(props) => props.theme.layout.gap.snug};
  padding-right: ${(props) => props.theme.layout.gap.snug};
`;

export const Section = ({ variant = 'fit', bleed = false, children, ...rest }) => {
  // bleed has nothing to cap or pad, so it skips the inner wrapper entirely
  if (bleed) {
    return (
      <Outer $variant={variant} $bleed {...rest}>
        {children}
      </Outer>
    );
  }

  return (
    <Outer $variant={variant} {...rest}>
      <Inner>{children}</Inner>
    </Outer>
  );
};

export default Section;

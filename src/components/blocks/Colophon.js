import React from 'react';
import styled from 'styled-components';
import { useNavigate } from 'react-router-dom';

/**
 * Colophon - the footer.
 *
 * Drawn at the same three widths as the menu, on the same field, so the two
 * ends of the page sit on one grid:
 *
 *            columns   gutter   headline   address   inquiry / links / sign-off
 *     380       4        16      cols 1-3    col 1    col 1
 *     775       6        16      cols 1-3    col 1    col 4
 *     1280     12        16      cols 1-3    col 3    col 3
 *
 * One thing to know before changing it: at 380 the footer's gutter is 16 while
 * the MENU's is 8. That is not a slip - both are drawn that way on the same
 * board. The menu is a 64px strip where 8 buys a column; the footer is a block
 * of small type where 8 would run the lines together.
 *
 * THE COLUMN THAT SPLITS
 *
 * Everything below the headline is one stack - address, inquiry, links,
 * sign-off - and every width places it on the same four rows, so the four
 * blocks never move vertically. Only their column changes. At 775 the address
 * alone steps out to column 1 and the rest stay at column 4, which is why it
 * reads as two columns there and one everywhere else. The rows are explicit
 * for exactly that reason: the address has to leave its neighbours without
 * taking its row with it.
 *
 * THE RHYTHM
 *
 * 16 between the blocks, 8 between the links inside their own block, and 48
 * under the headline. The two-line blocks are set solid, so each is 20 and the
 * numbers above are the whole of it.
 */

/* Both drawn to the pixel off the board rather than taken off the type scale.
   24/26 is the headline - the same 24 the menu links are set in, measured on
   the board at the same 19px from ascender to baseline - and 10 is every
   other line in the footer, matching the menu's address. */
const HEAD_SIZE = '24px';
const HEAD_LEADING = '26px';
const SMALL_SIZE = '10px';
const SMALL_LEADING = 1;
const SMALL_TRACKING = '0.5px';

/* The headline stands away from the stack below it by three steps of the
   gap scale rather than one. Written as its own number because 48 is what
   the board measures, not because two tokens happen to add up to it. */
const HEAD_CLEARANCE = '32px';

/* Where each block sits, by band. Kept in one place because the only thing
   that changes across the three widths is this table - every size, gap and
   row below is the same at 380 as at 2000. */
const COL = {
  base: { head: '1 / span 3', hi: '-2 / -1', address: '1', contact: '1' },
  M: { head: '1 / span 3', hi: '-2 / -1', address: '1', contact: '4' },
  L: { head: '1 / span 3', hi: '-2 / -1', address: '3', contact: '3' },
};

/* The bands, named for the width each drawing covers rather than for the
   token that opens it - breakpoints.S is 600, which is where the 775 drawing
   starts. Same convention as BlockMenuBar; read these as the board's own
   letters and every rule lands one band too high. */
const FROM_775 = (props) => props.theme.breakpoints.S;
const FROM_1280 = (props) => props.theme.breakpoints.M;

/* Pure white and nothing behind it. The scrub film was tried here as a
   background and taken out again: even held back to a fifth and inverted it
   put a grey cast and a texture across a panel that is meant to read as
   paper. The film still runs on the project pages, where it has a block of
   its own and does not have to sit under 10px type. */
const Panel = styled.footer`
  width: 100%;
  box-sizing: border-box;
  /* Transparent, not white: the footer's ground is the film behind it (see
     component/Block.js). A white panel here would cover the thing it sits
     on. */
  background-color: transparent;
  color: ${(props) => props.theme.colors.blk00};
`;

const Field = styled.div`
  width: 100%;
  max-width: ${(props) => props.theme.maxWidth};
  margin: 0 auto;
  box-sizing: border-box;
  /* 16px at the sides, matching every other page, and one step up the
     scale above and below - a footer wants air over it more than it
     wants air beside it. */
  padding: ${(props) => props.theme.layout.space.loose}
    ${(props) => props.theme.layout.space.snug};
  display: grid;
  /* minmax(0, 1fr), not 1fr: a line longer than its column - the email and the
     sign-off both are, at the narrow end of every band - would otherwise widen
     its track and pull the whole field out of true. */
  grid-template-columns: repeat(4, minmax(0, 1fr));
  column-gap: ${(props) => props.theme.layout.grid.gutter};
  row-gap: ${(props) => props.theme.layout.gap.snug};
  align-items: start;

  @media (min-width: ${FROM_775}) {
    grid-template-columns: repeat(6, minmax(0, 1fr));
  }

  @media (min-width: ${FROM_1280}) {
    grid-template-columns: repeat(12, minmax(0, 1fr));
  }
`;

const Headline = styled.h2`
  margin: 0;
  grid-row: 1;
  grid-column: ${COL.base.head};
  font-family: ${(props) => props.theme.layout.uiStack};
  font-weight: ${(props) => props.theme.layout.uiLight};
  font-size: ${HEAD_SIZE};
  line-height: ${HEAD_LEADING};

  @media (min-width: ${FROM_775}) {
    grid-column: ${COL.M.head};
  }

  @media (min-width: ${FROM_1280}) {
    grid-column: ${COL.L.head};
  }
`;

/* Set in the same face and size as the menu's own Hi, and sitting on the
   headline's first line rather than on the top of the field, so the two read
   as one line across the head of the footer. */
const HiCell = styled.div`
  grid-row: 1;
  grid-column: ${COL.base.hi};
  justify-self: end;
`;

const Small = styled.div`
  font-family: ${(props) => props.theme.layout.uiStack};
  font-weight: ${(props) => props.theme.layout.uiRegular};
  font-size: ${SMALL_SIZE};
  line-height: ${SMALL_LEADING};
  letter-spacing: ${SMALL_TRACKING};
`;

/* The four stack blocks. Each owns a row at every width, so the stack keeps
   its vertical rhythm when the address steps into another column at 775. */
const Row2 = styled(Small)`
  grid-row: 2;
  /* With the 16 row-gap this makes the 48 the board puts under the headline. */
  margin-top: ${HEAD_CLEARANCE};
  grid-column: ${COL.base.address};

  @media (min-width: ${FROM_775}) {
    grid-column: ${COL.M.address};
  }

  @media (min-width: ${FROM_1280}) {
    grid-column: ${COL.L.address};
  }
`;

const StackCell = styled(Small)`
  grid-column: ${COL.base.contact};

  @media (min-width: ${FROM_775}) {
    grid-column: ${COL.M.contact};
  }

  @media (min-width: ${FROM_1280}) {
    grid-column: ${COL.L.contact};
  }
`;

const Row3 = styled(StackCell)`
  grid-row: 3;
`;

const Row4 = styled(StackCell)`
  grid-row: 4;
  display: flex;
  flex-direction: column;
  align-items: start;
  /* 8, not the 16 that separates the blocks: these four are one block, and
     the board steps them 18 apart - a 10px line and this gap. */
  gap: ${(props) => props.theme.layout.gap.tight};
`;

const Row5 = styled(StackCell)`
  grid-row: 5;
  /* One line, as drawn. It is wider than its column at every width - the
     board runs it past the column edge too - and letting it wrap instead
     would turn a sign-off into a three-line paragraph. Nothing sits to its
     right on this row, so the overrun costs nothing. */
  white-space: nowrap;
`;

const Caps = styled.div`
  text-transform: uppercase;
  /* LOS ANGELES is the only line here with a space in it, and at 380 its
     column is narrower than the words - without this it breaks in two and
     the block stops being 20 tall, which the rows above it are counting
     on. */
  white-space: nowrap;
`;

const Plain = styled.button`
  appearance: none;
  background: none;
  border: 0;
  padding: 0;
  margin: 0;
  cursor: pointer;
  color: inherit;
  font: inherit;
  letter-spacing: inherit;
  text-align: left;
  text-transform: uppercase;
  transition: opacity 0.2s ease;

  &:hover {
    opacity: 0.6;
  }
`;

const Mail = styled.a`
  color: inherit;
  text-decoration: none;
  transition: opacity 0.2s ease;

  &:hover {
    opacity: 0.6;
  }
`;

const HiLink = styled.button`
  appearance: none;
  background: none;
  border: 0;
  padding: 0;
  margin: 0;
  cursor: pointer;
  color: inherit;
  font-family: ${(props) => props.theme.layout.uiStack};
  font-weight: ${(props) => props.theme.layout.uiLight};
  font-size: ${HEAD_SIZE};
  line-height: ${HEAD_LEADING};
  white-space: nowrap;
  transition: opacity 0.2s ease;

  &:hover {
    opacity: 0.6;
  }
`;

/* The published address, which is not where the contact form goes - that one
   is set server-side in api/send-email.js and is deliberately not taken from
   anything the page says. Changing this changes what the footer advertises,
   not what the form does. */
const INQUIRY_EMAIL = 'hello@mhzdesignoffice.com';

const LINKS = [
  { label: 'About', to: '/About' },
  { label: 'Resource', to: '/archive' },
  { label: 'Contact', to: '/contact' },
  { label: 'Terms', to: '/terms' },
];

export const Colophon = () => {
  const navigate = useNavigate();
  /* Read at render rather than written into the file: a hardcoded year is
     wrong from the first of January and nobody notices until someone else
     does. */
  const year = new Date().getFullYear();

  return (
    <Panel>
      <Field>
        <Headline>
          Have a project in mind?
          <br />
          Let&rsquo;s talk.
        </Headline>

        <HiCell>
          <HiLink onClick={() => navigate('/contact')}>Hi &rarr;</HiLink>
        </HiCell>

        <Row2>
          <Caps>mhzdesignoffice</Caps>
          <Caps>Los Angeles</Caps>
        </Row2>

        <Row3>
          <Caps>Inquiry</Caps>
          <div>
            <Mail href={`mailto:${INQUIRY_EMAIL}`}>{INQUIRY_EMAIL}</Mail>
          </div>
        </Row3>

        <Row4 as="nav">
          {LINKS.map(({ label, to }) => (
            <Plain key={label} onClick={() => navigate(to)}>
              {label}
            </Plain>
          ))}
        </Row4>

        <Row5>{year} &copy; mhz&trade;. All rights reserved.</Row5>
      </Field>
    </Panel>
  );
};

export default Colophon;

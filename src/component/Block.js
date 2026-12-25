import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import styled, { ThemeProvider, css } from "styled-components";
import { color, space, layout, flexbox, position, width, zIndex } from "styled-system";

import { base } from '../theme';
import { Thumbnail, ThumbnailFont, Wrap, Button, Container } from './Core';
import { Type } from '../components/layout/Type';
/* The wall's fields, for the widths they change at. Imported rather than
   restated, so a card's shape and a card's column always move together. */
import { FIELDS } from '../components/layout/wall';
import { useNearFilm, filmFor } from '../hooks/useNearFilm';
import { picture, lightPicture, cardSizes } from '../utils/picture';
import { Colophon } from '../components/blocks/Colophon';
import { BlockScrub } from '../components/blocks/BlockScrub';

export const Block = styled.div`
background-color: ${(props) => props.theme.colors.gre10};
display: flex;
flex-direction: row;
width: 100vw;
flex-wrap: wrap;
`

export const BlockContainer = styled.div`
background-color: ${(props) => props.theme.colors.gre10};
box-shadow: 0px 0px 1px ${(props) => props.theme.colors.gre20} inset;
${color};
${space};
${layout};
`

export const BlockContainer5050 = styled.div`
background-color: ${(props) => props.theme.colors.gre10};
box-shadow: 0px 0px 1px ${(props) => props.theme.colors.gre20} inset;
${color};
${space};
${layout};

`

export const CenterWrap = styled.div`
${layout};
${width};
${position};
${flexbox};
`
const BImage = styled.img`
    flex-grow: 1;
    width: 100%;
    height: auto;
    object-fit: cover;
    margin: 0;
    /* A lazy image that has not loaded has no intrinsic size, so it collapses
       to zero height - and a zero-height image never counts as scrolled into
       view, so it never loads. Reserving its shape up front breaks that
       deadlock, and stops the page jumping as each one arrives. */
    ${(props) => props.$ratio && css`aspect-ratio: ${props.$ratio};`}
    ${space};
    ${layout};
`

const ImgBlock2 = styled.img`
    grid-row: 1 / 2;
    grid-column: 1;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center;
    ${space};
    ${layout};
`

const MenuWrapper = styled.div`
    width: 100%;
    display: flex;
    background-color: #f5f5f5;
    transition: background-color 0.2s ease;

    &:hover {
        background-color: #FFF;
    }
`

/* THE WALL CARD
 *
 * A label and a picture, in that order: the words sit above the image at its
 * top left rather than over it, and they are there whether or not anything is
 * hovering. The old card hid its title until the pointer arrived, which made
 * the wall unreadable at a glance and meant a phone - with no pointer to
 * arrive - needed a rule of its own to see anything at all.
 *
 * Hover trades one for the other. At rest the words are at full black and the
 * picture is held back a tenth; hovering brings the picture up to full and
 * takes the words down to the same 0.6 the menu links use. Nothing moves, and
 * the card that is being pointed at is the one whose picture is brightest.
 */

/* Pure black, which is NOT blk00 (#0F0F10) - the token every other line of
   type on the site uses. Drawn that way, and kept as its own constant so it
   reads as a decision rather than a token someone forgot to reach for. */
const LABEL_INK = '#000000';
const LABEL_SIZE = '10px';
/* The same 0.6 the menu and footer links fade to. */
const LABEL_HOVER = 0.6;
/* The picture is held back at rest so that hovering has somewhere to go. */
const SHOT_REST = 0.9;

const Label = styled.div`
    /* The site's small type: Geist Regular at 10 set solid, tracked half a
       pixel. The same setting as the menu's address and every line in the
       footer, so the whole site has one size of small. */
    font-family: ${(props) => props.theme.layout.uiStack};
    font-weight: ${(props) => props.theme.layout.uiRegular};
    font-size: ${LABEL_SIZE};
    line-height: 1;
    letter-spacing: 0.5px;
    color: ${LABEL_INK};
    transition: opacity 0.2s ease;

    /* Name and kind on one line, with a dot between them, the same setting
       the archive strip uses: at 10px a stacked pair reads as two weak lines
       rather than one label.

       Only once there is room for it. Below S the wall goes two cards across
       at about 177 wide, and the longest of these labels - STORYTELLER, with
       both of its disciplines - wants 224. The archive strip can let a long
       caption run past its lockup because what it runs into is a column gap
       wide enough to swallow it; here the gutter is a few pixels and the
       overrun would land on the next card. So the phone keeps the stack,
       which is what it has always had and has room for. */
    @media (min-width: ${(props) => props.theme.breakpoints.S}) {
        display: flex;
        align-items: baseline;
        gap: 0.45em;
        white-space: nowrap;
    }
`

const Name = styled.div`
    text-transform: uppercase;
`

const Kind = styled.div`
    /* The dot belongs to the kind rather than sitting between the two as its
       own element, so a project with no kind yet shows a bare name and not a
       name trailing a dot into nothing. Two of the projects carry no kind,
       and on the phone's two lines the min-height is still what stops their
       cards standing a line shorter than the rest and breaking the row; on
       one line the name holds the line open on its own. */
    /* Still held open on the phone, where the two lines remain. */
    min-height: ${LABEL_SIZE};

    @media (min-width: ${(props) => props.theme.breakpoints.S}) {
        min-height: 0;

        &:not(:empty)::before {
            content: '·';
            margin-right: 0.45em;
        }
    }
`

/* The picture is the shape, not the card: the card is as tall as the label
   plus this.

   The shape is the WALL's to decide now, at each of its three fields, rather
   than this file's. It used to be written here - square on a phone, landscape
   on a tablet, and only above 1400 the ratio the caller asked for - so the
   wall could compose a row at 775 and have its shapes overruled on the way
   down to the screen. A card that is 4x5 in the placement table is 4x5.

   `$ratio` takes either one shape for every width, or three smallest-first,
   which is the order layout/wall.js writes its fields in. The widths they
   change at are read from that same file rather than restated here, because
   a card whose column changes at one width and whose shape changes at
   another is a card that is briefly neither - 4x5 in a slot cut for 5x4,
   for the two hundred pixels where the two rules disagree. One source. */
const shapeAt = (ratio, band) => (Array.isArray(ratio) ? ratio[band] : ratio);

const Frame = styled.div`
    width: 100%;
    overflow: hidden;
    background-color: #f5f5f5;

    ${(props) => (props.$ratio
    ? css`
        ${FIELDS.map(({ from }, band) => {
            const rule = `aspect-ratio: ${shapeAt(props.$ratio, band)};`;
            return from ? `@media (min-width: ${from}) { ${rule} }` : rule;
        }).join('\n        ')}
      `
    /* Given none, the card keeps the shape it always had. Work and anything
       else reading this component are untouched by the new wall. */
    : css`
        aspect-ratio: ${props.theme.layout.ratio.portrait};

        @media (min-width: ${props.theme.breakpoints.M}) {
            aspect-ratio: ${props.theme.layout.ratio.landscape};
        }
      `)}
`

const Shot = styled.img`
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center;
    opacity: ${SHOT_REST};
    transition: opacity 0.2s ease;
`

const ThumbLink = styled(Link)`
    ${width};
    ${layout};
    ${space};
    display: flex;
    flex-direction: column;
    /* Label to picture. Tight rather than the snug that separates the cards
       from each other, so the words read as belonging to the picture under
       them and not as a row of their own. */
    gap: ${(props) => props.theme.layout.gap.tight};
    text-decoration: none;
    color: inherit;
    /* No card is held back. One used to be: a project whose folder was
       still empty rendered the whole card at half strength, label and all.
       On a wall where every frame is a photograph that read as a fault in
       the picture rather than as a state of the project, and it took the
       one card it touched out of the row it was meant to sit in. A project
       either belongs on the wall or it does not. */

    /* The lift, on cards that take it. A locked card stays at rest - it is
       still a link and still shows the hand, it just does not brighten,
       because brightening is an invitation and the page behind it will ask
       for a password before it shows anything. Which projects are locked is
       read from data/projectsMetadata.js, the same field the gate itself
       reads, so the two cannot disagree. Unlocked is the default. */
    ${(props) => props.$hover && css`
        &:hover ${Shot} {
            opacity: 1;
        }

        &:hover ${Label} {
            opacity: ${LABEL_HOVER};
        }
    `}
`

/* A card falls back to splitting its title on the comma when it is given no
   label of its own - "Canoo, Brand" becomes Canoo / Brand. Every project in
   projects.js now carries an explicit name and kind, so this only catches a
   new one added without them: a rough label beats a blank card. */
const splitTitle = (title = '') => {
    const at = title.indexOf(',');
    if (at === -1) return { name: title.trim(), kind: '' };
    return { name: title.slice(0, at).trim(), kind: title.slice(at + 1).trim() };
};

export const BlockImg = (props) => {
  return (
    <ThemeProvider theme={base}>
      {/* ratio is passed as a transient prop: styled-system's `layout` would
          read a plain width/height and emit them as CSS, fighting the 100%. */}
      <BImage {...picture(props.image)} p="none" loading="lazy" $ratio={props.ratio} />
    </ThemeProvider>
  )
};

const BVideo = styled.video`
  flex-grow: 1;
  width: 100%;
  height: auto;
  object-fit: cover;
  margin: 0;
  ${space};
  ${layout};
`;

/* 3/2 only because that is what every clip here used to be. The frame is
   object-fit: cover, so a shape that is not the file's own silently crops it
   - a 16:9 clip in a 3:2 frame is the wider of the two, so it fills the
   height and loses about a sixth of its width, eight per cent off each
   side. On a brand guide that is the artwork. Pass the file's own
   dimensions and nothing is cut. */
export const BlockVideo = ({ video, phone, poster, ratio = '3 / 2' }) => {
  const filmRef = useNearFilm(filmFor(video, phone), poster && lightPicture(poster));

  return (
    <ThemeProvider theme={base}>
      <BVideo
        ref={filmRef}
        p="none"
        muted={true}
        loop={true}
        playsInline={true}
        style={{ aspectRatio: ratio }}
        onError={(e) => {
          console.error('Video failed to load:', video);
          e.target.style.display = 'none';
        }}
      />
    </ThemeProvider>
  )
};

export const BlockTwoLn50 = (props) => {
  return (
    <ThemeProvider theme={base}>
      <BlockContainer width={[1, 1, 1 / 2, 1 / 2]} >
        <Wrap padding="snug" pb="loose" display={"block"}>
          <Type fontFamily={[0]} color="grey" size="S">{props.title}</Type>
          <Type fontFamily={[0]} color="navy20" size="S">{props.body}</Type>
        </Wrap>
      </BlockContainer>
    </ThemeProvider>
  )
};

export const BlockTwoLn100 = (props) => {
  return (
    <ThemeProvider theme={base}>
      <BlockContainer width={[1, 1, 1, 1]}>
        <Wrap padding="none" pb="none">
          <ImgBlock2 src={props.image} pb="none" />
          <Type as="h2" fontFamily={[0]} color="navy10" size="S">{props.title}</Type>
          <Type color="black" size="S">{props.body}</Type>
        </Wrap>
      </BlockContainer>
    </ThemeProvider>
  )
};

export const Blockitem = (props) => {
  return (
    <ThemeProvider theme={base}>
      <Wrap padding="snug" pb="snug" flexDirection="column">
        <ImgBlock2 src={props.image} pb="tight" />
        <Type pb="tight" fontFamily={[0]} color="lightgrey" size="M">{props.title}</Type>
        <Type pb="" pr="loose" fontFamily={[0]} color="black" size="M">{props.body}</Type>
      </Wrap>
    </ThemeProvider>
  )
};

export const BlockMenu = (props) => {
  const navigate = useNavigate();

  const navigateHome = () => {
    navigate('/');
  };
  const navigateShop = () => {
    navigate('/Shop');
  };

  return (
    <ThemeProvider theme={base}>
      <MenuWrapper>
        <Wrap width="100%">
          <Button fontFamily={[0]} width="25%" fontSize={base.text.size.M} fontWeight={base.text.weight.reg} padding="snug" variant="default" flexGrow="1" textAlign="left" onClick={navigateHome}> Work </Button>
          <Button fontFamily={[0]} width="25%" fontSize={base.text.size.M} fontWeight={base.text.weight.reg} padding="snug" variant="default" flexGrow="1" textAlign="left" onClick={navigateShop}> Shop </Button>
        </Wrap>
      </MenuWrapper>
    </ThemeProvider>
  )
};





/* The footer is a film over the colophon: see components/blocks/Colophon.js
   and components/blocks/BlockScrub.js. The name stays BlockFooter because
   App.js and the page wrappers ask for it by that name, and what the footer
   IS changed, not where it goes. */

/* The film is the footer's ground, not a band above it: the colophon sits
   inside the scrub block so the whole footer is one surface the cursor runs
   along. Height comes from the colophon, so the footer is never taller than
   what it has to say.

   contain, not cover: the clip is a drawing, and a drawing cropped to a band
   is a fragment of itself. Letterboxing it keeps the whole figure, which is
   the thing worth seeing. */
const FOOTER_FILM = '/images/01-video-1.mp4';

export const BlockFooter = () => {
  return (
    <ThemeProvider theme={base}>
      <BlockScrub video={FOOTER_FILM} fit="contain">
        <Colophon />
      </BlockScrub>
    </ThemeProvider>
  )
};


export const BlockThumb = (props) => {
  const { width, imgHover, imgPoster, title, name, kind, ratio, locked, ...restProps } = props;

  /* One frame, always the better one.
  
     These cards used to swap on hover: the client's logo on a flat field,
     and under the cursor the work itself. That put the weaker image in
     front - a wall of logos is a client list, where a wall of photographed
     work is a portfolio - and it showed the good one only to visitors with
     a pointer, so on a phone the reveal never happened at all. Two
     experiences, and the better one was the hidden, conditional, minority
     case.
  
     So the second frame is simply the frame. imgHover keeps its name
     because the field in projects.js and the files on disk are still called
     hover; the name is now about where these images came from, not when
     they show. Nothing here needs state, a media query or a preload any
     more: the card is markup. */
  const displayImage = imgHover || props.img;
  const fallback = splitTitle(title);
  const line1 = name || fallback.name;
  const line2 = kind !== undefined ? kind : fallback.kind;

  /* A frame may be a moving one. The field is still called hover and still
     holds one path; the extension decides which element renders it, so a
     project becomes a film by changing its file and nothing else.

     It renders through Shot either way, via `as`. The hover lift lives on
     ThumbLink as `&:hover ${Shot}`, which matches on Shot's own class - so
     a second styled component for video would have been a second class the
     hover rule does not know, and the one card that moves would have been
     the one card that does not answer the cursor.

     Silent, looping, inline, and started by the browser rather than by a
     click: a card is not a player, it has no controls, and a wall that
     made noise would be indefensible. */
  const isFilm = /\.mp4($|\?)/i.test(displayImage || '');
  const filmRef = useNearFilm(isFilm ? displayImage : null, imgPoster && lightPicture(imgPoster));

  const media = isFilm
    ? {
        as: 'video',
        ref: filmRef,
        loop: true,
        muted: true,
        playsInline: true,
        /* The film and its first picture arrive as the card comes near the
           screen; see hooks/useNearFilm.js. */
        /* The label above already names the project. To a screen reader
           this is a decorative loop of the same thing. */
        'aria-hidden': 'true',
      }
    : { ...picture(displayImage, cardSizes(displayImage)), alt: title, loading: 'lazy' };

  return (
    <ThemeProvider theme={base}>
      <ThumbLink {...restProps} width={width} to={props.to} $hover={!locked}>
        <Label>
          <Name>{line1}</Name>
          <Kind>{line2}</Kind>
        </Label>

        <Frame $ratio={ratio}>
          <Shot {...media} />
        </Frame>
      </ThumbLink>
    </ThemeProvider>
  )
}

export const BlockThumbFont = (props) => {
  const { width, ...restProps } = props;
  return (
    <ThemeProvider theme={base}>
      <ThumbnailFont {...restProps} width={width} height={['auto']} display="flex" flexDirection="column" to={props.to}>
        <ImgBlock2 height={props.height} src={props.img} to={props.linkto} side={props.side} />
        <Container display="flex" flexDirection="row" justifyContent={"space-between"} alignItems={["center"]}>
        <Type fontFamily={[0]} size="S" p="snug" >{props.title}</Type>
        <Button padding="snug" fontFamily={[0]} size="S" variant="footer" to={props.to} > BUY IT </Button>
        </Container>
      </ThumbnailFont>
    </ThemeProvider>
  )
}

export const BlockThumbFull = (props) => {
  const { width, ...restProps } = props;
  return (
    <ThemeProvider theme={base}>
      <Thumbnail {...restProps} width={width} height={["350px","400px", "450px","500px"]}to={props.to}>
        <Type fontFamily={[0]} size="S" p="snug">{props.title}</Type>
      </Thumbnail>
    </ThemeProvider>
  )
}


export const BlockType = (props) => {
  return (
    <ThemeProvider theme={base}>
      <Wrap pl="snug" flexDirection={['column', 'column', 'column', 'column']} flexWrap="wrap" justifyContent="center" width={[3 / 4, 2 / 3, 1 / 2, 1 / 2]}>
        <Type as="h2" fontFamily={[0]} size="S" >{props.title}</Type>
        <Type fontFamily={[0]} color={'blk40'} size="S">{props.body}</Type>
      </Wrap>
    </ThemeProvider>
  )
}



export const BlockHeader = ({ title, description, buttonText, handleBuyClick, zIndex }) => {
  return (
    <ThemeProvider theme={base}>
      <Wrap width={["100%", "100%", "100%", "100%"]} position='fixed' top='0' flexDirection={['row']} zIndex='999' height={["64px", "64px", "64px", "64px"]}>
        <Wrap flexGrow={["6", "6", "6", "6"]} p="snug" flexDirection='column' justifyContent="center">
          <Type as="h2" fontFamily={[0]} size="S" fontWeight='600'>{title}</Type>
          <Type as="h2" fontFamily={[0]} size="S" fontWeight='400'>{description}</Type>
        </Wrap>
        <Wrap p="tight">
          <Button fontFamily={[0]} size="S" p="snug" flexShrink="1" fontWeight='600' variant="primaryR" fle onClick={handleBuyClick} >{buttonText}</Button>
        </Wrap>
      </Wrap>
    </ThemeProvider>
  )
}

export const BlockList = ({ title, description }) => {
  return (
    <ThemeProvider theme={base}>
      <Wrap width={["100%"]} borderBottom="1px grey solid">
        <Wrap flexGrow='4' width={["50%"]} pt="tight" pb="tight" flexDirection='row' justifyContent="left">
          <Type fontFamily={[0]} color={['blk70']} variant='' size="S">{title}</Type>
        </Wrap>
        <Wrap flexGrow='4' width={["50%"]} pt="tight" pb="tight" flexDirection='row' justifyContent="left">
          <Type fontFamily={[0]} color={['blk50']} variant='' size="S">{description}</Type>
        </Wrap>
      </Wrap>
    </ThemeProvider>
  )
}

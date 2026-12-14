import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import styled, { ThemeProvider, css } from "styled-components";
import { color, space, layout, flexbox, position, width, zIndex } from "styled-system";

import { base } from '../theme';
import { Thumbnail, ThumbnailFont, Wrap, Button, Container } from './Core';
import { Type } from '../components/layout/Type';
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
`

const Name = styled.div`
    text-transform: uppercase;
`

const Kind = styled.div`
    /* Held open even when there is nothing to put in it. Two of the projects
       carry no second line yet, and without this their cards would stand a
       line taller than the rest and break the row. */
    min-height: ${LABEL_SIZE};
`

/* The picture is the shape, not the card: the card is as tall as the label
   plus this. One ratio per orientation, so it reads the same at 375px and at
   1900px - portrait below M, landscape from M up, which is the same width
   where the wide cards stop spanning the full row. */
const Frame = styled.div`
    width: 100%;
    overflow: hidden;
    background-color: #f5f5f5;

    ${(props) => (props.$ratio
    /* Given a ratio, the card follows the wall's three-step shape: square on
       a phone, landscape on a tablet, and on a wide screen whatever shape the
       project was set. */
    ? css`
        aspect-ratio: ${props.theme.layout.ratio.square};

        @media (min-width: ${props.theme.breakpoints.S}) {
            aspect-ratio: ${props.theme.layout.ratio.landscape};
        }

        @media (min-width: ${props.theme.breakpoints.L}) {
            aspect-ratio: ${props.$ratio};
        }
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
    /* A card with nothing behind it yet is held back as a whole - the label
       with it, because a readable name on an unreachable page is a worse
       offer than a quiet one. */
    opacity: ${(props) => props.$dim};

    &:hover ${Shot} {
        opacity: 1;
    }

    &:hover ${Label} {
        opacity: ${LABEL_HOVER};
    }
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
      <BImage src={props.image} p="none" loading="lazy" $ratio={props.ratio} />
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
export const BlockVideo = ({ video, ratio = '3 / 2' }) => {
  return (
    <ThemeProvider theme={base}>
      <BVideo
        src={video}
        p="none"
        autoPlay={true}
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
  const { width, imgHover, title, name, kind, opacity = 1, ratio, ...restProps } = props;
  const [isHovered, setIsHovered] = useState(false);
  const [isNarrow, setIsNarrow] = useState(false);

  /* The alternate frame is the only thing here that needs JS: it is a change
     of src, which CSS cannot make. The width it watches is the M token, not a
     900 written out again - the card's own ratio turns over at the same
     place, and the two have to agree. */
  useEffect(() => {
    const query = window.matchMedia(`(max-width: ${parseInt(base.breakpoints.M, 10) - 1}px)`);
    const read = () => setIsNarrow(query.matches);

    read();
    query.addEventListener('change', read);
    return () => query.removeEventListener('change', read);
  }, []);

  /* Warms the alternate frame so the swap on hover is instant rather than a
     blank beat while it downloads. Nothing reads the result - it is the
     browser cache that is being written to, not any state here. */
  useEffect(() => {
    if (!imgHover) return;
    const warm = new Image();
    warm.src = imgHover;
  }, [imgHover]);

  /* No pointer on a narrow screen, so there is no hover to reveal the second
     frame with; it simply shows instead of the first. */
  const displayImage = (isNarrow || isHovered) && imgHover ? imgHover : props.img;
  const fallback = splitTitle(title);
  const line1 = name || fallback.name;
  const line2 = kind !== undefined ? kind : fallback.kind;

  return (
    <ThemeProvider theme={base}>
      <ThumbLink
        {...restProps}
        width={width}
        to={props.to}
        $dim={opacity}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <Label>
          <Name>{line1}</Name>
          <Kind>{line2}</Kind>
        </Label>

        <Frame $ratio={ratio}>
          <Shot src={displayImage} alt={title} loading="lazy" />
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

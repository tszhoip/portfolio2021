import React from 'react';
import styled from 'styled-components';
import { Gallery, Item } from 'react-photoswipe-gallery'
import "photoswipe/dist/photoswipe.css";
import "photoswipe/dist/default-skin/default-skin.css";

const ImageGallery = styled.div`
    width: 100%;
    display: grid;
    overflow: hidden;
    @media only screen and (min-width : ${(props) => props.theme.breakpoints.S}) {
      grid-template-columns: ${props => props.gtcM};
    }
    @media only screen and (min-width : ${(props) => props.theme.breakpoints.M}) {
      grid-template-columns: ${props => props.gtcM};
    }
    @media only screen and (min-width : ${(props) => props.theme.breakpoints.L}) {
      grid-template-columns: ${props => props.gtcD};
    }
    @media only screen and (min-width : ${(props) => props.theme.breakpoints.XL}) {
      grid-template-columns: ${props => props.gtcD};
    }
`
const ImgGrid = styled.img`
    object-fit: contain;
    cursor: pointer;
    width: calc(100% - 32px);
    padding: 16px;
    grid-column: span ${props => props.colSpan};
    grid-row: span ${props => props.colRow};
    &:hover{
    background-color: #f5f5f5;
        }
     &:active{
    background-color: #f5f5f5;
     }
     @media only screen and (min-width : ${(props) => props.theme.breakpoints.S}) {
      height: auto;
  }
  @media only screen and (min-width : ${(props) => props.theme.breakpoints.M}) {
    height: auto;
  }
  @media only screen and (min-width : ${(props) => props.theme.breakpoints.L}) {
    height: auto;
  }
  @media only screen and (min-width : ${(props) => props.theme.breakpoints.XL}) {
    height: auto;
  }
`

export const BlockImgPlay = (props) => {

  const hasImages = Array.isArray(props.images)

  return (
    <div>
      {
        hasImages &&
        <ImageGallery gtcD={props.gtcD} gtcM={props.gtcM} >
          <Gallery
            id="simple-gallery"
            options={{
              closeOnScroll: true,
              shareEl: false,
              arrowPrevTitle: "asd",
              fullscreenEl: (props) => (
                <span {...props} style={{ color: "red" }}>
                  f
                </span>
              )
            }}
          >
            {props.images.map((imgInfo, index) => {
              const { img, colSpan = 1, rowSpan = 1 } = imgInfo
              return <Item
                key={index}
                original={img}
                BlockThumb={img}
                width="1024"
                height="1024"
              >
                {({ ref, open }) => (
                  <ImgGrid ref={ref} onClick={open} src={img} colSpan={colSpan} rowSpan={rowSpan} objfit={props.objfit} />
                )}
              </Item>
            }
            )}
          </Gallery>
        </ImageGallery>
      }
    </div>
  )
}




export const BlockImgCon = (props) => {

  const hasImages = Array.isArray(props.images)

  return (
    <div>
      {
        hasImages &&
        <ImageGallery gtcD={props.gtcD} gtcM={props.gtcM} >
          <Gallery
            id="simple-gallery"
            options={{
              closeOnScroll: true,
              shareEl: false,
              arrowPrevTitle: "asd",
              fullscreenEl: (props) => (
                <span {...props} style={{ color: "red" }}>
                  f
                </span>
              )
            }}
          >
            {props.images.map((imageUrl, index) => <Item
              key={index}
              original={imageUrl}
              BlockThumb={imageUrl}
              width="1024"
              height="1024"
            >
              {({ ref, open }) => (
                <ImgGrid ref={ref} onClick={open} src={imageUrl} objfit={props.objfit} />
              )}
            </Item>)}
          </Gallery>
        </ImageGallery>
      }
    </div>
  )
}


export const BlockImgProj = (props) => {

  const hasImages = Array.isArray(props.images)
  // const smallItemStyles = {
  //   cursor: "pointer",
  //   objectFit: "cover",
  //   width: "100%",
  //   Height: "100%"
  // };

  return ( 
    <div> 
{
      hasImages &&
      <ImageGallery gtcD={props.gtcD} gtcM={props.gtcM} >
        <Gallery
          id="simple-gallery"
          options={{
            closeOnScroll: true,
            shareEl: false,
            arrowPrevTitle: "asd",
            fullscreenEl: (props) => (
              <span {...props} style={{ color: "red" }}>
                f
              </span>
            )
          }}
        >
          {props.images.map((imgInfo, index) => {
            const { img, colSpan = 1, rowSpan = 1 } = imgInfo
            return <Item
              key={index}
              original={img}
              BlockThumb={img}
              width="2000"
              height="2000"
              
            >
              {({ ref, open }) => (
                <ImgGrid ref={ref} onClick={open} src={img} colSpan={colSpan} rowSpan={rowSpan} objfit={props.objfit} />
              )}
            </Item>
          }
          )}
        </Gallery>
      </ImageGallery>
    }</div> 
  )
}




export const SectionImg = (props) => {

  const hasImages = Array.isArray(props.images)

  return (
    <div>
      {
        hasImages &&
        <ImageGallery gtcD={props.gtcD} gtcM={props.gtcM} >
          <Gallery
            id="simple-gallery"
            options={{
              closeOnScroll: true,
              shareEl: false,
              arrowPrevTitle: "asd",
              fullscreenEl: (props) => (
                <span {...props} style={{ color: "red" }}>
                  f
                </span>
              )
            }}
          >
            {props.images.map((imgInfo, index) => {
              const { img, colSpan = 1, rowSpan = 1 } = imgInfo
              return <Item
                key={index}
                original={img}
                BlockThumb={img}
                width="1024"
                height="1024"
              >
                {({ ref, open }) => (
                  <ImgGrid ref={ref} onClick={open} src={img} colSpan={colSpan} rowSpan={rowSpan} objfit={props.objfit} />
                )}
              </Item>
            }
            )}
          </Gallery>
        </ImageGallery>
      }
    </div>
  )
}
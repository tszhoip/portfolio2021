import React from 'react';
import { BlockImg, Blockitem } from '../component/Block';
import { Container } from '../component/Core';
import ca1 from '../assets/logo/lo01.jpg';
import ca2 from '../assets/logo/lo01.jpg';
import ca3 from '../assets/logo/lo01.jpg';
import ca4 from '../assets/logo/lo01.jpg';
import ca5 from '../assets/logo/lo01.jpg';
import ca6 from '../assets/logo/lo01.jpg';


function CanooB() {
  const ImgSet = [
    { img: ca1, colSpan: 2, rowSpan: 1 },
    { img: ca2 },
    { img: ca3 },
    { img: ca4 },
    { img: ca5 },
    { img: ca6 }
  ]

  return (
    <Container width={[1]} flexDirection='column' flexWrap="wrap" alignItems="center">
      <Container width={[1]} flexWrap="wrap" maxWidth={["1440px"]} pb="loose">
        <Container width={[1, 1 / 2, 1 / 2, 1 / 2]} flexDirection={[1]} flexWrap="wrap">
          <Blockitem
            title="Title"
            body="Joy &amp; Peace"
          />
          <Blockitem
            title="Credit"
            body="Design Lead - Tsz Ho Ip"
          />
          <Blockitem
            title="Yr"
            body="2024"
          />
        </Container>
        <Container width={[1, 1 / 2, 1 / 2, 1 / 2]} flexDirection={[1]} flexWrap="wrap">
          <Blockitem
            title="Description / EN "
            body="JOY & PEACE symbolizes European footwear excellence with unique designs and exquisite Italian craftsmanship, providing a distinct sense of joy and harmony for each esteemed customer. Evolving into a European Goods Galleria, the brand now caters to the fashion-forward aspirations of young individuals."
          />
          <Blockitem
            title="說明 / CN"
            body="JOY &amp; PEACE 以獨特的設計和精湛的意大利工藝，象徵歐洲鞋履的卓越品質，為每一位尊貴的顧客帶來獨特的歡樂與和諧感。品牌現已發展成為歐洲精品廊，迎合年輕人對時尚的追求。"
          />
        </Container>
      </Container>
      {ImgSet.map((imageObject) => (
        <BlockImg key={imageObject.img} image={imageObject.img} />
      ))}
    </Container>
  );
}

export default CanooB;

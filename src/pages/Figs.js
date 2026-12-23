import React from 'react';
import { BlockImg, Blockitem } from '../component/Block';
import { Container } from '../component/Core';
import ca1 from '../assets/logo/lo01.jpg';
import ca2 from '../assets/logo/lo01.jpg';
import ca3 from '../assets/logo/lo01.jpg';
import ca4 from '../assets/logo/lo01.jpg';
import ca5 from '../assets/logo/lo01.jpg';
import ca6 from '../assets/logo/lo01.jpg';
import ca7 from '../assets/logo/lo01.jpg';
import ca8 from '../assets/logo/lo01.jpg';
import ca9 from '../assets/logo/lo01.jpg';
import ca10 from '../assets/logo/lo01.jpg';
import { flexDirection } from 'styled-system';


function CanooB() {

  const ImgCanooB = [
    { img: ca1, colSpan: 2, rowSpan: 1 },
    { img: ca2 },
    { img: ca3 },
    { img: ca4 },
    { img: ca5 },
    { img: ca6 },
    { img: ca7 },
    { img: ca8 },
    { img: ca9 },
    { img: ca10 }
  ]

  return (
    <Container width={[1]} flexDirection='column' flexWrap="wrap" alignItems="center">
      <BlockImg image={ca1} />
      <Container width={[1]} flexWrap="wrap" maxWidth={["1440px"]} pb="loose">
        <Container width={[1, 1 / 2, 1 / 2, 1 / 2]} flexDirection={[1]} flexWrap="wrap">
          <Blockitem
            title="Title"
            body="FIGS"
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
            body="Project description coming soon."
          />
        </Container>
      </Container>
      <BlockImg image={ca2} />
      <BlockImg image={ca3} />
      <BlockImg image={ca4} />
      <BlockImg image={ca5} />
      <BlockImg image={ca6} />
      <BlockImg image={ca7} />
      <BlockImg image={ca8} />
      <BlockImg image={ca9} />
      <BlockImg image={ca10} />
    </Container>
  );
}

export default CanooB;

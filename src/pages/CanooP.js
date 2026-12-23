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


function CanooP() {

  const ImgSet = [
    { img: ca1 },
    { img: ca2 },
    { img: ca3 },
    { img: ca4 },
    { img: ca5 },
    { img: ca6 },
    { img: ca7 }
  ]

  return (
    <Container width={[1]} flexDirection='column' flexWrap="wrap" alignItems="center">
      <BlockImg image={ca1} />
      <Container width={[1]} flexWrap="wrap" maxWidth={["1440px"]} pb="loose">
        <Container width={[1, 1 / 2, 1 / 2, 1 / 2]} flexDirection={[1]} flexWrap="wrap">
          <Blockitem
            title="Title"
            body="Canoo Design Process"
          />
          <Blockitem
            title="Credit"
            body="Design Lead - Tsz Ho Ip"
          />
          <Blockitem
            title="Yr"
            body="2018 – Present"
          />
        </Container>
        <Container width={[1, 1 / 2, 1 / 2, 1 / 2]} flexDirection={[1]} flexWrap="wrap">
          <Blockitem
            title="Description / EN "
            body="Canoo, an electric vehicle startup, has been at the forefront of innovative mobility solutions since 2018. Process is always an important way to explore and discover."
          />
          <Blockitem
            title="說明 / CN"
            body="Canoo 是一家電動車初創公司，自 2018 年起一直走在創新出行方案的前沿。流程始終是探索與發現的重要一環。"
          />
        </Container>
      </Container>
      {ImgSet.map((imageObj, index) => (
        <BlockImg key={index} image={imageObj.img} />
      ))}
    </Container>
  );
}

export default CanooP;

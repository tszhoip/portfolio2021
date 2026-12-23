import React from 'react';
import cd1 from '../assets/canood/CD-1- 1.jpg';
import cd2 from '../assets/canood/CD-1- 2.jpg';
import cd3 from '../assets/canood/CD-1- 3.jpg';
import cd4 from '../assets/canood/CD-1- 4.jpg';
import cd5 from '../assets/canood/CD-1- 5.jpg';
import cd6 from '../assets/canood/CD-1- 6.jpg';
import cd7 from '../assets/canood/CD-1- 7.jpg';
import cd8 from '../assets/canood/CD-1- 8.jpg';
import cd9 from '../assets/canood/CD-1- 9.jpg';
import cd10 from '../assets/canood/CD-1- 10.jpg';
import cd11 from '../assets/canood/CD-1- 11.jpg';
import cd12 from '../assets/canood/CD-1- 12.jpg';
import cd13 from '../assets/canood/CD-1- 13.jpg';
import cd14 from '../assets/canood/CD-1- 14.jpg';
import cd15 from '../assets/canood/CD-1- 15.jpg';
import { BlockImg, Blockitem } from '../component/Block';
import { Container, Wrap, Text } from '../component/Core';
import { ThemeProvider } from "styled-components";
import { base } from '../theme';

function CanooDesignSystem() {
  const ImgSet = [
    cd1,
    cd2,
    cd3,
    cd4,
    cd5,
    cd6,
    cd7,
    cd8,
    cd9,
    cd10,
    cd11,
    cd12,
    cd13,
    cd14,
    cd15
  ]

  return (
    <ThemeProvider theme={base}>
      <Container width={[1]} flexDirection='column' flexWrap="wrap" alignItems="center">
        <Container width={[1]} flexWrap="wrap" maxWidth={["1440px"]} pb="loose">
          {/* Left Column - Project Info */}
          <Container width={[1, 1 / 2, 1 / 2, 1 / 2]} flexDirection={[1]} flexWrap="wrap">
            <Blockitem
              title="Title"
              body="Canoo, Design System"
            />
            <Blockitem
              title="Role"
              body="Design Lead"
            />
            <Blockitem
              title="Deliverable"
              body="Art Direction, Design System"
            />
          </Container>

          {/* Right Column - Description */}
          <Container width={[1, 1 / 2, 1 / 2, 1 / 2]} flexDirection={[1]} flexWrap="wrap">
            <Blockitem
              title="Project / EN"
              body="To enhance Canoo's design and development processes, we aim to establish a comprehensive design system rooted in functionalism. By addressing the current challenges of misalignment, slow turnaround times, and inconsistent aesthetics, we can streamline workflows, improve code quality, and ensure adherence to our company's minimalist design philosophy. Our solution involves creating a centralized repository of reusable UI components, developing a detailed style guide, implementing a version control system, and providing ongoing training and support. This approach will foster collaboration between design and development teams, accelerate project timelines, and deliver high-quality products that align with our brand identity."
            />
            <Blockitem
              title="項目 / CN"
              body="為了提升 Canoo 的設計與開發流程，我們旨在建立一個以功能主義為根基的綜合設計系統。透過解決當前協作脫節、周轉緩慢和視覺風格不一致的問題，我們可以簡化工作流程、提高程式碼質素，並確保貫徹公司的極簡設計理念。我們的方案包括建立可重用 UI 元件的中央資源庫、制定詳細的風格指南、實施版本控制系統，以及提供持續的培訓和支援。這種方法將促進設計與開發團隊之間的協作，加快項目進度，並交付與品牌形象一致的高質素產品。"
            />
          </Container>
        </Container>

        {/* Image Gallery */}
        {ImgSet.map((image, index) => (
          <BlockImg key={index} image={image} />
        ))}
      </Container>
    </ThemeProvider>
  );
}

export default CanooDesignSystem;

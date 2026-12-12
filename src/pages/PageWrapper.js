import React from 'react';
import { BlockMenuBar } from '../components/blocks/BlockMenuBar';

/* The menu comes before the page so that the spacer it renders - the height it
   gives back on a page with no hero to sit over - lands above the content
   rather than after it. The bar itself is fixed, so where it falls in the DOM
   makes no difference to where it draws. */

const PageWrapper = ({ component }) => (
  <>
    <BlockMenuBar />
    {component}
  </>
);

export default PageWrapper;

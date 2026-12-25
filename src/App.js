import React, { lazy, Suspense } from 'react';
import './style/app.css';

import Home from './pages/Home';
import Work from './pages/Work';
import About from './pages/About';
import Project1 from './pages/work/Project1';
import Project2 from './pages/work/Project2';
import Project3 from './pages/work/Project3';
import Project4 from './pages/work/Project4';
import Project5 from './pages/work/Project5';
import Project6 from './pages/work/Project6';
import Project7 from './pages/work/Project7';
import Project8 from './pages/work/Project8';
import Project9 from './pages/work/Project9';
import Snap from './pages/Snap';
import Terms from './pages/Terms';
import Contact from './pages/Contact';

import { Routes, BrowserRouter as Router, Route, Navigate } from 'react-router-dom';
import { Container } from './component/Core';

import PageWrapper from './pages/PageWrapper';
import { useSoftLocation } from './components/layout/useSoftLocation';
import { BlockFooter } from './component/Block';
import { HiChat } from './components/blocks/HiChat';

/* Pages no menu leads to. A visitor to the home page used to download all of
   them; now each one comes only when its own address is opened. */
const later = (load) => {
  const Page = lazy(load);
  return () => (
    <Suspense fallback={<div style={{ minHeight: '100vh' }} />}>
      <Page />
    </Suspense>
  );
};
const Nike = later(() => import('./pages/Nike'));
const Shopify = later(() => import('./pages/Shopify'));
const CanooB = later(() => import('./pages/CanooB'));
const CanooW = later(() => import('./pages/CanooW'));
const CanooP = later(() => import('./pages/CanooP'));
const CanooDesignSystem = later(() => import('./pages/CanooDesignSystem'));
const Logo = later(() => import('./pages/Logo'));
const Inno = later(() => import('./pages/inno'));
const Library = later(() => import('./pages/Library'));
const DesignSystem = later(() => import('./pages/DesignSystem'));
const ClientAccess = later(() => import('./pages/ClientAccess'));

/* The footer is the portfolio's own - "Have a project in mind?", the contact
   address, the nav. It belongs on every public page and on none of the
   private ones: a client opening the deck they were sent is not a lead to be
   pitched to, and the page should carry their work and nothing else.

   It lives out here rather than inside each page because it is global; this
   wrapper is what lets one route opt out without the other thirty opting in. */
const SiteFooter = ({ pathname }) => {
  if (pathname.toLowerCase().startsWith('/client')) return null;
  return (
    <>
      <BlockFooter />
      <HiChat />
    </>
  );
};

const Pages = () => {
  const location = useSoftLocation();
  return (
      <>
        <Routes location={location}>
          <Route path="/" element={<PageWrapper component={<Home />} />} />
          {/* No PageWrapper: a client sent a link to their own deck gets the
              deck, not the portfolio's navigation. The gate that actually
              protects the files is proxy.js, not this route. */}
          <Route path="/client/:client" element={<ClientAccess />} />
          <Route path="/work" element={<PageWrapper component={<Work />} />}/>
          <Route path="/About" element={<PageWrapper component={<About />} />}/>
          {/* Closed for now, so an old link lands on the home page. To reopen:
              import pages/Shop and put it back here, and add the link in
              components/blocks/BlockMenuBar.js. */}
          <Route path="/Shop" element={<Navigate to="/" replace />} />
          {/* A product page, so it is closed along with the shop. */}
          <Route path="/f-airpro" element={<Navigate to="/" replace />} />
          {/* These two never had their own pictures, only a stand-in logo. The
              page files are kept for when there is work to show. */}
          <Route path="/figs" element={<Navigate to="/work" replace />} />
          <Route path="/joy" element={<Navigate to="/work" replace />} />
          <Route path="/shopify" element={<PageWrapper component={<Shopify />} />} />
          <Route path="/nike" element={<PageWrapper component={<Nike />} />} />
          <Route path="/Inno" element={<PageWrapper component={<Inno />} />} />
          <Route path="/logo" element={<PageWrapper component={<Logo/>} />} />
          <Route path="/CanooB" element={<PageWrapper component={<CanooB/>} />} />
          <Route path="/CanooW" element={<PageWrapper component={<CanooW/>} />} />
          <Route path="/CanooDesignSystem" element={<PageWrapper component={<CanooDesignSystem/>} />} />
          <Route path="/CanooP" element={<PageWrapper component={<CanooP/>} />} />
          <Route path="/snap" element={<PageWrapper component={<Snap/>} />} />
          <Route path="/archive" element={<PageWrapper component={<Snap/>} />} />
          <Route path="/work/canoo-brand" element={<PageWrapper component={<Project1/>} />} />
          <Route path="/work/canoo-system" element={<PageWrapper component={<Project2/>} />} />
          {/* the old numbered URL is live and may be linked, so it redirects
              rather than 404s. Keep one of these per renamed project. */}
          <Route path="/work/project-1" element={<Navigate to="/work/canoo-brand" replace />} />
          <Route path="/work/project-2" element={<Navigate to="/work/canoo-system" replace />} />
          <Route path="/work/project-3" element={<Navigate to="/work/aboard" replace />} />
          <Route path="/work/project-4" element={<Navigate to="/work/coco-robotics" replace />} />
          <Route path="/work/project-5" element={<Navigate to="/work/nike-campaign" replace />} />
          <Route path="/work/aboard" element={<PageWrapper component={<Project3/>} />} />
          <Route path="/work/coco-robotics" element={<PageWrapper component={<Project4/>} />} />
          <Route path="/work/nike-campaign" element={<PageWrapper component={<Project5/>} />} />
          <Route path="/work/project-6" element={<PageWrapper component={<Project6/>} />} />
          <Route path="/work/lululemon-brand" element={<PageWrapper component={<Project7/>} />} />
          <Route path="/work/lululemon-run-id" element={<PageWrapper component={<Project8/>} />} />
          <Route path="/work/persona-robotics" element={<PageWrapper component={<Project9/>} />} />
          {/* The old pages carried another company's terms. One set now, ours. */}
          <Route path="/license" element={<Navigate to="/terms#license" replace />} />
          <Route path="/Privacy" element={<Navigate to="/terms#privacy" replace />} />
          <Route path="/terms" element={<PageWrapper component={<Terms/>} />} />
          <Route path="/contact" element={<PageWrapper component={<Contact/>} />} />
          <Route path="/library" element={<PageWrapper component={<Library/>} />} />
          <Route path="/system" element={<PageWrapper component={<DesignSystem/>} />} />
        </Routes>
        <SiteFooter pathname={location.pathname} />
      </>
  );
};

function App() {
  return (
    <Router>
      <Container width={[1, 1, 1, 1]} display="flex" flexDirection="column" justifyContent="center" alignItems="center">
        <Pages />
      </Container>
    </Router>
  );
}

export default App;

import React, { useEffect, useLayoutEffect, useRef } from 'react';
import { useLocation, useOutlet } from 'react-router-dom';
import SiteHeader from '../../components/public/SiteHeader';
import SiteFooter from '../../components/public/SiteFooter';
import ScrollProgressBar from '../../components/public/ScrollProgressBar';
import ScrollToTopButton from '../../components/public/ScrollToTopButton';
import SlidingStage from '../../components/common/SlidingStage';
import RevealScope from '../../components/common/RevealScope';
import { useContent } from '../../context/ContentContext';

const PAGE_TITLES = {
  '/': 'AMRID PUBLIC SCHOOL | Nursery to Class 8 School in Purnia, Bihar',
  '/about': 'About Us | AMRID PUBLIC SCHOOL - Values, Discipline & Care',
  '/leadership': 'School Leadership | AMRID PUBLIC SCHOOL',
  '/faculty': 'Faculty & Staff | AMRID PUBLIC SCHOOL',
  '/facilities': 'Campus Facilities & Hostels | AMRID PUBLIC SCHOOL',
  '/gallery': 'School Gallery & Campus Life | AMRID PUBLIC SCHOOL',
  '/admissions': 'Admissions 2026–27 | AMRID PUBLIC SCHOOL',
  '/apply': 'Apply for Admission | AMRID PUBLIC SCHOOL',
  '/contact': 'Contact & Campus Location | AMRID PUBLIC SCHOOL'
};

const ROUTE_ORDER = {
  '/': 0,
  '/about': 1,
  '/leadership': 2,
  '/faculty': 3,
  '/facilities': 4,
  '/gallery': 5,
  '/admissions': 6,
  '/apply': 7,
  '/contact': 8
};

export default function PublicLayout() {
  const { pathname } = useLocation();
  const outlet = useOutlet();
  const { content, refreshContent } = useContent();

  useEffect(() => {
    refreshContent();
  }, [pathname, refreshContent]);

  const lastOrderRef = useRef(ROUTE_ORDER[pathname] ?? 0);
  const lastPathRef = useRef(pathname);
  const scrollYRef = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      scrollYRef.current = window.scrollY || 0;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const currentOrder = ROUTE_ORDER[pathname] ?? 0;
  const direction = currentOrder >= lastOrderRef.current ? 'forward' : 'backward';
  const exitOffsetY = lastPathRef.current !== pathname ? scrollYRef.current : 0;

  useLayoutEffect(() => {
    const changed = lastPathRef.current !== pathname;
    lastOrderRef.current = currentOrder;
    lastPathRef.current = pathname;
    document.title = PAGE_TITLES[pathname] || 'AMRID PUBLIC SCHOOL';

    if (changed) {
      scrollYRef.current = 0;
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }
  }, [pathname, currentOrder]);

  return (
    <div className="public-scope">
      <ScrollProgressBar />
      <SiteHeader />
      <main id="app-main" className="page-container-main">
        <SlidingStage activeKey={pathname} direction={direction} exitOffsetY={exitOffsetY}>
          <RevealScope scopeKey={pathname} deps={[content]}>
            {outlet}
          </RevealScope>
        </SlidingStage>
      </main>
      <ScrollToTopButton />
      <SiteFooter />
    </div>
  );
}

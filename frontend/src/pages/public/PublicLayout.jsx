import React, { useEffect, useLayoutEffect, useRef } from 'react';
import { useLocation, useOutlet } from 'react-router-dom';
import SiteHeader from '../../components/public/SiteHeader';
import SiteFooter from '../../components/public/SiteFooter';
import ScrollProgressBar from '../../components/public/ScrollProgressBar';
import ScrollToTopButton from '../../components/public/ScrollToTopButton';
import SlidingStage from '../../components/common/SlidingStage';
import RevealScope from '../../components/common/RevealScope';
import { useContent } from '../../context/ContentContext';

const SITE_BASE_URL = 'https://amrid-public-school.pages.dev';

const PAGE_META = {
  '/': {
    title: 'AMRID PUBLIC SCHOOL | Nursery to Class 8 School in Baisi, Purnia, Bihar',
    description:
      'AMRID PUBLIC SCHOOL (APS) in Fatma Nagar, Mandel, Baisi, Purnia, Bihar. Established 2020, offering Nursery to Class 8 education in English, Hindi & Urdu, foundational Islamic studies, 24/7 CCTV, and separate boys & girls hostels.'
  },
  '/about': {
    title: 'About Us | AMRID PUBLIC SCHOOL — Values, Discipline & Care in Purnia',
    description:
      'Learn about AMRID PUBLIC SCHOOL in Baisi, Purnia, Bihar — our mission, trilingual Nursery to Class VIII curriculum, discipline, and Islamic moral education.'
  },
  '/leadership': {
    title: 'School Leadership | AMRID PUBLIC SCHOOL — Director & Principal',
    description:
      'Messages from Director Md Danish Raza and Principal Md Noorain Raza of AMRID PUBLIC SCHOOL, Fatma Nagar, Mandel, Baisi, Purnia, Bihar.'
  },
  '/faculty': {
    title: 'Faculty & Staff | AMRID PUBLIC SCHOOL, Baisi, Purnia',
    description:
      'Meet our experienced teaching faculty, leadership, and residential hostel care team at AMRID PUBLIC SCHOOL, Purnia, Bihar.'
  },
  '/facilities': {
    title: 'Campus Facilities & Boys/Girls Hostels | AMRID PUBLIC SCHOOL',
    description:
      'Explore safe separate boys & girls residential hostels, 24/7 CCTV surveillance, 3-time nutritious meals, smart classrooms, and campus facilities at AMRID PUBLIC SCHOOL.'
  },
  '/gallery': {
    title: 'School Gallery & Campus Life | AMRID PUBLIC SCHOOL, Purnia',
    description:
      'View campus photos, interactive classrooms, residential hostel rooms, and school event highlights from AMRID PUBLIC SCHOOL, Baisi, Purnia.'
  },
  '/admissions': {
    title: 'Admissions Open | AMRID PUBLIC SCHOOL — Nursery to Class VIII',
    description:
      'Check class eligibility, hostel boarding options, required documents, and admission schedule for AMRID PUBLIC SCHOOL, Baisi, Purnia, Bihar.'
  },
  '/apply': {
    title: 'Apply Online for Admission | AMRID PUBLIC SCHOOL, Purnia',
    description:
      'Submit an online admission enquiry for Nursery to Class VIII (Day Scholar or Boys & Girls Hostel) at AMRID PUBLIC SCHOOL, Baisi, Purnia.'
  },
  '/contact': {
    title: 'Contact & Campus Location | AMRID PUBLIC SCHOOL, Baisi, Purnia',
    description:
      'Contact AMRID PUBLIC SCHOOL in Fatma Nagar, Mandel, Baisi, Purnia, Bihar via phone, WhatsApp, campus map directions, or direct message.'
  }
};

function upsertMeta(attrName, attrValue, contentVal) {
  let el = document.head.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', contentVal);
}

function upsertCanonical(href) {
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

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

    const meta = PAGE_META[pathname] || PAGE_META['/'];
    const canonicalUrl = `${SITE_BASE_URL}${pathname === '/' ? '/' : pathname}`;
    document.title = meta.title;
    upsertMeta('name', 'description', meta.description);
    upsertMeta('name', 'robots', 'index, follow, max-image-preview:large, max-snippet:-1');
    upsertMeta('property', 'og:title', meta.title);
    upsertMeta('property', 'og:description', meta.description);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertCanonical(canonicalUrl);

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

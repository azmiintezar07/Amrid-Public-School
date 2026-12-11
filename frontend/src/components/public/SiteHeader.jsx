import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useContent } from '../../context/ContentContext';
import { acquireScrollLock } from '../../utils/scrollLock';
import ThemeToggle from '../common/ThemeToggle';

const NAV_ITEMS = [
  { to: '/', label: 'Home', end: true },
  { to: '/about', label: 'About' },
  { to: '/leadership', label: 'Leadership' },
  { to: '/faculty', label: 'Faculty & Staff' },
  { to: '/facilities', label: 'Facilities' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/admissions', label: 'Admissions' },
  { to: '/contact', label: 'Contact' }
];

export default function SiteHeader() {
  const { content } = useContent();
  const school = content.school_info || {};
  const [drawerOpen, setDrawerOpen] = useState(false);
  const drawerRef = useRef(null);
  const location = useLocation();

  useEffect(() => {
    setDrawerOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const dialog = drawerRef.current;
    if (!dialog) return;
    if (drawerOpen && !dialog.open) {
      dialog.showModal();
    } else if (!drawerOpen && dialog.open) {
      dialog.close();
    }

    if (!drawerOpen) return undefined;
    return acquireScrollLock();
  }, [drawerOpen]);

  return (
    <>
      <header className="site-header">
        <div className="header-container">
          <Link to="/" className="logo-container" aria-label="AMRID PUBLIC SCHOOL Home">
            <span className="logo-emblem-shell">
              {school.logo_url ? (
                <img
                  src={school.logo_url}
                  alt={`${school.name || 'AMRID PUBLIC SCHOOL'} Logo`}
                  className="school-logo custom-logo-img"
                />
              ) : (
                <svg className="school-logo" viewBox="0 0 100 100" width="44" height="44" aria-hidden="true">
                  <path d="M 50 5 L 85 20 V 55 C 85 75, 50 95, 50 95 C 50 95, 15 75, 15 55 V 20 Z" fill="#10243A" stroke="#E8BD68" strokeWidth="3" />
                  <text x="50" y="60" fontFamily="'Outfit', sans-serif" fontWeight="bold" fontSize="16" fill="#ffffff" textAnchor="middle">APS</text>
                </svg>
              )}
            </span>
            <div className="logo-text">
              <span className="school-title">{school.name || 'AMRID PUBLIC SCHOOL'}</span>
              <span className="school-subtitle">{school.tagline || 'Quality Education & Values'}</span>
            </div>
          </Link>

          <nav className="desktop-nav" aria-label="Main Navigation">
            <ul className="nav-list">
              {NAV_ITEMS.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
                  >
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="nav-actions">
            <ThemeToggle />
            <Link to="/apply" className="btn btn-gold btn-nav">
              Apply Now
            </Link>
            <button
              type="button"
              className="hamburger-menu"
              aria-expanded={drawerOpen}
              aria-controls="mobile-drawer"
              aria-label="Open navigation menu"
              onClick={() => setDrawerOpen(true)}
            >
              <span className="hamburger-bar" />
              <span className="hamburger-bar" />
              <span className="hamburger-bar" />
            </button>
          </div>
        </div>
      </header>

      <dialog
        ref={drawerRef}
        id="mobile-drawer"
        className="mobile-drawer-dialog"
        aria-label="Mobile Navigation Menu"
        closedby="any"
        onClose={() => setDrawerOpen(false)}
        onClick={(e) => {
          if (e.target === drawerRef.current) {
            setDrawerOpen(false);
          }
        }}
      >
        <div className="drawer-header">
          <div className="drawer-logo">
            <span className="school-title">{school.name || 'AMRID PUBLIC SCHOOL'}</span>
          </div>
          <button
            type="button"
            className="drawer-close"
            aria-label="Close menu"
            autofocus
            onClick={() => setDrawerOpen(false)}
          >
            &times;
          </button>
        </div>

        <div className="drawer-theme-wrapper">
          <span>Theme Mode</span>
          <ThemeToggle />
        </div>

        <nav className="drawer-nav" aria-label="Mobile Navigation">
          <ul className="drawer-list">
            {NAV_ITEMS.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) => `drawer-link${isActive ? ' active' : ''}`}
                  onClick={() => setDrawerOpen(false)}
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
          <div className="drawer-actions">
            <Link to="/apply" className="btn btn-gold drawer-cta" onClick={() => setDrawerOpen(false)}>
              Apply Now
            </Link>
          </div>
        </nav>
      </dialog>
    </>
  );
}

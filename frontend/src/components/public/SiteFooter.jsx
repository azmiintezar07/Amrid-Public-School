import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useContent } from '../../context/ContentContext';
import DeveloperModal, { LinkedInLogoIcon } from '../common/DeveloperModal';

export default function SiteFooter() {
  const { content } = useContent();
  const [devModalOpen, setDevModalOpen] = useState(false);
  const school = content.school_info || {};
  const dir = content.director_info || {};
  const prin = content.principal_info || {};
  const contact = content.contact_settings || {};
  const social = content.social_media || {};

  const waNumber = String(social.whatsapp || contact.whatsapp || '8434149789').replace(/[^0-9]/g, '');
  const dirPhone = dir.phone || contact.director_phone || '+91 8434149789';
  const prinPhone = prin.phone || contact.principal_phone || '+91 9693264161';

  return (
    <>
      <a
        href={`https://wa.me/${waNumber}`}
        target="_blank"
        rel="noopener noreferrer"
        className="floating-whatsapp-widget"
        aria-label="Message us on WhatsApp"
      >
        <svg viewBox="0 0 24 24" width="32" height="32" fill="currentColor" aria-hidden="true">
          <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.514 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.724-1.455L0 24zm6.59-4.846c1.6.95 3.188 1.449 4.625 1.45 5.43-.003 9.85-4.427 9.853-9.86.002-2.63-1.023-5.102-2.884-6.964C16.377 1.916 13.91 1.892 11.997 1.892c-5.435 0-9.855 4.425-9.858 9.86-.002 1.81.488 3.579 1.419 5.118l-.993 3.624 3.71-.973zm11.233-6.223c-.302-.15-1.78-.88-2.057-.98-.277-.1-.48-.15-.68.15-.2.3-.77.98-.94 1.18-.17.2-.34.22-.64.07-1.125-.565-1.92-1.01-2.684-2.324-.31-.53.31-.49.88-1.62.09-.19.04-.35-.02-.5-.06-.15-.48-1.16-.66-1.59-.17-.42-.35-.36-.48-.37-.12-.005-.27-.005-.42-.005-.15 0-.4.06-.61.28-.21.23-.8.78-.8 1.9 0 1.12.8 2.2 0.93 2.37.13.17 1.6 2.45 3.88 3.43.54.23 1.0.38 1.34.49.54.17 1.03.15 1.42.09.43-.06 1.78-.73 2.03-1.43.25-.7.25-1.3.17-1.43-.08-.13-.3-.21-.6-.36z" />
        </svg>
        <span className="widget-tooltip">WhatsApp Admissions Desk</span>
      </a>

      <footer className="site-footer">
        <div className="container footer-container">
          <div className="footer-col branding-col">
            <h3 className="footer-title">{school.name || 'AMRID PUBLIC SCHOOL'}</h3>
            <p className="footer-tagline">Established in 2020 &bull; Baisi, Purnia</p>
            <p className="footer-address">{contact.address || 'Fatma Nagar, Mandel, Baisi, Purnia, Bihar, India'}</p>
            <div className="footer-registration">
              <span>School Reg. No.: [{school.reg_number || '21111402026220114055'}]</span>
            </div>
          </div>

          <div className="footer-col links-col">
            <h4 className="footer-col-title">Navigation</h4>
            <ul className="footer-links">
              <li><Link to="/">Home</Link></li>
              <li><Link to="/about">About Us</Link></li>
              <li><Link to="/leadership">School Leadership</Link></li>
              <li><Link to="/faculty">Faculty &amp; Staff</Link></li>
              <li><Link to="/facilities">Campus Facilities</Link></li>
              <li><Link to="/gallery">Photo Gallery</Link></li>
              <li><Link to="/admissions">Admissions Info</Link></li>
              <li><Link to="/apply">Apply Online</Link></li>
              <li><Link to="/contact">Contact Us</Link></li>
            </ul>
          </div>

          <div className="footer-col contact-col">
            <h4 className="footer-col-title">Admissions &amp; Care</h4>
            <p className="footer-contact-item">
              <strong>Director: {dir.name || 'Md Danish Raza'}</strong>
              <a href={`tel:${dirPhone.replace(/[^0-9]/g, '')}`}>{dirPhone}</a>
            </p>
            <p className="footer-contact-item">
              <strong>Principal: {prin.name || 'Md Noorain Raza'}</strong>
              <a href={`tel:${prinPhone.replace(/[^0-9]/g, '')}`}>{prinPhone}</a>
            </p>
            <p className="footer-contact-item" style={{ marginTop: '10px', fontSize: '13px', color: 'rgba(255,255,255,0.7)' }}>
              <strong>Campus Timings:</strong><br />
              <span>{school.school_timings || 'Mon – Sat: 8:00 AM – 2:00 PM'}</span><br />
              <span>Office: {school.office_timings || 'Mon – Sat: 8:00 AM – 3:30 PM'}</span>
            </p>
          </div>

          <div className="footer-col socials-col">
            <h4 className="footer-col-title">Connect With Us</h4>
            <div className="footer-social-row">
              {social.instagram && (
                <a href={social.instagram} target="_blank" rel="noopener noreferrer" className="social-icon social-instagram" aria-label="Instagram" title="Instagram">
                  <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0 3.675a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z" />
                  </svg>
                </a>
              )}
              {social.facebook && (
                <a href={social.facebook} target="_blank" rel="noopener noreferrer" className="social-icon social-facebook" aria-label="Facebook" title="Facebook">
                  <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
                    <path d="M22.675 0h-21.35c-.732 0-1.325.593-1.325 1.325v21.351c0 .731.593 1.324 1.325 1.324h11.495v-9.294h-3.128v-3.622h3.128v-2.671c0-3.1 1.893-4.788 4.659-4.788 1.325 0 2.463.099 2.795.143v3.24l-1.918.001c-1.504 0-1.795.715-1.795 1.763v2.313h3.587l-.467 3.622h-3.12v9.293h6.116c.73 0 1.323-.593 1.323-1.325v-21.35c0-.732-.593-1.325-1.325-1.325z" />
                  </svg>
                </a>
              )}
              {social.youtube && (
                <a href={social.youtube} target="_blank" rel="noopener noreferrer" className="social-icon social-youtube" aria-label="YouTube" title="YouTube">
                  <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
                    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                  </svg>
                </a>
              )}
              <a href={`https://wa.me/${waNumber}`} target="_blank" rel="noopener noreferrer" className="social-icon social-whatsapp" aria-label="WhatsApp" title="WhatsApp">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
                  <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.514 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.724-1.455L0 24z" />
                </svg>
              </a>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <div className="container footer-bottom-container">
            <p>&copy; 2026 {school.name || 'AMRID PUBLIC SCHOOL'}. All Rights Reserved. Reg. No. {school.reg_number || '21111402026220114055'}</p>
            <div className="dev-credit-bar">
              <button
                type="button"
                className="dev-credit-pill"
                onClick={() => setDevModalOpen(true)}
                aria-label="Developed by Saleh Hayat and Intezar Azmi - Contact for Software"
              >
                <span className="dev-credit-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="16 18 22 12 16 6" />
                    <polyline points="8 6 2 12 8 18" />
                  </svg>
                </span>
                <span className="dev-credit-text">
                  Developed by <strong>Saleh Hayat &amp; Intezar Azmi</strong>
                </span>
                <span className="dev-credit-cta">Need Software?</span>
              </button>
              <a
                href="https://www.linkedin.com/in/saleh-hayat-9504ab260/"
                target="_blank"
                rel="noopener noreferrer"
                className="dev-linkedin-badge"
                aria-label="Saleh Hayat on LinkedIn"
                title="Saleh Hayat on LinkedIn"
              >
                <LinkedInLogoIcon size={17} />
              </a>
              <a
                href="https://www.linkedin.com/in/intezar-azmi-585505431/"
                target="_blank"
                rel="noopener noreferrer"
                className="dev-linkedin-badge"
                aria-label="Intezar Azmi on LinkedIn"
                title="Intezar Azmi on LinkedIn"
              >
                <LinkedInLogoIcon size={17} />
              </a>
            </div>
          </div>
        </div>
      </footer>

      <DeveloperModal open={devModalOpen} onClose={() => setDevModalOpen(false)} />
    </>
  );
}

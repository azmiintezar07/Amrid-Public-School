import React from 'react';
import NativeDialog from './NativeDialog';

const DEVELOPERS = [
  {
    id: 'saleh',
    monogram: 'SH',
    name: 'Saleh Hayat',
    role: 'Software Developer',
    phoneDisplay: '+91 8252547587',
    phoneHref: 'tel:+918252547587',
    whatsappHref:
      'https://wa.me/918252547587?text=Hello%20Saleh%2C%20I%20saw%20the%20AMRID%20Public%20School%20website%20and%20would%20like%20to%20discuss%20software%20development.',
    email: 'salehhayat632@gmail.com',
    linkedinUrl: 'https://www.linkedin.com/in/saleh-hayat-9504ab260/'
  },
  {
    id: 'intezar',
    monogram: 'IA',
    name: 'Intezar Azmi',
    role: 'Software Developer',
    phoneDisplay: '+91 8434149789',
    phoneHref: 'tel:+918434149789',
    whatsappHref:
      'https://wa.me/918434149789?text=Hello%20Intezar%2C%20I%20saw%20the%20AMRID%20Public%20School%20website%20and%20would%20like%20to%20discuss%20software%20development.',
    email: 'azmiintezar@gmail.com',
    linkedinUrl: 'https://www.linkedin.com/in/intezar-azmi-585505431/'
  }
];

export function LinkedInLogoIcon({ size = 16, className = '' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={className}
      fill="none"
      aria-hidden="true"
    >
      <rect width="24" height="24" rx="4" fill="#0A66C2" />
      <path
        d="M7.65 9.55H5.15V17.65H7.65V9.55ZM6.4 8.5C7.22 8.5 7.88 7.84 7.88 7.02C7.88 6.21 7.22 5.55 6.4 5.55C5.58 5.55 4.92 6.21 4.92 7.02C4.92 7.84 5.58 8.5 6.4 8.5ZM18.85 17.65H16.36V13.45C16.36 12.45 16.34 11.16 14.96 11.16C13.56 11.16 13.35 12.25 13.35 13.38V17.65H10.86V9.55H13.25V10.66H13.28C13.61 10.03 14.43 9.37 15.64 9.37C18.17 9.37 18.85 11.03 18.85 13.2V17.65Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

export default function DeveloperModal({ open, onClose }) {
  return (
    <NativeDialog
      open={open}
      onClose={onClose}
      className="native-dialog dev-contact-dialog"
      ariaLabelledBy="dev-modal-heading"
    >
      <div className="dev-modal-card">
        <div className="dev-modal-header">
          <div className="dev-identity">
            <span className="dev-kicker">Software Engineering &amp; Web Solutions</span>
            <h2 id="dev-modal-heading" className="dev-name">Development Team</h2>
            <p className="dev-role">Custom websites, admin CMS panels, school portals &amp; full-stack software</p>
          </div>
          <button
            type="button"
            className="dev-modal-close"
            aria-label="Close developer information"
            autofocus
            onClick={onClose}
          >
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <div className="dev-modal-body">
          <div className="dev-capabilities" aria-label="Services">
            <span className="dev-skill-chip">School Websites</span>
            <span className="dev-skill-chip">Admin &amp; CMS Portals</span>
            <span className="dev-skill-chip">Custom Web Apps</span>
            <span className="dev-skill-chip">Cloud &amp; API Systems</span>
          </div>

          <div className="dev-team-grid">
            {DEVELOPERS.map((dev) => (
              <article key={dev.id} className="dev-member-card">
                <div className="dev-member-top">
                  <div className="dev-monogram" aria-hidden="true">{dev.monogram}</div>
                  <div className="dev-member-title">
                    <h3>{dev.name}</h3>
                    <span>{dev.role}</span>
                  </div>
                </div>

                <div className="dev-member-contacts">
                  <a href={dev.phoneHref} className="dev-info-tile">
                    <span className="dev-tile-icon phone" aria-hidden="true">
                      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" />
                      </svg>
                    </span>
                    <span className="dev-tile-meta">
                      <span className="dev-tile-label">Phone / WhatsApp</span>
                      <strong className="dev-tile-value">{dev.phoneDisplay}</strong>
                    </span>
                  </a>

                  <a href={`mailto:${dev.email}`} className="dev-info-tile">
                    <span className="dev-tile-icon mail" aria-hidden="true">
                      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2">
                        <rect width="20" height="16" x="2" y="4" rx="2" />
                        <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                      </svg>
                    </span>
                    <span className="dev-tile-meta">
                      <span className="dev-tile-label">Email Address</span>
                      <strong className="dev-tile-value">{dev.email}</strong>
                    </span>
                  </a>
                </div>

                <div className="dev-actions-row">
                  <a
                    href={dev.whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="dev-action-btn dev-btn-whatsapp"
                  >
                    <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true">
                      <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.514 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.724-1.455L0 24zm6.59-4.846c1.6.95 3.188 1.449 4.625 1.45 5.43-.003 9.85-4.427 9.853-9.86.002-2.63-1.023-5.102-2.884-6.964C16.377 1.916 13.91 1.892 11.997 1.892c-5.435 0-9.855 4.425-9.858 9.86-.002 1.81.488 3.579 1.419 5.118l-.993 3.624 3.71-.973z" />
                    </svg>
                    <span>WhatsApp</span>
                  </a>

                  <a
                    href={dev.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="dev-action-btn dev-btn-linkedin"
                  >
                    <LinkedInLogoIcon size={16} />
                    <span>LinkedIn</span>
                  </a>

                  <a href={`mailto:${dev.email}`} className="dev-action-btn dev-btn-email">
                    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                      <rect width="20" height="16" x="2" y="4" rx="2" />
                      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                    </svg>
                    <span>Email</span>
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </NativeDialog>
  );
}

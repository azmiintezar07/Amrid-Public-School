import React from 'react';
import NativeDialog from '../common/NativeDialog';
import { PhoneIcon, WhatsAppBrandIcon } from '../common/UiIcons';

const CATEGORY_LABELS = {
  leadership: 'School Leadership',
  teaching: 'Teaching Faculty',
  admin: 'Administrative Staff',
  support: 'Support Staff'
};

export default function StaffModal({ member, showPhone = true, onClose }) {
  const categoryTitle = CATEGORY_LABELS[member?.category] || 'Faculty & Staff';
  const initials = (member?.name || 'APS')
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <NativeDialog
      open={Boolean(member)}
      onClose={onClose}
      className="native-dialog staff-dialog"
      ariaLabelledBy="staff-modal-heading"
    >
      {member && (
        <div className="staff-modal-dialog" style={{ boxShadow: 'none', border: 0 }}>
          <button
            type="button"
            className="staff-modal-close"
            aria-label="Close profile dialog"
            autofocus
            onClick={onClose}
          >
            &times;
          </button>
          <div className="staff-modal-body">
            <div className="staff-detail-container">
              <div className="staff-detail-sidebar">
                <div className="staff-detail-photo-box">
                  {member.photo_url ? (
                    <img src={member.photo_url} alt={member.name} className="staff-detail-photo" />
                  ) : (
                    <div className="staff-detail-placeholder">
                      <span>{initials}</span>
                    </div>
                  )}
                </div>
                <span className={`staff-category-pill pill-${member.category || 'teaching'}`}>
                  {categoryTitle}
                </span>
                {showPhone && member.phone && (
                  <div className="staff-detail-actions">
                    <a
                      href={`tel:${member.phone.replace(/[^0-9]/g, '')}`}
                      className="btn btn-blue-solid btn-sm btn-full"
                    >
                      <PhoneIcon size={15} /> <span>Call Staff</span>
                    </a>
                    <a
                      href={`https://wa.me/${member.phone.replace(/[^0-9]/g, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-whatsapp-solid btn-sm btn-full"
                    >
                      <WhatsAppBrandIcon size={16} /> <span>WhatsApp</span>
                    </a>
                  </div>
                )}
              </div>

              <div className="staff-detail-main">
                <h1 id="staff-modal-heading" className="staff-detail-name" style={{ fontSize: '24px' }}>
                  {member.name}
                </h1>
                <p className="staff-detail-designation">{member.designation || 'Staff'}</p>

                <div className="staff-detail-grid">
                  <div className="detail-cell">
                    <span className="detail-cell-label">Qualification</span>
                    <span className="detail-cell-value">{member.qualification || 'Standard Qualification'}</span>
                  </div>
                  <div className="detail-cell">
                    <span className="detail-cell-label">Subject / Area</span>
                    <span className="detail-cell-value">{member.subject || 'All Subjects'}</span>
                  </div>
                  <div className="detail-cell">
                    <span className="detail-cell-label">Experience</span>
                    <span className="detail-cell-value">{member.experience || 'Experienced'}</span>
                  </div>
                  <div className="detail-cell">
                    <span className="detail-cell-label">Department</span>
                    <span className="detail-cell-value">{categoryTitle}</span>
                  </div>
                </div>

                <div className="staff-detail-bio-box">
                  <h4 className="bio-heading">About / Background</h4>
                  <p className="bio-text">
                    {member.bio ||
                      'Dedicated educator at AMRID Public School committed to fostering student knowledge, moral discipline, and personal growth.'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </NativeDialog>
  );
}

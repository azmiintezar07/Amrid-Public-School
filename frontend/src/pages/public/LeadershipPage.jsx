import React from 'react';
import { Link } from 'react-router-dom';
import { useContent } from '../../context/ContentContext';
import PageBanner from '../../components/public/PageBanner';
import FeatureIcon from '../../components/common/FeatureIcon';
import { PhoneIcon, WhatsAppBrandIcon } from '../../components/common/UiIcons';

export default function LeadershipPage() {
  const { content } = useContent();
  const dir = content.director_info || {};
  const prin = content.principal_info || {};
  const contact = content.contact_settings || {};

  const dirPhone = dir.phone || contact.director_phone || '+91 8434149789';
  const prinPhone = prin.phone || contact.principal_phone || '+91 9693264161';

  return (
    <div className="page-view active">
      <PageBanner
        breadcrumb="Leadership"
        tag="SCHOOL GOVERNANCE & MENTORSHIP"
        title="School Leadership"
        description="Experienced leaders dedicated to upholding academic excellence, student discipline, moral integrity, and institutional growth."
      />

      <section className="page-section">
        <div className="container">
          <div className="text-center-wrapper">
            <span className="section-tag">WORDS FROM THE DESK</span>
            <h2 className="section-title">Messages from Our Director &amp; Principal</h2>
            <p className="section-subtitle">Dedicated to the holistic growth of every learner in a disciplined and caring school environment.</p>
          </div>

          <div className="leadership-grid">
            <div className="leader-card">
              <div className="leader-card-header">
                <div className="leader-avatar-wrapper">
                  <img src={dir.photo_url} className="leader-avatar-img" alt={`${dir.name || 'Director'}`} />
                  <div className="leader-role-badge">Director</div>
                </div>
                <div className="leader-header-details">
                  <h3 className="leader-name">{dir.name || 'Md Danish Raza'}</h3>
                  <span className="leader-designation">{dir.designation || 'Director'}, {dir.school_title || 'AMRID Public School'}</span>
                  <div className="leader-contact-row">
                    <a href={`tel:${dirPhone.replace(/[^0-9]/g, '')}`} className="leader-contact-link link-call-btn">
                      <PhoneIcon size={14} /> <span>{dirPhone}</span>
                    </a>
                    <a href={`https://wa.me/${dirPhone.replace(/[^0-9]/g, '')}`} target="_blank" rel="noopener noreferrer" className="leader-contact-link whatsapp">
                      <WhatsAppBrandIcon size={15} /> <span>WhatsApp</span>
                    </a>
                  </div>
                </div>
              </div>
              <div className="leader-card-body">
                <blockquote className="leader-quote">
                  <span className="quote-mark">“</span>
                  <p className="leader-message-preview">{dir.message}</p>
                </blockquote>
              </div>
            </div>

            <div className="leader-card">
              <div className="leader-card-header">
                <div className="leader-avatar-wrapper">
                  <img src={prin.photo_url} className="leader-avatar-img" alt={`${prin.name || 'Principal'}`} />
                  <div className="leader-role-badge">Principal</div>
                </div>
                <div className="leader-header-details">
                  <h3 className="leader-name">{prin.name || 'Md Noorain Raza'}</h3>
                  <span className="leader-designation">{prin.designation || 'Principal'}, {prin.school_title || 'AMRID Public School'}</span>
                  <div className="leader-contact-row">
                    <a href={`tel:${prinPhone.replace(/[^0-9]/g, '')}`} className="leader-contact-link link-call-btn-principal">
                      <PhoneIcon size={14} /> <span>{prinPhone}</span>
                    </a>
                    <a href={`https://wa.me/${prinPhone.replace(/[^0-9]/g, '')}`} target="_blank" rel="noopener noreferrer" className="leader-contact-link whatsapp">
                      <WhatsAppBrandIcon size={15} /> <span>WhatsApp</span>
                    </a>
                  </div>
                </div>
              </div>
              <div className="leader-card-body">
                <blockquote className="leader-quote">
                  <span className="quote-mark">“</span>
                  <p className="leader-message-preview">{prin.message}</p>
                </blockquote>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="page-section-alt">
        <div className="container">
          <div className="text-center-wrapper">
            <span className="section-tag">LEADERSHIP ETHOS</span>
            <h2 className="section-title">Our Governance Commitments</h2>
            <p className="section-subtitle">How our administration ensures consistent quality, student safety, and transparent communication.</p>
          </div>

          <div className="mission-vision-grid">
            <div className="mv-card">
              <div className="mv-icon-box"><FeatureIcon name="shield" /></div>
              <h3 className="mv-title">Uncompromised Child Safety</h3>
              <p className="mv-text">Strict campus perimeter security, regulated visitor protocols, 24/7 CCTV monitoring, and dedicated hostel wardens ensure every student is safe at all times.</p>
            </div>
            <div className="mv-card">
              <div className="mv-icon-box"><FeatureIcon name="values" /></div>
              <h3 className="mv-title">Parent Partnership</h3>
              <p className="mv-text">We maintain active, direct lines of communication between parents, teachers, and leadership with regular updates, performance reporting, and open feedback.</p>
            </div>
            <div className="mv-card">
              <div className="mv-icon-box"><FeatureIcon name="book" /></div>
              <h3 className="mv-title">Curriculum Advancement</h3>
              <p className="mv-text">Our leadership continually refines academic syllabi, classroom visual aids, trilingual resources, and teacher training to ensure modern educational benchmarks.</p>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', flexWrap: 'wrap', marginTop: '40px' }}>
            <Link to="/faculty" className="btn btn-blue-solid">View Faculty &amp; Staff &rarr;</Link>
            <Link to="/contact" className="btn btn-gold">Contact Leadership</Link>
          </div>
        </div>
      </section>
    </div>
  );
}

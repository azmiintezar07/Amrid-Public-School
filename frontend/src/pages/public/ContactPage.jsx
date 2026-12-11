import React, { useState } from 'react';
import { useContent } from '../../context/ContentContext';
import { submitContactMessage } from '../../services/api';
import PageBanner from '../../components/public/PageBanner';
import FeatureIcon from '../../components/common/FeatureIcon';
import MapEmbed from '../../components/common/MapEmbed';

const INITIAL_CONTACT = {
  name: '',
  email: '',
  phone: '',
  subject: '',
  message: ''
};

export default function ContactPage() {
  const { content } = useContent();
  const [form, setForm] = useState(INITIAL_CONTACT);
  const [touched, setTouched] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState(null);

  const contact = content.contact_settings || {};
  const school = content.school_info || {};
  const dir = content.director_info || {};
  const prin = content.principal_info || {};
  const social = content.social_media || {};

  const dirPhone = dir.phone || contact.director_phone || '+91 8434149789';
  const prinPhone = prin.phone || contact.principal_phone || '+91 9693264161';
  const waNumber = String(social.whatsapp || contact.whatsapp || '8434149789').replace(/[^0-9]/g, '');

  const errors = {
    name: !form.name.trim() ? 'Name is required.' : '',
    email:
      form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())
        ? 'Enter a valid email address.'
        : '',
    message: !form.message.trim() ? 'Message is required.' : ''
  };

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleBlur = (field) => () => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setTouched({ name: true, email: true, message: true });

    if (Object.values(errors).some(Boolean)) {
      setStatus({ type: 'error', message: 'Please double check the highlighted fields before sending.' });
      return;
    }

    setSubmitting(true);
    setStatus(null);

    try {
      const result = await submitContactMessage({
        ...form,
        subject: form.subject.trim() || 'General Inquiry'
      });

      if (result.success) {
        setStatus({
          type: 'success',
          message: result.message || 'Thank you for reaching out. We will read your message and respond shortly.'
        });
        setForm(INITIAL_CONTACT);
        setTouched({});
      } else {
        throw new Error(result.message || 'Submission rejected by server.');
      }
    } catch (err) {
      setStatus({
        type: 'error',
        message: err.message || 'There was a connection issue. Please try again.'
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-view active">
      <PageBanner
        breadcrumb="Contact Us"
        tag="GET IN TOUCH"
        title="Contact & Campus Location"
        description="Have questions or plan to visit? Reach out through phone, WhatsApp, or drop us a direct message below."
      />

      <section className="page-section">
        <div className="container">
          <div className="contact-cards-grid">
            <div className="contact-info-card">
              <div className="contact-icon-box"><FeatureIcon name="location" /></div>
              <h3>Campus Address</h3>
              <p style={{ color: 'var(--text-medium)', fontSize: '14.5px', lineHeight: 1.6, marginBottom: '14px' }}>
                {contact.address || 'Fatma Nagar, Mandel, Baisi, Purnia, Bihar, India'}
              </p>
              <a
                href={contact.google_maps_directions || 'https://www.google.com/maps/dir/?api=1&destination=25.85635,87.76090'}
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: 'var(--accent-gold)', fontWeight: 600, fontSize: '14px' }}
              >
                Get Directions &rarr;
              </a>
            </div>

            <div className="contact-info-card">
              <div className="contact-icon-box"><FeatureIcon name="phone" /></div>
              <h3>Phone Helplines</h3>
              <p style={{ color: 'var(--text-medium)', fontSize: '14px', marginBottom: '6px' }}>
                Director: <a href={`tel:${dirPhone.replace(/[^0-9]/g, '')}`} style={{ color: 'var(--text-dark)', fontWeight: 600 }}>{dirPhone}</a>
              </p>
              <p style={{ color: 'var(--text-medium)', fontSize: '14px' }}>
                Principal: <a href={`tel:${prinPhone.replace(/[^0-9]/g, '')}`} style={{ color: 'var(--text-dark)', fontWeight: 600 }}>{prinPhone}</a>
              </p>
            </div>

            <div className="contact-info-card">
              <div className="contact-icon-box"><FeatureIcon name="whatsapp" /></div>
              <h3>WhatsApp Helpline</h3>
              <p style={{ color: 'var(--text-medium)', fontSize: '14.5px', lineHeight: 1.6, marginBottom: '14px' }}>
                Connect directly for quick admission updates and hostel seat status.
              </p>
              <a href={`https://wa.me/${waNumber}`} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp-solid btn-sm" style={{ display: 'inline-flex' }}>
                Chat on WhatsApp
              </a>
            </div>

            <div className="contact-info-card">
              <div className="contact-icon-box"><FeatureIcon name="clock" /></div>
              <h3>School &amp; Office Timings</h3>
              <p style={{ color: 'var(--text-medium)', fontSize: '14px', lineHeight: 1.6 }}>
                School: {school.school_timings || 'Mon – Sat: 8:00 AM – 2:00 PM'}<br />
                Office: {school.office_timings || 'Mon – Sat: 8:00 AM – 3:30 PM'}
              </p>
            </div>
          </div>

          <div className="contact-layout-wrapper">
            <div className="admission-form-wrapper contact-form-wrapper">
              <h3 className="form-title" style={{ marginBottom: '6px', fontSize: '22px' }}>Send Us a Message</h3>
              <p className="form-subtitle" style={{ marginBottom: '24px', color: 'var(--text-medium)' }}>
                For general questions, admissions status, or comments, send us a note below.
              </p>

              {status?.type === 'success' ? (
                <div className="form-feedback success-state" role="alert" aria-live="polite" style={{ display: 'flex' }}>
                  <div className="feedback-icon-wrapper" style={{ fontSize: '24px', color: '#10b981' }}>✓</div>
                  <div className="feedback-text">
                    <h4 style={{ fontSize: '17px', color: '#065f46', marginBottom: '4px' }}>Message Sent Successfully!</h4>
                    <p style={{ fontSize: '14px', color: '#047857' }}>{status.message}</p>
                    <button type="button" className="btn btn-outline btn-sm" style={{ marginTop: '14px' }} onClick={() => setStatus(null)}>
                      Send Another Message
                    </button>
                  </div>
                </div>
              ) : (
                <form className="admission-form" onSubmit={handleSubmit} noValidate>
                  <div className="form-group">
                    <label htmlFor="contact-name-input">Your Full Name <span className="required">*</span></label>
                    <input
                      type="text"
                      id="contact-name-input"
                      value={form.name}
                      onChange={handleChange('name')}
                      onBlur={handleBlur('name')}
                      placeholder="Enter your full name"
                      required
                      aria-invalid={Boolean(touched.name && errors.name)}
                      className={touched.name && errors.name ? 'invalid' : ''}
                    />
                    {touched.name && errors.name && <span className="error-msg visible">{errors.name}</span>}
                  </div>

                  <div className="form-row">
                    <div className="form-group" style={{ flex: 1 }}>
                      <label htmlFor="contact-email-input">
                        Email Address <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>(Optional)</span>
                      </label>
                      <input
                        type="email"
                        id="contact-email-input"
                        value={form.email}
                        onChange={handleChange('email')}
                        onBlur={handleBlur('email')}
                        placeholder="example@gmail.com"
                        aria-invalid={Boolean(touched.email && errors.email)}
                        className={touched.email && errors.email ? 'invalid' : ''}
                      />
                      {touched.email && errors.email && <span className="error-msg visible">{errors.email}</span>}
                    </div>
                    <div className="form-group" style={{ flex: 1 }}>
                      <label htmlFor="contact-phone-input">Phone Number</label>
                      <input
                        type="tel"
                        id="contact-phone-input"
                        value={form.phone}
                        onChange={handleChange('phone')}
                        placeholder="10-digit number"
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label htmlFor="contact-subject-input">Subject</label>
                    <input
                      type="text"
                      id="contact-subject-input"
                      value={form.subject}
                      onChange={handleChange('subject')}
                      placeholder="General Inquiry / Admission Question"
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="contact-message-input">Message <span className="required">*</span></label>
                    <textarea
                      id="contact-message-input"
                      rows={4}
                      value={form.message}
                      onChange={handleChange('message')}
                      onBlur={handleBlur('message')}
                      placeholder="Type your message here..."
                      required
                      aria-invalid={Boolean(touched.message && errors.message)}
                      className={touched.message && errors.message ? 'invalid' : ''}
                    />
                    {touched.message && errors.message && <span className="error-msg visible">{errors.message}</span>}
                  </div>

                  <button type="submit" className="btn btn-blue-solid btn-full" disabled={submitting} style={{ padding: '15px', fontWeight: 700 }}>
                    {submitting ? 'Sending Message...' : 'Send Message'}
                  </button>

                  {status?.type === 'error' && (
                    <div className="form-feedback error-state" role="alert" aria-live="polite" style={{ display: 'flex', marginTop: '18px' }}>
                      <div className="feedback-icon-wrapper" style={{ fontSize: '24px', color: '#ef4444' }}>!</div>
                      <div className="feedback-text">
                        <h4 style={{ fontSize: '17px', color: '#991b1b', marginBottom: '4px' }}>Sending Failed</h4>
                        <p style={{ fontSize: '14px', color: '#b91c1c' }}>{status.message}</p>
                      </div>
                    </div>
                  )}
                </form>
              )}
            </div>

            <MapEmbed
              embedUrl={contact.google_maps_embed}
              directionsUrl={contact.google_maps_directions}
              address={contact.address}
              minHeight={440}
              eager={true}
            />
          </div>
        </div>
      </section>
    </div>
  );
}

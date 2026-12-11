import React, { useState } from 'react';
import { useContent } from '../../context/ContentContext';
import { submitAdmissionEnquiry } from '../../services/api';
import PageBanner from '../../components/public/PageBanner';
import FeatureIcon from '../../components/common/FeatureIcon';

const INITIAL_FORM = {
  parentName: '',
  studentName: '',
  phoneNumber: '',
  email: '',
  classApply: '',
  admissionType: 'Day Scholar',
  message: ''
};

export default function ApplyPage() {
  const { content } = useContent();
  const [form, setForm] = useState(INITIAL_FORM);
  const [touched, setTouched] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState(null); // { type: 'success' | 'error', message: string }

  const dir = content.director_info || {};
  const prin = content.principal_info || {};
  const school = content.school_info || {};
  const social = content.social_media || {};

  const dirPhone = dir.phone || '+91 8434149789';
  const prinPhone = prin.phone || '+91 9693264161';
  const waNumber = String(social.whatsapp || '8434149789').replace(/[^0-9]/g, '');

  const errors = {
    parentName: !form.parentName.trim() ? 'Parent / Guardian name is required.' : '',
    studentName: !form.studentName.trim() ? 'Student name is required.' : '',
    phoneNumber: !/^[0-9]{10}$/.test(form.phoneNumber.replace(/[\s\-()+]/g, ''))
      ? 'Enter a valid 10-digit mobile number.'
      : '',
    email:
      form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())
        ? 'Enter an email address in the format name@example.com.'
        : '',
    classApply: !form.classApply ? 'Please select a class.' : ''
  };

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleBlur = (field) => () => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setTouched({
      parentName: true,
      studentName: true,
      phoneNumber: true,
      email: true,
      classApply: true
    });

    if (Object.values(errors).some(Boolean)) {
      setStatus({
        type: 'error',
        message: 'Please check the highlighted fields above and ensure all required information is filled in correctly.'
      });
      return;
    }

    setSubmitting(true);
    setStatus(null);

    try {
      const result = await submitAdmissionEnquiry({
        ...form,
        phoneNumber: form.phoneNumber.replace(/[^0-9]/g, '')
      });

      if (result.success) {
        setStatus({
          type: 'success',
          message:
            result.message ||
            'Thank you for registering. Our admissions team will review the details and contact you within 24–48 hours.'
        });
        setForm(INITIAL_FORM);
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
        breadcrumb="Apply for Admission"
        tag="ONLINE ADMISSION DESK"
        title="Submit Admission Enquiry"
        description="Complete the form below to register your child for the 2026–27 academic session. Our admissions office will get back to you promptly."
      />

      <section className="page-section">
        <div className="container">
          <div className="apply-layout-wrapper">
            <div className="admission-form-wrapper" style={{ boxShadow: 'var(--shadow-md)', border: '1px solid var(--border-color)', padding: '36px', borderRadius: 'var(--radius-md)' }}>
              <h2 className="form-title" style={{ fontSize: '24px', marginBottom: '6px' }}>Admission Enquiry Form</h2>
              <p className="form-subtitle" style={{ marginBottom: '24px', color: 'var(--text-medium)' }}>
                Please provide accurate student and parent details. Fields marked with <span className="required" style={{ color: '#ef4444' }}>*</span> are required.
              </p>

              {status?.type === 'success' ? (
                <div className="form-feedback success-state" role="alert" aria-live="polite" style={{ display: 'flex' }}>
                  <div className="feedback-icon-wrapper" style={{ fontSize: '24px', color: '#10b981' }}>✓</div>
                  <div className="feedback-text">
                    <h4 style={{ fontSize: '18px', color: '#065f46', marginBottom: '4px' }}>Application Received Successfully!</h4>
                    <p style={{ fontSize: '14px', color: '#047857' }}>{status.message}</p>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      style={{ marginTop: '14px' }}
                      onClick={() => setStatus(null)}
                    >
                      Submit Another Enquiry
                    </button>
                  </div>
                </div>
              ) : (
                <form className="admission-form" onSubmit={handleSubmit} noValidate>
                  <div className="form-row">
                    <div className="form-group" style={{ flex: 1 }}>
                      <label htmlFor="parent-name">Parent / Guardian Full Name <span className="required">*</span></label>
                      <input
                        type="text"
                        id="parent-name"
                        value={form.parentName}
                        onChange={handleChange('parentName')}
                        onBlur={handleBlur('parentName')}
                        placeholder="e.g. Mohammad Ali"
                        required
                        aria-invalid={Boolean(touched.parentName && errors.parentName)}
                        aria-describedby={touched.parentName && errors.parentName ? 'parent-name-err' : undefined}
                        className={touched.parentName && errors.parentName ? 'invalid' : ''}
                      />
                      {touched.parentName && errors.parentName && (
                        <span id="parent-name-err" className="error-msg visible">{errors.parentName}</span>
                      )}
                    </div>

                    <div className="form-group" style={{ flex: 1 }}>
                      <label htmlFor="student-name">Student Full Name <span className="required">*</span></label>
                      <input
                        type="text"
                        id="student-name"
                        value={form.studentName}
                        onChange={handleChange('studentName')}
                        onBlur={handleBlur('studentName')}
                        placeholder="e.g. Zaid Ali"
                        required
                        aria-invalid={Boolean(touched.studentName && errors.studentName)}
                        aria-describedby={touched.studentName && errors.studentName ? 'student-name-err' : undefined}
                        className={touched.studentName && errors.studentName ? 'invalid' : ''}
                      />
                      {touched.studentName && errors.studentName && (
                        <span id="student-name-err" className="error-msg visible">{errors.studentName}</span>
                      )}
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="form-group" style={{ flex: 1 }}>
                      <label htmlFor="phone-number">Mobile Phone Number <span className="required">*</span></label>
                      <input
                        type="tel"
                        id="phone-number"
                        value={form.phoneNumber}
                        onChange={handleChange('phoneNumber')}
                        onBlur={handleBlur('phoneNumber')}
                        placeholder="10-digit mobile number"
                        required
                        aria-invalid={Boolean(touched.phoneNumber && errors.phoneNumber)}
                        aria-describedby={touched.phoneNumber && errors.phoneNumber ? 'phone-err' : undefined}
                        className={touched.phoneNumber && errors.phoneNumber ? 'invalid' : ''}
                      />
                      {touched.phoneNumber && errors.phoneNumber && (
                        <span id="phone-err" className="error-msg visible">{errors.phoneNumber}</span>
                      )}
                    </div>

                    <div className="form-group" style={{ flex: 1 }}>
                      <label htmlFor="enquiry-email">
                        Email Address <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>(Optional)</span>
                      </label>
                      <input
                        type="email"
                        id="enquiry-email"
                        value={form.email}
                        onChange={handleChange('email')}
                        onBlur={handleBlur('email')}
                        placeholder="example@gmail.com"
                        aria-invalid={Boolean(touched.email && errors.email)}
                        aria-describedby={touched.email && errors.email ? 'email-err' : undefined}
                        className={touched.email && errors.email ? 'invalid' : ''}
                      />
                      {touched.email && errors.email && (
                        <span id="email-err" className="error-msg visible">{errors.email}</span>
                      )}
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="form-group" style={{ flex: 1 }}>
                      <label htmlFor="class-apply">Class / Grade Applying For <span className="required">*</span></label>
                      <select
                        id="class-apply"
                        value={form.classApply}
                        onChange={handleChange('classApply')}
                        onBlur={handleBlur('classApply')}
                        required
                        aria-invalid={Boolean(touched.classApply && errors.classApply)}
                        aria-describedby={touched.classApply && errors.classApply ? 'class-err' : undefined}
                        className={touched.classApply && errors.classApply ? 'invalid' : ''}
                      >
                        <option value="">-- Select Class --</option>
                        <option value="Nursery">Nursery</option>
                        <option value="LKG">LKG (Lower Kindergarten)</option>
                        <option value="UKG">UKG (Upper Kindergarten)</option>
                        <option value="Class 1">Class 1</option>
                        <option value="Class 2">Class 2</option>
                        <option value="Class 3">Class 3</option>
                        <option value="Class 4">Class 4</option>
                        <option value="Class 5">Class 5</option>
                        <option value="Class 6">Class 6</option>
                        <option value="Class 7">Class 7</option>
                        <option value="Class 8">Class 8</option>
                      </select>
                      {touched.classApply && errors.classApply && (
                        <span id="class-err" className="error-msg visible">{errors.classApply}</span>
                      )}
                    </div>

                    <div className="form-group" style={{ flex: 1 }}>
                      <label htmlFor="admission-type">Enrollment Type</label>
                      <select id="admission-type" value={form.admissionType} onChange={handleChange('admissionType')}>
                        <option value="Day Scholar">Day Scholar</option>
                        <option value="Boys Hostel">Residential Hostel (Boys)</option>
                        <option value="Girls Hostel">Residential Hostel (Girls)</option>
                      </select>
                    </div>
                  </div>

                  <div className="form-group">
                    <label htmlFor="message">
                      Previous School &amp; Additional Notes{' '}
                      <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>(Optional)</span>
                    </label>
                    <textarea
                      id="message"
                      rows={3}
                      value={form.message}
                      onChange={handleChange('message')}
                      placeholder="Mention previous school attended, specific questions, or special requests..."
                    />
                  </div>

                  <button
                    type="submit"
                    className="btn btn-gold btn-full"
                    disabled={submitting}
                    style={{ padding: '16px', fontSize: '16px', fontWeight: 700 }}
                  >
                    {submitting ? 'Submitting Application...' : 'Submit Admission Application'}
                  </button>

                  {status?.type === 'error' && (
                    <div className="form-feedback error-state" role="alert" aria-live="polite" style={{ display: 'flex', marginTop: '20px' }}>
                      <div className="feedback-icon-wrapper" style={{ fontSize: '24px', color: '#ef4444' }}>!</div>
                      <div className="feedback-text">
                        <h4 style={{ fontSize: '18px', color: '#991b1b', marginBottom: '4px' }}>Submission Incomplete</h4>
                        <p style={{ fontSize: '14px', color: '#b91c1c' }}>{status.message}</p>
                      </div>
                    </div>
                  )}
                </form>
              )}
            </div>

            <div className="helpdesk-sidebar">
              <div className="helpdesk-card">
                <h3 className="helpdesk-card-title">
                  <FeatureIcon name="phone" size={18} className="semantic-icon-badge compact" />
                  <span>Admissions Helpdesk</span>
                </h3>
                <p style={{ fontSize: '14px', color: 'var(--text-medium)', lineHeight: 1.6, marginBottom: '16px' }}>
                  Have questions about seat availability, fee structure, or hostel facilities? Contact our school leaders directly:
                </p>
                <div className="helpdesk-contact-item">
                  <strong>Director: {dir.name || 'Md Danish Raza'}</strong>
                  <a href={`tel:${dirPhone.replace(/[^0-9]/g, '')}`}>{dirPhone}</a>
                </div>
                <div className="helpdesk-contact-item">
                  <strong>Principal: {prin.name || 'Md Noorain Raza'}</strong>
                  <a href={`tel:${prinPhone.replace(/[^0-9]/g, '')}`}>{prinPhone}</a>
                </div>
                <div className="helpdesk-contact-item">
                  <strong>Instant WhatsApp Desk</strong>
                  <a href={`https://wa.me/${waNumber}`} target="_blank" rel="noopener noreferrer" style={{ color: '#25d366' }}>
                    Chat on WhatsApp
                  </a>
                </div>
                <div className="helpdesk-contact-item">
                  <strong>Campus Office Hours</strong>
                  <span style={{ color: 'var(--text-medium)' }}>{school.office_timings || 'Mon – Sat: 8:00 AM – 3:30 PM'}</span>
                </div>
              </div>

              <div className="helpdesk-card">
                <h3 className="helpdesk-card-title">
                  <FeatureIcon name="checklist" size={18} className="semantic-icon-badge compact" />
                  <span>Documents Required for Enrollment</span>
                </h3>
                <ul className="doc-checklist">
                  <li>Original Birth Certificate (Nursery to Class 1)</li>
                  <li>Transfer Certificate / Report Card (for Classes 2–8)</li>
                  <li>Copy of Student &amp; Parent Aadhaar Cards</li>
                  <li>4 Passport-Sized Photographs of the Student</li>
                  <li>Residential Address Proof</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

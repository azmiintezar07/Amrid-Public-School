import React, { useEffect, useState } from 'react';
import { CloudinaryMediaField } from './CloudinaryMediaField';
import { CheckCircleIcon } from '../../components/admin/AdminIcons';

export default function AdminSchoolInfoTab({ contentData, onSaveContent, onOpenMediaPicker, onRefreshMedia, showToast }) {
  const [school, setSchool] = useState(contentData?.school_info || {});
  const [director, setDirector] = useState(contentData?.director_info || {});
  const [principal, setPrincipal] = useState(contentData?.principal_info || {});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setSchool(contentData?.school_info || {});
    setDirector(contentData?.director_info || {});
    setPrincipal(contentData?.principal_info || {});
  }, [contentData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSaveContent(
        {
          ...contentData,
          school_info: { ...(contentData.school_info || {}), ...school },
          director_info: { ...(contentData.director_info || {}), ...director },
          principal_info: { ...(contentData.principal_info || {}), ...principal }
        },
        'School & leadership settings saved!'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="tab-content active">
      <form className="edit-form-panel" onSubmit={handleSubmit}>
        <h2 className="section-heading">School Meta Details</h2>
        <div className="form-row">
          <div className="form-group col-6">
            <label htmlFor="school-name">School Name</label>
            <input type="text" id="school-name" value={school.name || ''} onChange={(e) => setSchool({ ...school, name: e.target.value })} required />
          </div>
          <div className="form-group col-6">
            <label htmlFor="school-reg-number">School Registration Number</label>
            <input type="text" id="school-reg-number" value={school.reg_number || ''} onChange={(e) => setSchool({ ...school, reg_number: e.target.value })} />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group col-12">
            <CloudinaryMediaField
              label="School Logo Image (Cloudinary)"
              value={school.logo_url}
              onChange={(url) => setSchool({ ...school, logo_url: url })}
              onOpenPicker={() => onOpenMediaPicker((url) => setSchool((prev) => ({ ...prev, logo_url: url })))}
              onRefreshMedia={onRefreshMedia}
              showToast={showToast}
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group col-12">
            <label htmlFor="school-description">General Description</label>
            <textarea id="school-description" rows={3} value={school.description || ''} onChange={(e) => setSchool({ ...school, description: e.target.value })} required />
          </div>
        </div>

        <h2 className="section-heading">School &amp; Office Timings</h2>
        <div className="form-row">
          <div className="form-group col-6">
            <label htmlFor="school-timings">School Academic Timings</label>
            <input type="text" id="school-timings" value={school.school_timings || ''} onChange={(e) => setSchool({ ...school, school_timings: e.target.value })} />
          </div>
          <div className="form-group col-6">
            <label htmlFor="office-timings">School Office Timings</label>
            <input type="text" id="office-timings" value={school.office_timings || ''} onChange={(e) => setSchool({ ...school, office_timings: e.target.value })} />
          </div>
        </div>

        <h2 className="section-heading">About Us Section</h2>
        <div className="form-row">
          <div className="form-group col-12">
            <label htmlFor="about-title">About Us Section Title</label>
            <input type="text" id="about-title" value={school.about_title || ''} onChange={(e) => setSchool({ ...school, about_title: e.target.value })} required />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group col-12">
            <label htmlFor="about-text">About Us Details (Paragraphs)</label>
            <textarea id="about-text" rows={5} value={school.about_text || ''} onChange={(e) => setSchool({ ...school, about_text: e.target.value })} required />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group col-12">
            <label htmlFor="admission-info-text">Admissions Details / Guidelines Text</label>
            <textarea id="admission-info-text" rows={3} value={school.admission_info || ''} onChange={(e) => setSchool({ ...school, admission_info: e.target.value })} />
          </div>
        </div>

        <h2 className="section-heading">Leadership: Director Details</h2>
        <div className="form-row">
          <div className="form-group col-6">
            <label htmlFor="director-name">Director Name</label>
            <input type="text" id="director-name" value={director.name || ''} onChange={(e) => setDirector({ ...director, name: e.target.value })} required />
          </div>
          <div className="form-group col-6">
            <label htmlFor="director-phone">Director Contact Number</label>
            <input type="text" id="director-phone" value={director.phone || ''} onChange={(e) => setDirector({ ...director, phone: e.target.value })} required />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group col-12">
            <CloudinaryMediaField
              label="Director Photo (Cloudinary)"
              value={director.photo_url}
              onChange={(url) => setDirector({ ...director, photo_url: url })}
              onOpenPicker={() => onOpenMediaPicker((url) => setDirector((prev) => ({ ...prev, photo_url: url })))}
              onRefreshMedia={onRefreshMedia}
              showToast={showToast}
            />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group col-12">
            <label htmlFor="director-message">Director Message</label>
            <textarea id="director-message" rows={4} value={director.message || ''} onChange={(e) => setDirector({ ...director, message: e.target.value })} required />
          </div>
        </div>

        <h2 className="section-heading">Leadership: Principal Details</h2>
        <div className="form-row">
          <div className="form-group col-6">
            <label htmlFor="principal-name">Principal Name</label>
            <input type="text" id="principal-name" value={principal.name || ''} onChange={(e) => setPrincipal({ ...principal, name: e.target.value })} required />
          </div>
          <div className="form-group col-6">
            <label htmlFor="principal-phone">Principal Contact Number</label>
            <input type="text" id="principal-phone" value={principal.phone || ''} onChange={(e) => setPrincipal({ ...principal, phone: e.target.value })} required />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group col-12">
            <CloudinaryMediaField
              label="Principal Photo (Cloudinary)"
              value={principal.photo_url}
              onChange={(url) => setPrincipal({ ...principal, photo_url: url })}
              onOpenPicker={() => onOpenMediaPicker((url) => setPrincipal((prev) => ({ ...prev, photo_url: url })))}
              onRefreshMedia={onRefreshMedia}
              showToast={showToast}
            />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group col-12">
            <label htmlFor="principal-message">Principal Message</label>
            <textarea id="principal-message" rows={4} value={principal.message || ''} onChange={(e) => setPrincipal({ ...principal, message: e.target.value })} required />
          </div>
        </div>

        <div className="form-submit-row">
          <button type="submit" className="btn btn-primary" disabled={saving}>
            <CheckCircleIcon size={15} />
            <span>{saving ? 'Saving...' : 'Save School & Leadership Settings'}</span>
          </button>
        </div>
      </form>
    </section>
  );
}

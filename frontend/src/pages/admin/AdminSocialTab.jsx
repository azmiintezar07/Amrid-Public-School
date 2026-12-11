import React, { useEffect, useState } from 'react';
import { CheckCircleIcon } from '../../components/admin/AdminIcons';

export default function AdminSocialTab({ contentData, onSaveContent }) {
  const [social, setSocial] = useState(contentData?.social_media || {});
  const [contact, setContact] = useState(contentData?.contact_settings || {});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setSocial(contentData?.social_media || {});
    setContact(contentData?.contact_settings || {});
  }, [contentData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSaveContent(
        {
          ...contentData,
          social_media: { ...(contentData.social_media || {}), ...social },
          contact_settings: { ...(contentData.contact_settings || {}), ...contact }
        },
        'Social & contact settings saved!'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="tab-content active">
      <form className="edit-form-panel" onSubmit={handleSubmit}>
        <h2 className="section-heading">Social Media Links</h2>
        <div className="form-row">
          <div className="form-group col-6">
            <label htmlFor="social-instagram">Instagram URL</label>
            <input type="url" id="social-instagram" value={social.instagram || ''} onChange={(e) => setSocial({ ...social, instagram: e.target.value })} placeholder="https://instagram.com/..." />
          </div>
          <div className="form-group col-6">
            <label htmlFor="social-facebook">Facebook URL</label>
            <input type="url" id="social-facebook" value={social.facebook || ''} onChange={(e) => setSocial({ ...social, facebook: e.target.value })} placeholder="https://facebook.com/..." />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group col-6">
            <label htmlFor="social-youtube">YouTube Channel URL</label>
            <input type="url" id="social-youtube" value={social.youtube || ''} onChange={(e) => setSocial({ ...social, youtube: e.target.value })} placeholder="https://youtube.com/..." />
          </div>
          <div className="form-group col-6">
            <label htmlFor="social-whatsapp">WhatsApp Contact Number</label>
            <input type="text" id="social-whatsapp" value={social.whatsapp || ''} onChange={(e) => setSocial({ ...social, whatsapp: e.target.value })} placeholder="8434149789" />
          </div>
        </div>

        <h2 className="section-heading">Google Maps &amp; Contact Page Settings</h2>
        <div className="form-row">
          <div className="form-group col-12">
            <label htmlFor="contact-address">School Contact Address</label>
            <input type="text" id="contact-address" value={contact.address || ''} onChange={(e) => setContact({ ...contact, address: e.target.value })} required />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group col-6">
            <label htmlFor="contact-phone">Contact Phone Number</label>
            <input type="text" id="contact-phone" value={contact.phone || ''} onChange={(e) => setContact({ ...contact, phone: e.target.value })} required />
          </div>
          <div className="form-group col-6">
            <label htmlFor="contact-email">Contact Email Address</label>
            <input type="email" id="contact-email" value={contact.email || ''} onChange={(e) => setContact({ ...contact, email: e.target.value })} required />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group col-12">
            <label htmlFor="contact-map">Google Maps Embed URL</label>
            <textarea id="contact-map" rows={3} value={contact.google_maps_embed || ''} onChange={(e) => setContact({ ...contact, google_maps_embed: e.target.value })} required />
          </div>
        </div>

        <div className="form-submit-row">
          <button type="submit" className="btn btn-primary" disabled={saving}>
            <CheckCircleIcon size={15} />
            <span>{saving ? 'Saving...' : 'Save Social & Contact Info'}</span>
          </button>
        </div>
      </form>
    </section>
  );
}

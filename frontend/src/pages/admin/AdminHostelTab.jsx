import React, { useEffect, useState } from 'react';
import NativeDialog from '../../components/common/NativeDialog';
import { CloudinaryMediaField } from './CloudinaryMediaField';
import { CheckCircleIcon, EditIcon, PlusIcon, TrashIcon } from '../../components/admin/AdminIcons';

export default function AdminHostelTab({
  contentData,
  onSaveContent,
  onOpenMediaPicker,
  onRefreshMedia,
  showToast,
  confirmAction
}) {
  const [hostel, setHostel] = useState(contentData?.hostel_info || {});
  const [bulletsText, setBulletsText] = useState('');
  const [saving, setSaving] = useState(false);
  const [editingFac, setEditingFac] = useState(null);

  useEffect(() => {
    const hi = contentData?.hostel_info || {};
    setHostel(hi);
    setBulletsText(Array.isArray(hi.bullets) ? hi.bullets.join('\n') : '');
  }, [contentData]);

  const facilities = contentData?.facilities || [];

  const handleSaveHostel = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const bullets = bulletsText
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean);
      await onSaveContent(
        { ...contentData, hostel_info: { ...hostel, bullets } },
        'Hostel settings saved!'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleSaveFacility = async (e) => {
    e.preventDefault();
    const list = [...facilities];
    if (editingFac.id) {
      const idx = list.findIndex((f) => f.id === editingFac.id);
      if (idx >= 0) list[idx] = editingFac;
    } else {
      list.push({ ...editingFac, id: `fac-${Date.now()}` });
    }
    await onSaveContent({ ...contentData, facilities: list }, 'Facility saved!');
    setEditingFac(null);
  };

  const handleDeleteFacility = (id) => {
    confirmAction('Delete this facility pillar?', async () => {
      const list = facilities.filter((f) => f.id !== id);
      await onSaveContent({ ...contentData, facilities: list }, 'Facility removed.');
    });
  };

  return (
    <section className="tab-content active">
      <div className="edit-form-panel">
        <h2 className="section-heading">Facility Pillars</h2>
        <div className="admin-table-container" tabIndex={0} role="region" aria-label="Facility Pillars">
          <table className="admin-data-table">
            <thead>
              <tr>
                <th style={{ width: '110px' }}>Icon ID</th>
                <th>Title</th>
                <th>Description</th>
                <th style={{ width: '140px', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {facilities.length === 0 ? (
                <tr><td colSpan={4} className="table-empty">No facilities configured.</td></tr>
              ) : (
                facilities.map((fac) => (
                  <tr key={fac.id}>
                    <td><code>{fac.svg_id}</code></td>
                    <td><strong>{fac.title}</strong></td>
                    <td>{fac.description}</td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '6px' }}>
                        <button type="button" className="btn btn-secondary btn-sm" onClick={() => setEditingFac({ ...fac })}>
                          <EditIcon size={15} />
                          <span>Edit</span>
                        </button>
                        <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDeleteFacility(fac.id)}>
                          <TrashIcon size={15} />
                          <span>Delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div style={{ marginTop: '15px', textAlign: 'right' }}>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => setEditingFac({ svg_id: 'shield', title: '', description: '' })}
          >
            <PlusIcon size={15} />
            <span>Add Facility Pillar</span>
          </button>
        </div>

        <form onSubmit={handleSaveHostel}>
          <h2 className="section-heading">Hostel Description &amp; Details</h2>
          <div className="form-row">
            <div className="form-group col-12">
              <label htmlFor="hostel-description">Hostel Overview Message</label>
              <textarea id="hostel-description" rows={3} value={hostel.description || ''} onChange={(e) => setHostel({ ...hostel, description: e.target.value })} required />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group col-6">
              <label htmlFor="hostel-boys">Boys Hostel Information</label>
              <input type="text" id="hostel-boys" value={hostel.boys_hostel || ''} onChange={(e) => setHostel({ ...hostel, boys_hostel: e.target.value })} required />
            </div>
            <div className="form-group col-6">
              <label htmlFor="hostel-girls">Girls Hostel Information</label>
              <input type="text" id="hostel-girls" value={hostel.girls_hostel || ''} onChange={(e) => setHostel({ ...hostel, girls_hostel: e.target.value })} required />
            </div>
          </div>

          <h2 className="section-heading">Hostel Key Facilities List (One per line)</h2>
          <div className="form-row">
            <div className="form-group col-12">
              <textarea rows={5} value={bulletsText} onChange={(e) => setBulletsText(e.target.value)} required />
            </div>
          </div>

          <h2 className="section-heading">Hostel Media</h2>
          <div className="form-row">
            <div className="form-group col-12">
              <CloudinaryMediaField
                label="Hostel Banner Image (Cloudinary)"
                value={hostel.image_url}
                onChange={(url) => setHostel({ ...hostel, image_url: url })}
                onOpenPicker={() => onOpenMediaPicker((url) => setHostel((prev) => ({ ...prev, image_url: url })))}
                onRefreshMedia={onRefreshMedia}
                showToast={showToast}
              />
            </div>
          </div>

          <div className="form-submit-row">
            <button type="submit" className="btn btn-primary" disabled={saving}>
              <CheckCircleIcon size={15} />
              <span>{saving ? 'Saving...' : 'Save Hostel Settings'}</span>
            </button>
          </div>
        </form>
      </div>

      <NativeDialog
        open={Boolean(editingFac)}
        onClose={() => setEditingFac(null)}
        className="native-dialog admin-dialog"
        ariaLabelledBy="fac-modal-title"
      >
        {editingFac && (
          <>
            <div className="modal-header">
              <h3 id="fac-modal-title">{editingFac.id ? 'Edit Facility Pillar' : 'Add Facility Pillar'}</h3>
              <button type="button" className="modal-close" autofocus onClick={() => setEditingFac(null)}>&times;</button>
            </div>
            <div className="modal-body">
              <form onSubmit={handleSaveFacility}>
                <div className="form-group">
                  <label>Icon Preset</label>
                  <select value={editingFac.svg_id || 'shield'} onChange={(e) => setEditingFac({ ...editingFac, svg_id: e.target.value })}>
                    <option value="boys-hostel">Boys Hostel Building (boys-hostel)</option>
                    <option value="girls-hostel">Girls Hostel Residence (girls-hostel)</option>
                    <option value="camera">24/7 CCTV Security (camera)</option>
                    <option value="meal">Nutritious Meals (meal)</option>
                    <option value="book">Islamic Studies &amp; Books (book)</option>
                    <option value="classroom">Modern Classrooms (classroom)</option>
                    <option value="language">Trilingual Education (language)</option>
                    <option value="shield">Campus Safety Shield (shield)</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Title</label>
                  <input type="text" value={editingFac.title} onChange={(e) => setEditingFac({ ...editingFac, title: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>Description</label>
                  <textarea rows={3} value={editingFac.description} onChange={(e) => setEditingFac({ ...editingFac, description: e.target.value })} required />
                </div>
                <div className="form-submit-row">
                  <button type="button" className="btn btn-secondary" onClick={() => setEditingFac(null)}>Cancel</button>
                  <button type="submit" className="btn btn-primary">Save Facility</button>
                </div>
              </form>
            </div>
          </>
        )}
      </NativeDialog>
    </section>
  );
}

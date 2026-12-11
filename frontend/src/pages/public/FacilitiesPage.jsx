import React from 'react';
import { Link } from 'react-router-dom';
import { useContent } from '../../context/ContentContext';
import PageBanner from '../../components/public/PageBanner';
import FeatureIcon from '../../components/common/FeatureIcon';

const VALID_ICONS = new Set([
  'boys-hostel',
  'girls-hostel',
  'camera',
  'meal',
  'book',
  'classroom',
  'shield',
  'language'
]);

export default function FacilitiesPage() {
  const { content } = useContent();
  const facilities = content.facilities || [];
  const hostel = content.hostel_info || {};
  const hostelImage =
    hostel.image_url ||
    'https://res.cloudinary.com/amadnbsn/image/upload/v1796394815/AMRID_PUBLIC_SCHOOL/school-hostel.jpg';

  const bullets =
    Array.isArray(hostel.bullets) && hostel.bullets.length > 0
      ? hostel.bullets
      : [
          "Separate Hostels for Boys & Girls: Private, independent blocks supervised by respective residential wardens.",
          '24/7 CCTV Surveillance: Continuous security coverage across gates, perimeters, and common hallways.',
          '3-Time Nutritious Meals Daily: Wholesome, hygienically cooked breakfast, lunch, and dinner prepared fresh.',
          'Dedicated Study & Homework Hours: Supervised evening prep sessions ensuring steady academic progress.',
          'Clean, Ventilated Rooms: Well-maintained bedspaces, clean washrooms, and healthy hygiene practices.'
        ];

  return (
    <div className="page-view active">
      <PageBanner
        breadcrumb="Facilities"
        tag="CAMPUS INFRASTRUCTURE & AMENITIES"
        title="Campus Facilities & Hostels"
        description="Verified amenities crafted for wholesome physical, academic, and moral development within a secure, nurturing environment in Baisi, Purnia."
      />

      <section className="page-section">
        <div className="container">
          <div className="text-center-wrapper">
            <span className="section-tag">VERIFIED AMENITIES</span>
            <h2 className="section-title">Designed for Safety, Comfort &amp; Learning</h2>
            <p className="section-subtitle">Every facility at AMRID Public School is tailored to support student health, discipline, and academic focus.</p>
          </div>

          <div className="facilities-grid">
            {facilities.map((fac) => (
              <div key={fac.id || fac.title} className="facility-card">
                <div className="facility-icon">
                  <FeatureIcon name={VALID_ICONS.has(fac.svg_id) ? fac.svg_id : 'shield'} />
                </div>
                <h3 className="facility-title">{fac.title}</h3>
                <p className="facility-desc">{fac.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="page-section-alt">
        <div className="container">
          <div className="editorial-grid">
            <div className="editorial-img-box">
              <img src={hostelImage} alt="Residential Hostel Facility" loading="lazy" />
            </div>
            <div>
              <span className="section-tag">RESIDENTIAL BOARDING LIFE</span>
              <h2 className="section-title">A Disciplined, Caring Home Away from Home</h2>
              <p style={{ color: 'var(--text-medium)', lineHeight: 1.7, marginBottom: '20px' }}>
                {hostel.description ||
                  'AMRID PUBLIC SCHOOL offers structured, caring, and secure residential boarding. Designed with utmost care for students and peace of mind for parents.'}
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '24px' }}>
                {bullets.map((point, idx) => {
                  const [head, ...rest] = String(point).split(':');
                  return (
                    <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                      <span style={{ color: 'var(--accent-gold)', fontSize: '18px', lineHeight: 1 }}>✓</span>
                      <span style={{ color: 'var(--text-dark)', fontSize: '15px' }}>
                        {rest.length > 0 ? (
                          <>
                            <strong>{head}:</strong>
                            {rest.join(':')}
                          </>
                        ) : (
                          point
                        )}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap' }}>
                <Link to="/admissions" className="btn btn-blue-solid">Hostel Admissions Info &rarr;</Link>
                <Link to="/apply" className="btn btn-gold">Apply for Hostel Seat</Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

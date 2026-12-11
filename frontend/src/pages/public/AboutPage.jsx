import React from 'react';
import { Link } from 'react-router-dom';
import { useContent } from '../../context/ContentContext';
import PageBanner from '../../components/public/PageBanner';
import FeatureIcon from '../../components/common/FeatureIcon';

export default function AboutPage() {
  const { content } = useContent();
  const school = content.school_info || {};
  const heroImage =
    content.hero_section?.image_url ||
    'https://res.cloudinary.com/amadnbsn/image/upload/v1796394807/AMRID_PUBLIC_SCHOOL/hero-campus.jpg';

  const paragraphs = (school.about_text || '').split('\n\n').filter(Boolean);

  return (
    <div className="page-view active">
      <PageBanner
        breadcrumb="About Us"
        tag="ABOUT AMRID PUBLIC SCHOOL"
        title={school.about_title || 'Where Learning Meets Values, Discipline & Care'}
        description="Founded in 2020 in Baisi, Purnia, dedicated to nurturing well-rounded young minds through trilingual mastery, foundational Islamic studies, and standard modern academics."
      />

      <section className="page-section">
        <div className="container">
          <div className="editorial-grid">
            <div>
              <span className="section-tag">OUR FOUNDATIONAL STORY</span>
              <h2 className="section-title">Committed to Quality Education Since 2020</h2>
              <div style={{ color: 'var(--text-medium)', lineHeight: 1.75, fontSize: '15.5px' }}>
                {paragraphs.map((p, idx) => (
                  <p key={idx} style={{ marginBottom: '16px' }}>{p}</p>
                ))}
                <p>
                  Recognized under School Registration No. <strong>{school.reg_number || '21111402026220114055'}</strong>, AMRID Public School is guided by the philosophy that academic excellence and moral character must advance hand in hand.
                </p>
              </div>
            </div>
            <div className="editorial-img-box">
              <img src={heroImage} alt="AMRID Public School Campus" loading="lazy" />
            </div>
          </div>
        </div>
      </section>

      <section className="page-section-alt">
        <div className="container">
          <div className="text-center-wrapper">
            <span className="section-tag">GUIDING PILLARS</span>
            <h2 className="section-title">Our Mission, Vision &amp; Values</h2>
            <p className="section-subtitle">The foundational principles shaping our curriculum, pastoral care, and daily school life.</p>
          </div>

          <div className="mission-vision-grid">
            <div className="mv-card">
              <div className="mv-icon-box"><FeatureIcon name="mission" /></div>
              <h3 className="mv-title">Our Mission</h3>
              <p className="mv-text">To empower every child from Nursery through Class VIII with rigorous literacy, numeracy, critical thinking, and ethical character, providing a secure foundation for higher academic success.</p>
            </div>
            <div className="mv-card">
              <div className="mv-icon-box"><FeatureIcon name="vision" /></div>
              <h3 className="mv-title">Our Vision</h3>
              <p className="mv-text">To emerge as a benchmark institution in Bihar where modern progressive education and timeless moral values harmoniously prepare confident, disciplined, and compassionate global citizens.</p>
            </div>
            <div className="mv-card">
              <div className="mv-icon-box"><FeatureIcon name="values" /></div>
              <h3 className="mv-title">Core Values</h3>
              <p className="mv-text">
                <strong>Ilm (Knowledge):</strong> Dedicated quest for academic excellence.<br />
                <strong>Akhlaaq (Character):</strong> Honesty, respect, and kindness.<br />
                <strong>Inzibaat (Discipline):</strong> Punctuality, self-regulation, and order.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="page-section">
        <div className="container">
          <div className="text-center-wrapper">
            <span className="section-tag">WHY PARENTS CHOOSE US</span>
            <h2 className="section-title">Eight Pillars of School Excellence</h2>
            <p className="section-subtitle">Why families across Purnia and surrounding regions entrust their children to AMRID Public School.</p>
          </div>

          <div className="facilities-grid">
            {[
              ['shield', 'Safe & Caring Environment', 'Every student receives compassionate individual attention, emotional safety, and dedicated pastoral supervision.'],
              ['boys-hostel', "Separate Boys' & Girls' Hostel", 'Independent boarding blocks overseen by residential wardens ensuring strict privacy, safety, and structured routines.'],
              ['camera', 'Round-the-Clock CCTV', '24/7 continuous camera coverage across all gates, corridors, study halls, and campus grounds.'],
              ['meal', 'Nutritious 3-Time Daily Meals', 'Freshly prepared, balanced breakfast, lunch, and dinner cooked under strict hygiene and health standards.'],
              ['language', 'Trilingual Academic Mastery', 'Structured learning in English, Hindi, and Urdu to ensure comprehensive linguistic fluency and communication skills.'],
              ['book', 'Foundational Islamic Studies', 'Tajweed basics, ethical teachings, daily prayers, and moral character built alongside modern school subjects.'],
              ['assessment', 'Continuous Academic Assessment', 'Regular evaluations, diagnostic homework reviews, and transparent parent-teacher communication.'],
              ['location', 'Prime Accessible Location', 'Situated in Fatma Nagar, Mandel, Baisi with gated entry, perimeter security, and easy regional road access.']
            ].map(([iconName, title, desc]) => (
              <div key={title} className="facility-card">
                <div className="facility-icon"><FeatureIcon name={iconName} /></div>
                <h3 className="facility-title">{title}</h3>
                <p className="facility-desc">{desc}</p>
              </div>
            ))}
          </div>

          <div style={{ textAlign: 'center', marginTop: '40px', display: 'flex', justifyContent: 'center', gap: '14px', flexWrap: 'wrap' }}>
            <Link to="/leadership" className="btn btn-blue-solid">Meet School Leadership &rarr;</Link>
            <Link to="/facilities" className="btn btn-outline">Explore Facilities &rarr;</Link>
            <Link to="/apply" className="btn btn-gold">Apply for Admission</Link>
          </div>
        </div>
      </section>
    </div>
  );
}

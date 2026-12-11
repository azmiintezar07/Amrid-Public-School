import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useContent } from '../../context/ContentContext';
import LightboxDialog from '../../components/public/LightboxDialog';
import FeatureIcon from '../../components/common/FeatureIcon';
import MapEmbed from '../../components/common/MapEmbed';
import HeroBackgroundCarousel from '../../components/public/HeroBackgroundCarousel';
import {
  ArrowRightIcon,
  BookOpenIcon,
  CompassIcon,
  GlobeIcon,
  GraduationIcon,
  HostelBuildingIcon,
  MailIcon,
  PhoneIcon,
  SparkIcon,
  WhatsAppBrandIcon
} from '../../components/common/UiIcons';

export default function HomePage() {
  const { content } = useContent();
  const [lightboxIndex, setLightboxIndex] = useState(-1);

  const school = content.school_info || {};
  const hero = content.hero_section || {};
  const dir = content.director_info || {};
  const prin = content.principal_info || {};
  const contact = content.contact_settings || {};
  const social = content.social_media || {};

  const waNumber = String(social.whatsapp || contact.whatsapp || '8434149789').replace(/[^0-9]/g, '');
  const dirPhone = dir.phone || contact.director_phone || '+91 8434149789';
  const prinPhone = prin.phone || contact.principal_phone || '+91 9693264161';

  const publishedGallery = (content.gallery || []).filter((g) => g.is_published !== false);
  const featuredGallery = publishedGallery.slice(0, 3);
  const publishedNotices = (content.notices || []).filter((n) => n.is_published !== false && !n.is_archived).slice(0, 3);
  const publishedEvents = (content.events || []).filter((e) => e.is_published !== false).slice(0, 3);
  const heroCarouselSlides = Array.isArray(content.hero_carousel) ? content.hero_carousel : [];

  const heroImageUrl =
    hero.image_url ||
    'https://res.cloudinary.com/amadnbsn/image/upload/v1796394807/AMRID_PUBLIC_SCHOOL/hero-campus.jpg';

  const aboutCampusImage =
    'https://res.cloudinary.com/amadnbsn/image/upload/v1796394806/AMRID_PUBLIC_SCHOOL/hero-campus-v2.jpg';

  return (
    <div className="page-view active">
      {/* Hero Section (Directly under navbar with moving circular background carousel) */}
      <section id="home" className="hero-section">
        <HeroBackgroundCarousel slides={heroCarouselSlides} fallbackUrl={heroImageUrl} />
        <div className="hero-bg-overlay" />
        <div className="container hero-container">
          <div className="hero-badge">
            <span className="badge-dot" />
            <span>{hero.badge || 'Admissions Open 2026–27'}</span>
          </div>

          <h1 className="hero-title">{hero.title || school.name || 'AMRID PUBLIC SCHOOL'}</h1>
          <p className="hero-tagline">{hero.tagline || '“Building Knowledge, Character & a Bright Future”'}</p>
          <p className="hero-description">
            {hero.description ||
              'Providing a holistic learning environment for child development. We combine high-quality academic training, strict discipline, standard moral values, and basic Islamic education.'}
          </p>

          <div className="hero-highlights-strip">
            <div className="hero-chip">
              <span className="chip-svg-badge gold"><SparkIcon /></span>
              <span>Admissions Open 2026–27</span>
            </div>
            <div className="hero-chip">
              <span className="chip-svg-badge sky"><GraduationIcon /></span>
              <span>Nursery to Class VIII</span>
            </div>
            <div className="hero-chip">
              <span className="chip-svg-badge emerald"><GlobeIcon /></span>
              <span>English, Hindi &amp; Urdu</span>
            </div>
            <div className="hero-chip">
              <span className="chip-svg-badge amber"><BookOpenIcon /></span>
              <span>Islamic Education</span>
            </div>
            <div className="hero-chip">
              <span className="chip-svg-badge violet"><HostelBuildingIcon /></span>
              <span>Boy&apos;s &amp; Girl&apos;s Hostel</span>
            </div>
          </div>

          <div className="hero-ctas">
            <Link to="/apply" className="btn btn-gold hero-cta-btn">
              <span>{hero.button1_text || 'Apply for Admission'}</span>
              <ArrowRightIcon className="btn-svg-arrow" />
            </Link>
            <Link to="/about" className="btn hero-cta-glass hero-cta-btn">
              <CompassIcon />
              <span>{hero.button2_text || 'Explore Our School'}</span>
            </Link>
            <Link to="/contact" className="btn btn-blue-solid hero-cta-btn">
              <MailIcon />
              <span>{hero.button3_text || 'Contact Us'}</span>
            </Link>
            <a href={`tel:${dirPhone.replace(/[^0-9]/g, '')}`} className="btn hero-cta-glass hero-cta-btn link-call-btn">
              <PhoneIcon />
              <span>Call Us</span>
            </a>
            <a
              href={`https://wa.me/${waNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-whatsapp-solid hero-cta-btn link-whatsapp-btn"
            >
              <WhatsAppBrandIcon />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>
      </section>

      {/* Quick Highlights Bar */}
      <section className="highlights-section" aria-label="School Statistics Highlights">
        <div className="container">
          <div className="highlights-grid">
            <div className="highlight-card">
              <div className="highlight-icon-wrapper"><FeatureIcon name="clock" /></div>
              <div className="highlight-info">
                <h3 className="highlight-title">Established 2020</h3>
                <p className="highlight-text">Serving quality education in Baisi, Purnia, Bihar</p>
              </div>
            </div>
            <div className="highlight-card">
              <div className="highlight-icon-wrapper"><FeatureIcon name="graduation" /></div>
              <div className="highlight-info">
                <h3 className="highlight-title">Nursery to Class VIII</h3>
                <p className="highlight-text">Trilingual foundation in English, Hindi &amp; Urdu with Islamic basic studies</p>
              </div>
            </div>
            <div className="highlight-card">
              <div className="highlight-icon-wrapper"><FeatureIcon name="boys-hostel" /></div>
              <div className="highlight-info">
                <h3 className="highlight-title">Separate Boys &amp; Girls Hostel</h3>
                <p className="highlight-text">Safe residential boarding with 24/7 CCTV &amp; 3-time nutritious meals</p>
              </div>
            </div>
            <div className="highlight-card">
              <div className="highlight-icon-wrapper"><FeatureIcon name="book" /></div>
              <div className="highlight-info">
                <h3 className="highlight-title">Islamic Education</h3>
                <p className="highlight-text">Foundational Islamic studies, Tajweed, and moral character for both boys and girls</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* About Preview */}
      <section className="page-section">
        <div className="container">
          <div className="editorial-grid">
            <div className="editorial-content">
              <span className="section-tag">WELCOME TO OUR SCHOOL</span>
              <h2 className="section-title">{school.about_title || 'Where Learning Meets Values, Discipline & Care'}</h2>
              {(school.about_text || '').split('\n\n').slice(0, 2).map((para, i) => (
                <p key={i} style={{ fontSize: '15.5px', color: 'var(--text-medium)', lineHeight: 1.7, marginBottom: '18px' }}>
                  {para}
                </p>
              ))}
              <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap' }}>
                <Link to="/about" className="btn btn-gold">Read Full About Us &rarr;</Link>
                <Link to="/leadership" className="btn btn-outline">Meet Leadership &rarr;</Link>
              </div>
            </div>
            <div className="editorial-img-box">
              <img src={aboutCampusImage} alt="AMRID Public School Campus Building" loading="lazy" />
            </div>
          </div>
        </div>
      </section>

      {/* Facilities Preview */}
      <section className="page-section-alt">
        <div className="container">
          <div className="text-center-wrapper">
            <span className="section-tag">CAMPUS EXCELLENCE</span>
            <h2 className="section-title">Modern Amenities for Complete Growth</h2>
            <p className="section-subtitle">Dedicated infrastructure designed for safety, comfort, academic rigor, and moral well-being.</p>
          </div>

          <div className="facilities-grid">
            <div className="facility-card">
              <div className="facility-icon"><FeatureIcon name="boys-hostel" /></div>
              <h3 className="facility-title">Separate Boys&apos; &amp; Girls&apos; Hostel</h3>
              <p className="facility-desc">Safe, dedicated residential boarding with independent blocks, attentive wardens, and structured evening prep hours.</p>
            </div>
            <div className="facility-card">
              <div className="facility-icon"><FeatureIcon name="camera" /></div>
              <h3 className="facility-title">24/7 CCTV Security</h3>
              <p className="facility-desc">Round-the-clock camera surveillance across campus gates, academic corridors, study rooms, and hostel perimeters.</p>
            </div>
            <div className="facility-card">
              <div className="facility-icon"><FeatureIcon name="meal" /></div>
              <h3 className="facility-title">3-Time Fresh Nutritious Meals</h3>
              <p className="facility-desc">Wholesome, hygienically cooked breakfast, lunch, and dinner prepared fresh daily for residential students.</p>
            </div>
            <div className="facility-card">
              <div className="facility-icon"><FeatureIcon name="book" /></div>
              <h3 className="facility-title">Islamic Education &amp; Ethics</h3>
              <p className="facility-desc">Basic Tajweed fundamentals, daily moral values, and ethical character training integrated seamlessly with modern subjects.</p>
            </div>
          </div>

          <div style={{ textAlign: 'center', marginTop: '36px' }}>
            <Link to="/facilities" className="btn btn-blue-solid">Explore All Campus Facilities &rarr;</Link>
          </div>
        </div>
      </section>

      {/* Leadership Preview */}
      {school.show_leaders !== false && (
        <section className="page-section">
          <div className="container">
            <div className="text-center-wrapper">
              <span className="section-tag">GUIDING VISION</span>
              <h2 className="section-title">Message from School Leadership</h2>
              <p className="section-subtitle">Committed educators and administrators steering character, knowledge, and discipline.</p>
            </div>

            <div className="leadership-grid">
              <div className="leader-card">
                <div className="leader-card-header">
                  <div className="leader-avatar-wrapper">
                    <img src={dir.photo_url} className="leader-avatar-img" alt={`${dir.name || 'Director'}`} loading="lazy" />
                    <div className="leader-role-badge">Director</div>
                  </div>
                  <div className="leader-header-details">
                    <h3 className="leader-name">{dir.name || 'Md Danish Raza'}</h3>
                    <span className="leader-designation">Director, AMRID Public School</span>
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
                  <div className="leader-card-footer" style={{ marginTop: '14px' }}>
                    <Link to="/leadership" className="btn-read-more" style={{ display: 'inline-block' }}>Read Full Message &rarr;</Link>
                  </div>
                </div>
              </div>

              <div className="leader-card">
                <div className="leader-card-header">
                  <div className="leader-avatar-wrapper">
                    <img src={prin.photo_url} className="leader-avatar-img" alt={`${prin.name || 'Principal'}`} loading="lazy" />
                    <div className="leader-role-badge">Principal</div>
                  </div>
                  <div className="leader-header-details">
                    <h3 className="leader-name">{prin.name || 'Md Noorain Raza'}</h3>
                    <span className="leader-designation">Principal, AMRID Public School</span>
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
                  <div className="leader-card-footer" style={{ marginTop: '14px' }}>
                    <Link to="/leadership" className="btn-read-more" style={{ display: 'inline-block' }}>Read Full Message &rarr;</Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Notices & Events Updates (Dynamic from CMS) */}
      {(publishedNotices.length > 0 || publishedEvents.length > 0) && (
        <section className="page-section-alt">
          <div className="container">
            <div className="text-center-wrapper">
              <span className="section-tag">SCHOOL BULLETIN</span>
              <h2 className="section-title">Latest Notices &amp; Upcoming Events</h2>
              <p className="section-subtitle">Stay informed about academic circulars, admissions, and campus activities.</p>
            </div>

            <div className="updates-grid">
              {publishedNotices.map((notice) => (
                <article key={notice.id} className={`update-card${notice.is_important ? ' important' : ''}`}>
                  <div className="update-meta-row">
                    <span className="update-badge">{notice.category || 'Notice'}</span>
                    <span>{notice.date}</span>
                  </div>
                  <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '18px', color: 'var(--text-heading)' }}>{notice.title}</h3>
                  <p style={{ fontSize: '14px', color: 'var(--text-medium)', lineHeight: 1.6 }}>{notice.text}</p>
                </article>
              ))}
              {publishedEvents.map((evt) => (
                <article key={evt.id} className="update-card">
                  <div className="update-meta-row">
                    <span className="update-badge">Event</span>
                    <span>{evt.date} {evt.time ? `• ${evt.time}` : ''}</span>
                  </div>
                  <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '18px', color: 'var(--text-heading)' }}>{evt.title}</h3>
                  <p style={{ fontSize: '14px', color: 'var(--text-medium)', lineHeight: 1.6 }}>{evt.description}</p>
                  {evt.location && (
                    <span style={{ fontSize: '12.5px', color: 'var(--text-light)', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                      <FeatureIcon name="location" size={13} />
                      <span>{evt.location}</span>
                    </span>
                  )}
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Featured Gallery Preview */}
      {featuredGallery.length > 0 && (
        <section className="page-section">
          <div className="container">
            <div className="text-center-wrapper">
              <span className="section-tag">CAMPUS MOMENTS</span>
              <h2 className="section-title">A Glimpse into Life at AMRID</h2>
              <p className="section-subtitle">Real snapshots of our modern classrooms, residential hostel, and academic activities.</p>
            </div>

            <div className="gallery-grid">
              {featuredGallery.map((item, idx) => (
                <div key={item.id || idx} className="gallery-item-card">
                  <div
                    className="gallery-media-wrapper"
                    style={{ cursor: 'pointer' }}
                    onClick={() => setLightboxIndex(idx)}
                  >
                    <img
                      src={item.type === 'video' ? item.thumbnail_url || heroImageUrl : item.url}
                      alt={item.title}
                      loading="lazy"
                    />
                    <div className="gallery-item-overlay">
                      <span className="zoom-icon">+</span>
                      <span className="gallery-item-tag" style={{ textTransform: 'capitalize' }}>
                        {item.category || 'Campus'}
                      </span>
                    </div>
                  </div>
                  <div className="gallery-item-info">
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                  </div>
                </div>
              ))}
            </div>

            <div style={{ textAlign: 'center', marginTop: '36px' }}>
              <Link to="/gallery" className="btn btn-gold">View Full Photo &amp; Video Gallery &rarr;</Link>
            </div>
          </div>
        </section>
      )}

      {/* Admission Callout Banner */}
      <section className="page-section" style={{ background: 'linear-gradient(135deg, var(--primary-navy) 0%, var(--secondary-navy) 100%)', color: '#FFFFFF' }}>
        <div className="container" style={{ textAlign: 'center', maxWidth: '820px' }}>
          <span className="section-tag-light">ADMISSION SESSION 2026–27</span>
          <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '34px', fontWeight: 800, color: '#FFFFFF', marginBottom: '16px' }}>
            Give Your Child the Foundation They Deserve
          </h2>
          <p style={{ fontSize: '16px', color: 'rgba(255, 255, 255, 0.85)', lineHeight: 1.7, marginBottom: '30px' }}>
            Admissions are open from Nursery to Class VIII. Parents are warmly invited to submit an online enquiry, request a prospectus, or visit our campus for personal interaction and guided school tours.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '16px', flexWrap: 'wrap' }}>
            <Link to="/apply" className="btn btn-gold">Apply for Admission Now</Link>
            <Link to="/admissions" className="btn btn-white-border">View Admission Criteria &amp; FAQs</Link>
            <Link to="/contact" className="btn btn-white-border">Contact Admissions Desk</Link>
          </div>
        </div>
      </section>

      {/* Campus Visit & Quick Contact Card */}
      <section className="page-section-alt">
        <div className="container">
          <div className="editorial-grid" style={{ alignItems: 'stretch' }}>
            <div className="contact-info-card" style={{ margin: 0, padding: '36px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <span className="section-tag">CAMPUS LOCATION</span>
                <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '24px', color: 'var(--text-heading)', marginBottom: '12px' }}>
                  Visit AMRID Public School
                </h3>
                <p style={{ color: 'var(--text-medium)', lineHeight: 1.65, marginBottom: '18px' }}>
                  Conveniently situated in Fatma Nagar, Mandel, Baisi in Purnia, Bihar. Our campus office is open Monday through Saturday for parent inquiries and guided tours.
                </p>
                <p style={{ fontSize: '15px', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <FeatureIcon name="location" size={16} className="semantic-icon-badge compact" />
                  <span><strong>Address:</strong> {contact.address || 'Fatma Nagar, Mandel, Baisi, Purnia, Bihar, India'}</span>
                </p>
                <p style={{ fontSize: '15px', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <FeatureIcon name="clock" size={16} className="semantic-icon-badge compact" />
                  <span><strong>Office Hours:</strong> {school.office_timings || 'Mon – Sat: 8:00 AM – 3:30 PM'}</span>
                </p>
                <p style={{ fontSize: '15px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <FeatureIcon name="phone" size={16} className="semantic-icon-badge compact" />
                  <span>
                    <strong>Admissions Desk:</strong>{' '}
                    <a href={`tel:${dirPhone.replace(/[^0-9]/g, '')}`} style={{ color: 'var(--accent-gold)', fontWeight: 600 }}>
                      {dirPhone}
                    </a>
                  </span>
                </p>
              </div>
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                <Link to="/contact" className="btn btn-blue-solid">Full Contact Details &amp; Directions &rarr;</Link>
                <a href={`https://wa.me/${waNumber}`} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp-solid">
                  WhatsApp Helpline
                </a>
              </div>
            </div>

            <div className="editorial-img-box">
              <MapEmbed
                embedUrl={contact.google_maps_embed}
                directionsUrl={contact.google_maps_directions}
                address={contact.address}
                minHeight={320}
                eager={false}
              />
            </div>
          </div>
        </div>
      </section>

      <LightboxDialog
        items={featuredGallery}
        index={lightboxIndex}
        onChangeIndex={setLightboxIndex}
        onClose={() => setLightboxIndex(-1)}
      />
    </div>
  );
}

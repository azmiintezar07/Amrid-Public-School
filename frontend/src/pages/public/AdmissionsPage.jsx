import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useContent } from '../../context/ContentContext';
import PageBanner from '../../components/public/PageBanner';

const FAQS = [
  {
    q: 'What classes are currently open for admission?',
    a: 'Admissions for the 2026–27 academic year are open from Nursery through Class VIII. Both day scholar and residential hostel admissions are available based on seat capacity.'
  },
  {
    q: 'What languages are taught at AMRID Public School?',
    a: 'We provide a comprehensive trilingual education comprising English, Hindi, and Urdu, ensuring students develop balanced spoken and written fluency in all three languages alongside foundational Islamic moral studies.'
  },
  {
    q: "Are the boys' and girls' hostels truly separate?",
    a: 'Yes, completely separate. Our residential facilities feature independent, secure hostel blocks for boys and girls, supervised by dedicated male and female residential wardens respectively, with 24/7 CCTV surveillance across perimeters.'
  },
  {
    q: 'What are the school and office visiting hours?',
    a: 'School academic hours are Monday through Saturday, 8:00 AM to 2:00 PM. The administrative office is open for parent visits and admission queries Monday through Saturday, 8:00 AM to 3:30 PM.'
  },
  {
    q: 'What meals are provided in the hostel?',
    a: 'Residential students receive 3 freshly prepared, wholesome meals daily (breakfast, lunch, and dinner) along with evening snacks, cooked in a clean and strictly supervised kitchen environment.'
  }
];

export default function AdmissionsPage() {
  const { content } = useContent();
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <div className="page-view active">
      <PageBanner
        breadcrumb="Admissions"
        tag="ADMISSION SESSION 2026–27"
        title="Admissions Information"
        description={
          content.school_info?.admission_info ||
          'We welcome applications from Nursery to Class VIII for day scholars and residential hostel boarders. Learn about our procedure, age criteria, and guidelines.'
        }
      />

      <section className="page-section">
        <div className="container">
          <div className="text-center-wrapper">
            <span className="section-tag">HOW TO ENROLL</span>
            <h2 className="section-title">Four-Step Admission Process</h2>
            <p className="section-subtitle">A straightforward, transparent pathway designed to welcome your family into our school community.</p>
          </div>

          <div className="admission-steps-grid">
            {[
              ['1', 'Enquiry Submission', 'Fill out our quick online admission enquiry form or visit the school admission office in Fatma Nagar, Mandel, Baisi to collect the prospectus.'],
              ['2', 'Interaction & Assessment', "An informal child interaction and foundational assessment to understand your child's learning stage, language familiarity, and interests."],
              ['3', 'Document Verification', 'Submit required verification documents: birth certificate, previous report card / transfer certificate (if applicable), Aadhaar proof, and passport photos.'],
              ['4', 'Seat Confirmation', "Complete enrollment formalities, select Day Scholar or Residential Hostel option, and receive your child's welcome kit and class schedule."]
            ].map(([num, title, desc]) => (
              <div key={num} className="step-card">
                <div className="step-number">{num}</div>
                <h3 className="step-title">{title}</h3>
                <p className="step-desc">{desc}</p>
              </div>
            ))}
          </div>

          <div style={{ textAlign: 'center', marginTop: '36px' }}>
            <Link to="/apply" className="btn btn-gold">Proceed to Online Application Form &rarr;</Link>
          </div>
        </div>
      </section>

      <section className="page-section-alt">
        <div className="container">
          <div className="text-center-wrapper">
            <span className="section-tag">ADMISSION CRITERIA</span>
            <h2 className="section-title">Class Eligibility &amp; Age Guidelines</h2>
            <p className="section-subtitle">Recommended age parameters for 2026–27 enrollment from foundational years through middle school.</p>
          </div>

          <div className="eligibility-table-wrapper" tabIndex={0} role="region" aria-label="Class Eligibility Table">
            <table className="eligibility-table">
              <thead>
                <tr>
                  <th>Class / Grade</th>
                  <th>Age Requirement (as of 31 March)</th>
                  <th>Key Curriculum Focus</th>
                  <th>Boarding Option</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>Nursery</strong></td>
                  <td>3+ Years</td>
                  <td>Play-based learning, motor skills, basic phonics, moral rhymes</td>
                  <td>Day Scholar Only</td>
                </tr>
                <tr>
                  <td><strong>LKG</strong></td>
                  <td>4+ Years</td>
                  <td>Alphabet recognition, numbers, trilingual vocabulary basics</td>
                  <td>Day Scholar Only</td>
                </tr>
                <tr>
                  <td><strong>UKG</strong></td>
                  <td>5+ Years</td>
                  <td>Sentence formation, simple arithmetic, basic Islamic etiquette</td>
                  <td>Day Scholar / Hostel (on review)</td>
                </tr>
                <tr>
                  <td><strong>Classes I to V (Primary)</strong></td>
                  <td>6 to 10 Years</td>
                  <td>English, Hindi, Urdu, Mathematics, EVS, Islamic basic studies</td>
                  <td>Day Scholar &amp; Residential Hostel</td>
                </tr>
                <tr>
                  <td><strong>Classes VI to VIII (Middle)</strong></td>
                  <td>11 to 14 Years</td>
                  <td>Advanced Science, Social Studies, trilingual literature, Tajweed</td>
                  <td>Day Scholar &amp; Residential Hostel</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="page-section">
        <div className="container">
          <div className="text-center-wrapper">
            <span className="section-tag">COMMON INQUIRIES</span>
            <h2 className="section-title">Frequently Asked Questions</h2>
            <p className="section-subtitle">Clear answers to questions parents frequently ask regarding admissions, fees, and campus life.</p>
          </div>

          <div className="faq-accordion" style={{ maxWidth: '820px', margin: '0 auto' }}>
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className={`faq-item${isOpen ? ' open' : ''}`}>
                  <button
                    type="button"
                    className="faq-trigger"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  >
                    <span>{item.q}</span>
                    <span className="faq-icon">{isOpen ? '−' : '+'}</span>
                  </button>
                  <div className="faq-content" style={{ maxHeight: isOpen ? '320px' : '0' }}>
                    <p>{item.a}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div style={{ background: 'linear-gradient(135deg, var(--primary-navy) 0%, var(--secondary-navy) 100%)', borderRadius: 'var(--radius-md)', padding: '40px', marginTop: '50px', textAlign: 'center', color: '#FFFFFF' }}>
            <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '26px', color: '#FFFFFF', marginBottom: '12px' }}>
              Ready to Submit Your Admission Enquiry?
            </h3>
            <p style={{ color: 'rgba(255, 255, 255, 0.85)', fontSize: '15px', maxWidth: '600px', margin: '0 auto 24px' }}>
              Fill our quick online application form and our admissions desk will contact you with fee schedules, syllabus details, and visit appointments.
            </p>
            <Link to="/apply" className="btn btn-gold">Fill Online Admission Form Now</Link>
          </div>
        </div>
      </section>
    </div>
  );
}

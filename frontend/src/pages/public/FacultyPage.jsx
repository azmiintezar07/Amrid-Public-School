import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useContent } from '../../context/ContentContext';
import PageBanner from '../../components/public/PageBanner';
import StaffModal from '../../components/public/StaffModal';
import SlidingStage from '../../components/common/SlidingStage';
import SlidingTabBar from '../../components/common/SlidingTabBar';
import RevealScope from '../../components/common/RevealScope';
import NativeDialog from '../../components/common/NativeDialog';
import {
  ArrowRightIcon,
  BookOpenIcon,
  ClockIcon,
  DirectoryListIcon,
  GraduationIcon,
  SearchIcon
} from '../../components/common/UiIcons';

const PAGE_SIZE = 6;

const TABS = [
  { id: 'all', label: 'All Staff' },
  { id: 'leadership', label: 'School Leadership' },
  { id: 'teaching', label: 'Teaching Faculty' },
  { id: 'admin', label: 'Administrative Staff' },
  { id: 'support', label: 'Support Staff' }
];

const CATEGORY_LABELS = {
  leadership: 'School Leadership',
  teaching: 'Teaching Faculty',
  admin: 'Administrative Staff',
  support: 'Support Staff'
};

export default function FacultyPage() {
  const { content } = useContent();
  const [activeCategory, setActiveCategory] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [directoryOpen, setDirectoryOpen] = useState(false);
  const [directorySearch, setDirectorySearch] = useState('');
  const [reopenDirectoryOnClose, setReopenDirectoryOnClose] = useState(false);
  const [directoryHasMore, setDirectoryHasMore] = useState(false);
  const [directoryCanScrollUp, setDirectoryCanScrollUp] = useState(false);
  const [selectedMember, setSelectedMember] = useState(null);
  const [slideDirection, setSlideDirection] = useState('forward');
  const directoryRef = useRef(null);
  const directoryListRef = useRef(null);

  const handleSelectTab = (tabId) => {
    const prevIdx = TABS.findIndex((t) => t.id === activeCategory);
    const nextIdx = TABS.findIndex((t) => t.id === tabId);
    setSlideDirection(nextIdx >= prevIdx ? 'forward' : 'backward');
    setActiveCategory(tabId);
    setCurrentPage(1);
  };

  const filteredStaff = useMemo(() => {
    const active = (content.faculty_staff || [])
      .filter((f) => f.is_active !== false)
      .sort((a, b) => (Number(a.order) || 99) - (Number(b.order) || 99));

    return activeCategory === 'all' ? active : active.filter((f) => f.category === activeCategory);
  }, [content.faculty_staff, activeCategory]);

  const directoryMatches = useMemo(() => {
    const q = directorySearch.trim().toLowerCase();
    if (!q) return filteredStaff;
    return filteredStaff.filter((m) =>
      [m.name, m.designation, m.qualification, m.subject, CATEGORY_LABELS[m.category]]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q))
    );
  }, [filteredStaff, directorySearch]);

  const updateDirectoryScroll = useCallback(() => {
    const el = directoryListRef.current;
    if (!el) return;
    const moreBelow = el.scrollHeight - el.scrollTop - el.clientHeight > 14;
    const canUp = el.scrollTop > 18;
    setDirectoryHasMore(moreBelow);
    setDirectoryCanScrollUp(canUp);
  }, []);

  useEffect(() => {
    if (!directoryOpen) return;
    const raf = requestAnimationFrame(updateDirectoryScroll);
    window.addEventListener('resize', updateDirectoryScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', updateDirectoryScroll);
    };
  }, [directoryOpen, directoryMatches.length, updateDirectoryScroll]);

  const scrollDirectoryMore = () => {
    const el = directoryListRef.current;
    if (!el) return;
    el.scrollBy({ top: Math.max(220, el.clientHeight * 0.72), behavior: 'smooth' });
  };

  const scrollDirectoryTop = () => {
    directoryListRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const totalPages = Math.max(1, Math.ceil(filteredStaff.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const visibleStaff = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredStaff.slice(start, start + PAGE_SIZE);
  }, [filteredStaff, safePage]);

  const startIndex = filteredStaff.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const endIndex = Math.min(safePage * PAGE_SIZE, filteredStaff.length);

  const handlePageChange = (nextPage) => {
    if (nextPage < 1 || nextPage > totalPages || nextPage === safePage) return;
    setSlideDirection(nextPage > safePage ? 'forward' : 'backward');
    setCurrentPage(nextPage);
    directoryRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  const stageKey = `${activeCategory}-${safePage}`;
  const globalShowPhones = content.school_info?.show_faculty_phones !== false;

  return (
    <div className="page-view active">
      <PageBanner
        breadcrumb="Faculty & Staff"
        tag="OUR EDUCATORS & CAREGIVERS"
        title="Faculty & Staff"
        description="Meet our caring teachers, administrative officers, and residential support staff dedicated to inspiring young minds and ensuring student well-being."
      />

      <section className="page-section">
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '36px' }}>
            <SlidingTabBar
              tabs={TABS}
              activeId={activeCategory}
              onSelect={handleSelectTab}
              ariaLabel="Filter Faculty by Department"
              className="faculty-tabs faculty-tabs-nav"
              tabClassName="faculty-tab"
            />
          </div>

          <div ref={directoryRef}>
            <SlidingStage activeKey={stageKey} direction={slideDirection} className="faculty-directory-stage">
              <RevealScope scopeKey={stageKey} deps={[visibleStaff.length]}>
                <div className="faculty-grid">
                  {visibleStaff.length === 0 ? (
                    <div className="empty-faculty-notice" style={{ gridColumn: '1/-1', textAlign: 'center', color: 'var(--text-medium)', padding: '48px 0' }}>
                      <p>No faculty profiles currently listed under this category.</p>
                    </div>
                  ) : (
                    visibleStaff.map((member) => {
                      const categoryClass = member.category || 'teaching';
                      const categoryTitle = CATEGORY_LABELS[member.category] || 'Faculty Member';
                      const initials = (member.name || 'APS')
                        .split(' ')
                        .map((n) => n[0])
                        .slice(0, 2)
                        .join('')
                        .toUpperCase();

                      return (
                        <div key={member.id} className="staff-card" data-category={categoryClass}>
                          <div className="staff-card-header">
                            <div className="staff-avatar-wrapper">
                              {member.photo_url ? (
                                <img src={member.photo_url} alt={member.name} className="staff-avatar-img" loading="lazy" />
                              ) : (
                                <div className="staff-avatar-placeholder"><span>{initials}</span></div>
                              )}
                            </div>
                            <span className={`staff-category-pill pill-${categoryClass}`}>{categoryTitle}</span>
                          </div>

                          <div className="staff-card-body">
                            <h3 className="staff-name">{member.name}</h3>
                            <p className="staff-designation">{member.designation || 'Staff'}</p>

                            <div className="staff-meta-badges">
                              {member.qualification && (
                                <span className="staff-badge badge-qual">
                                  <GraduationIcon size={13} className="staff-badge-icon qual" />
                                  <span>{member.qualification}</span>
                                </span>
                              )}
                              {member.subject && (
                                <span className="staff-badge badge-subj">
                                  <BookOpenIcon size={13} className="staff-badge-icon subj" />
                                  <span>{member.subject}</span>
                                </span>
                              )}
                              {member.experience && (
                                <span className="staff-badge badge-exp">
                                  <ClockIcon size={13} className="staff-badge-icon exp" />
                                  <span>{member.experience}</span>
                                </span>
                              )}
                            </div>

                            {member.bio && (
                              <p className="staff-bio-excerpt">
                                {member.bio.length > 110 ? `${member.bio.slice(0, 105)}...` : member.bio}
                              </p>
                            )}
                          </div>

                          <div className="staff-card-footer">
                            <button
                              type="button"
                              className="btn-staff-detail"
                              onClick={() => {
                                setReopenDirectoryOnClose(false);
                                setSelectedMember(member);
                              }}
                            >
                              <span>View Full Profile</span>
                              <ArrowRightIcon size={15} />
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </RevealScope>
            </SlidingStage>

            {filteredStaff.length > PAGE_SIZE && (
              <div className="faculty-pagination-bar" role="navigation" aria-label="Faculty Directory Pages">
                <span className="faculty-count-summary">
                  Showing <strong>{startIndex}–{endIndex}</strong> of <strong>{filteredStaff.length}</strong> staff members
                </span>

                <div className="faculty-pagination-controls">
                  <button
                    type="button"
                    className="faculty-page-btn"
                    disabled={safePage === 1}
                    onClick={() => handlePageChange(safePage - 1)}
                  >
                    Prev
                  </button>

                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                    <button
                      key={pageNum}
                      type="button"
                      className={`faculty-page-num${pageNum === safePage ? ' active' : ''}`}
                      onClick={() => handlePageChange(pageNum)}
                      aria-current={pageNum === safePage ? 'page' : undefined}
                    >
                      {pageNum}
                    </button>
                  ))}

                  <button
                    type="button"
                    className="faculty-page-btn"
                    disabled={safePage === totalPages}
                    onClick={() => handlePageChange(safePage + 1)}
                  >
                    Next
                  </button>

                  <button
                    type="button"
                    className="faculty-page-btn faculty-directory-trigger"
                    onClick={() => {
                      setDirectorySearch('');
                      setDirectoryOpen(true);
                    }}
                  >
                    <DirectoryListIcon size={14} />
                    <span>View All ({filteredStaff.length})</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <NativeDialog
        open={directoryOpen}
        onClose={() => setDirectoryOpen(false)}
        className="native-dialog faculty-directory-dialog"
        ariaLabelledBy="faculty-directory-dialog-title"
      >
        <div className="directory-dialog-card">
          <div className="directory-dialog-header">
            <div>
              <h2 id="faculty-directory-dialog-title">
                {CATEGORY_LABELS[activeCategory] || 'Complete Faculty & Staff'} Directory
              </h2>
              <p>{filteredStaff.length} active members</p>
            </div>
            <button
              type="button"
              className="directory-dialog-close"
              aria-label="Close directory"
              autofocus
              onClick={() => setDirectoryOpen(false)}
            >
              &times;
            </button>
          </div>

          <div className="directory-dialog-search">
            <SearchIcon size={16} />
            <input
              type="text"
              value={directorySearch}
              onChange={(e) => setDirectorySearch(e.target.value)}
              placeholder="Search by name, designation, qualification, or subject..."
              aria-label="Search faculty directory"
            />
          </div>

          <div className={`directory-dialog-list-wrap${directoryHasMore ? ' has-more' : ''}`}>
            <div ref={directoryListRef} className="directory-dialog-list" onScroll={updateDirectoryScroll}>
              {directoryMatches.length === 0 ? (
                <p className="directory-dialog-empty">No matching faculty or staff members found.</p>
              ) : (
                directoryMatches.map((member) => {
                  const categoryClass = member.category || 'teaching';
                  const categoryTitle = CATEGORY_LABELS[member.category] || 'Faculty Member';
                  const initials = (member.name || 'APS')
                    .split(' ')
                    .map((n) => n[0])
                    .slice(0, 2)
                    .join('')
                    .toUpperCase();

                  return (
                    <button
                      key={member.id}
                      type="button"
                      className="directory-row-btn"
                      onClick={() => {
                        setReopenDirectoryOnClose(true);
                        setDirectoryOpen(false);
                        setSelectedMember(member);
                      }}
                    >
                      <div className="directory-row-avatar">
                        {member.photo_url ? (
                          <img src={member.photo_url} alt={member.name} />
                        ) : (
                          <span>{initials}</span>
                        )}
                      </div>
                      <div className="directory-row-info">
                        <div className="directory-row-top">
                          <strong>{member.name}</strong>
                          <span className={`staff-category-pill pill-${categoryClass}`}>{categoryTitle}</span>
                        </div>
                        <span className="directory-row-role">{member.designation || 'Staff'}</span>
                        <span className="directory-row-meta">
                          {[member.qualification, member.subject, member.experience].filter(Boolean).join(' • ')}
                        </span>
                      </div>
                      <ArrowRightIcon size={16} className="directory-row-arrow" />
                    </button>
                  );
                })
              )}
            </div>
            {directoryHasMore && <div className="directory-scroll-fade" aria-hidden="true" />}
          </div>

          <div className="directory-dialog-footer">
            <span className="directory-footer-count">
              Showing <strong>{directoryMatches.length}</strong> of <strong>{filteredStaff.length}</strong> profiles
            </span>

            {directoryHasMore ? (
              <button type="button" className="directory-more-indicator" onClick={scrollDirectoryMore}>
                <span>More profiles below</span>
                <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.3" aria-hidden="true">
                  <path d="M12 5v14M19 12l-7 7-7-7" />
                </svg>
              </button>
            ) : directoryCanScrollUp ? (
              <button type="button" className="directory-more-indicator is-top" onClick={scrollDirectoryTop}>
                <span>Back to top</span>
                <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.3" aria-hidden="true">
                  <path d="M12 19V5M5 12l7-7 7 7" />
                </svg>
              </button>
            ) : (
              <span className="directory-footer-hint">Click any profile to inspect details</span>
            )}
          </div>
        </div>
      </NativeDialog>

      <StaffModal
        member={selectedMember}
        showPhone={Boolean(globalShowPhones && selectedMember?.show_phone !== false)}
        onClose={() => {
          setSelectedMember(null);
          if (reopenDirectoryOnClose) {
            setReopenDirectoryOnClose(false);
            setDirectoryOpen(true);
          }
        }}
      />
    </div>
  );
}

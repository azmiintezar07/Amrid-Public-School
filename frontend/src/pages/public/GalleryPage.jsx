import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useContent } from '../../context/ContentContext';
import PageBanner from '../../components/public/PageBanner';
import LightboxDialog from '../../components/public/LightboxDialog';
import SlidingStage from '../../components/common/SlidingStage';
import SlidingTabBar from '../../components/common/SlidingTabBar';
import RevealScope from '../../components/common/RevealScope';
import NativeDialog from '../../components/common/NativeDialog';
import { ArrowRightIcon, DirectoryListIcon, SearchIcon } from '../../components/common/UiIcons';

const PAGE_SIZE = 6;

const GALLERY_TABS = [
  { id: 'all', label: 'All Photos' },
  { id: 'campus', label: 'Campus & Building' },
  { id: 'classroom', label: 'Classrooms' },
  { id: 'hostel', label: 'Hostel Life' },
  { id: 'events', label: 'Events & Activities' },
  { id: 'videos', label: 'Videos / Reels' }
];

const TAB_LABELS = {
  all: 'Complete School Gallery',
  campus: 'Campus & Building Gallery',
  classroom: 'Classrooms Gallery',
  hostel: 'Hostel Life Gallery',
  events: 'Events & Activities Gallery',
  videos: 'Videos & Reels Gallery'
};

export default function GalleryPage() {
  const { content } = useContent();
  const [activeTab, setActiveTab] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [lightboxIndex, setLightboxIndex] = useState(-1);
  const [directoryOpen, setDirectoryOpen] = useState(false);
  const [directorySearch, setDirectorySearch] = useState('');
  const [reopenDirectoryOnClose, setReopenDirectoryOnClose] = useState(false);
  const [directoryHasMore, setDirectoryHasMore] = useState(false);
  const [directoryCanScrollUp, setDirectoryCanScrollUp] = useState(false);
  const [slideDirection, setSlideDirection] = useState('forward');
  const directoryRef = useRef(null);
  const directoryListRef = useRef(null);

  const handleSelectTab = (tabId) => {
    const prevIdx = GALLERY_TABS.findIndex((t) => t.id === activeTab);
    const nextIdx = GALLERY_TABS.findIndex((t) => t.id === tabId);
    setSlideDirection(nextIdx >= prevIdx ? 'forward' : 'backward');
    setActiveTab(tabId);
    setCurrentPage(1);
    setLightboxIndex(-1);
  };

  const publishedItems = useMemo(
    () => (content.gallery || []).filter((item) => item.is_published !== false),
    [content.gallery]
  );

  const filteredItems = useMemo(() => {
    if (activeTab === 'all') return publishedItems;
    if (activeTab === 'videos') return publishedItems.filter((item) => item.type === 'video');
    return publishedItems.filter((item) => item.category === activeTab);
  }, [publishedItems, activeTab]);

  const directoryMatches = useMemo(() => {
    const q = directorySearch.trim().toLowerCase();
    const mapped = filteredItems.map((item, globalIdx) => ({ item, globalIdx }));
    if (!q) return mapped;
    return mapped.filter(({ item }) =>
      [item.title, item.description, item.category, item.type]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q))
    );
  }, [filteredItems, directorySearch]);

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const visibleItems = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredItems.slice(start, start + PAGE_SIZE);
  }, [filteredItems, safePage]);

  const startIndex = filteredItems.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const endIndex = Math.min(safePage * PAGE_SIZE, filteredItems.length);

  const handlePageChange = (nextPage) => {
    if (nextPage < 1 || nextPage > totalPages || nextPage === safePage) return;
    setSlideDirection(nextPage > safePage ? 'forward' : 'backward');
    setCurrentPage(nextPage);
    directoryRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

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

  const fallbackThumb =
    content.hero_section?.image_url ||
    'https://res.cloudinary.com/amadnbsn/image/upload/v1796394807/AMRID_PUBLIC_SCHOOL/hero-campus.jpg';

  const stageKey = `${activeTab}-${safePage}`;

  return (
    <div className="page-view active">
      <PageBanner
        breadcrumb="Gallery"
        tag="CAMPUS LIFE IN PICTURES"
        title="School Gallery"
        description="Explore photography and moments from AMRID Public School, featuring our campus infrastructure, classroom learning, hostel boarding, and student activities."
      />

      <section className="page-section">
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '36px' }}>
            <SlidingTabBar
              tabs={GALLERY_TABS}
              activeId={activeTab}
              onSelect={handleSelectTab}
              ariaLabel="Filter Gallery Categories"
              className="gallery-category-nav gallery-tabs-nav"
              tabClassName="gallery-tab"
            />
          </div>

          <div ref={directoryRef}>
            <SlidingStage activeKey={stageKey} direction={slideDirection} className="gallery-directory-stage">
              <RevealScope scopeKey={stageKey} deps={[visibleItems.length]}>
                <div className="gallery-grid">
                  {visibleItems.length === 0 ? (
                    <div style={{ gridColumn: '1/-1', textAlign: 'center', color: 'var(--text-medium)', padding: '48px 0' }}>
                      <p>No photos or media items under this category currently.</p>
                    </div>
                  ) : (
                    visibleItems.map((item, idx) => {
                      const globalIdx = (safePage - 1) * PAGE_SIZE + idx;
                      return (
                        <div
                          key={item.id || globalIdx}
                          className={`gallery-item-card${item.type === 'video' ? ' video-card' : ''}`}
                        >
                          <div
                            className="gallery-media-wrapper"
                            style={{ cursor: 'pointer' }}
                            onClick={() => {
                              setReopenDirectoryOnClose(false);
                              setLightboxIndex(globalIdx);
                            }}
                          >
                            <img
                              src={item.type === 'video' ? item.thumbnail_url || fallbackThumb : item.url}
                              alt={item.title}
                              loading="lazy"
                              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            />
                            <div className="gallery-item-overlay">
                              {item.type === 'video' ? (
                                <div className="play-btn-circle">
                                  <span className="play-triangle" />
                                </div>
                              ) : (
                                <span className="zoom-icon">+</span>
                              )}
                              <span className="gallery-item-tag" style={{ textTransform: 'capitalize' }}>
                                {item.type === 'video' ? 'Video' : item.category || 'Campus'}
                              </span>
                            </div>
                          </div>
                          <div className="gallery-item-info">
                            <h3>{item.title}</h3>
                            <p>{item.description}</p>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </RevealScope>
            </SlidingStage>

            {filteredItems.length > PAGE_SIZE && (
              <div className="faculty-pagination-bar" role="navigation" aria-label="Gallery Pages">
                <span className="faculty-count-summary">
                  Showing <strong>{startIndex}–{endIndex}</strong> of <strong>{filteredItems.length}</strong> gallery items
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
                    <span>View All ({filteredItems.length})</span>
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
        ariaLabelledBy="gallery-directory-dialog-title"
      >
        <div className="directory-dialog-card">
          <div className="directory-dialog-header">
            <div>
              <h2 id="gallery-directory-dialog-title">{TAB_LABELS[activeTab] || 'Complete School Gallery'}</h2>
              <p>{filteredItems.length} media items</p>
            </div>
            <button
              type="button"
              className="directory-dialog-close"
              aria-label="Close gallery directory"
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
              placeholder="Search gallery by title, category, or description..."
              aria-label="Search gallery items"
            />
          </div>

          <div className={`directory-dialog-list-wrap${directoryHasMore ? ' has-more' : ''}`}>
            <div ref={directoryListRef} className="directory-dialog-list" onScroll={updateDirectoryScroll}>
              {directoryMatches.length === 0 ? (
                <p className="directory-dialog-empty">No matching gallery items found.</p>
              ) : (
                directoryMatches.map(({ item, globalIdx }) => (
                  <button
                    key={item.id || globalIdx}
                    type="button"
                    className="directory-row-btn"
                    onClick={() => {
                      setReopenDirectoryOnClose(true);
                      setDirectoryOpen(false);
                      setLightboxIndex(globalIdx);
                    }}
                  >
                    <div className="directory-row-thumb">
                      <img
                        src={item.type === 'video' ? item.thumbnail_url || fallbackThumb : item.url}
                        alt={item.title || 'Gallery media'}
                        loading="lazy"
                      />
                    </div>
                    <div className="directory-row-info">
                      <div className="directory-row-top">
                        <strong>{item.title || 'Campus Moment'}</strong>
                        <span className={`staff-category-pill ${item.type === 'video' ? 'pill-admin' : 'pill-teaching'}`}>
                          {item.type === 'video' ? 'Video' : item.category || 'Campus'}
                        </span>
                      </div>
                      <span className="directory-row-meta">{item.description || 'AMRID Public School Gallery'}</span>
                    </div>
                    <ArrowRightIcon size={16} className="directory-row-arrow" />
                  </button>
                ))
              )}
            </div>
            {directoryHasMore && <div className="directory-scroll-fade" aria-hidden="true" />}
          </div>

          <div className="directory-dialog-footer">
            <span className="directory-footer-count">
              Showing <strong>{directoryMatches.length}</strong> of <strong>{filteredItems.length}</strong> items
            </span>

            {directoryHasMore ? (
              <button type="button" className="directory-more-indicator" onClick={scrollDirectoryMore}>
                <span>More items below</span>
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
              <span className="directory-footer-hint">Click any item to open preview</span>
            )}
          </div>
        </div>
      </NativeDialog>

      <LightboxDialog
        items={filteredItems}
        index={lightboxIndex}
        onChangeIndex={setLightboxIndex}
        onClose={() => {
          setLightboxIndex(-1);
          if (reopenDirectoryOnClose) {
            setReopenDirectoryOnClose(false);
            setDirectoryOpen(true);
          }
        }}
      />
    </div>
  );
}

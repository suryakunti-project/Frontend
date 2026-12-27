import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowRight, Bell, BookOpen, Calendar, CheckCircle2, ChevronDown,
  ChevronLeft, ChevronRight, Clock, Download, GraduationCap, Info,
  Maximize2, Menu, Minimize2, Quote, RotateCcw, Search, Sparkles,
  X, ZoomIn, ZoomOut,
} from 'lucide-react'
import { getCafePhotoUrl, handleCafeImageError } from '../data/cafeMedia.js'
import { formatINR } from '../utils/currency.js'
import '../styles/SchoolCollegeThemes.css'

const ZOOM_STEPS = [75, 90, 100, 110, 120]

export default function SchoolCollegeViewer({ concept, initialPage = 0, onClose }) {
  const {
    name, brand, crest, theme, stripText, stripBadge, eyebrow, headline, tagline,
    ctaPrimary, ctaSecondary, heroNote, heroPhoto, principal, programmes,
    faculty, gallery, notices, calendar, lifeItems, faqs, aboutCopy, pages,
  } = concept

  const [pageIdx, setPageIdx] = useState(initialPage)
  const [zoomIdx, setZoomIdx] = useState(2) // 100%
  const [isFs, setIsFs] = useState(false)
  const [mobMenu, setMobMenu] = useState(false)

  // Discovery, Filters & Modals
  const [searchTerm, setSearchTerm] = useState('')
  const [deptFilter, setDeptFilter] = useState('all')
  const [sortBy, setSortBy] = useState('featured')
  const [activeProg, setActiveProg] = useState(null)
  const [activeFaculty, setActiveFaculty] = useState(null)

  // Gallery Lightbox
  const [galFilter, setGalFilter] = useState('all')
  const [lbIndex, setLbIndex] = useState(-1)

  // Notices & Calendar filters
  const [noticeCat, setNoticeCat] = useState('all')
  const [termFilter, setTermFilter] = useState('all')

  // FAQ Accordion
  const [openFaq, setOpenFaq] = useState(0)

  // Admission Enquiry Demo Form
  const [form, setForm] = useState({
    studentName: '', guardianName: '', phone: '', email: '',
    programme: programmes[0]?.title || '', session: '2027–28 (Demo)', message: '',
  })
  const [errors, setErrors] = useState({})
  const [confirmation, setConfirmation] = useState(null)
  const [toast, setToast] = useState('')

  const shellRef = useRef(null)
  const scrollRef = useRef(null)
  const touchStartX = useRef(null)

  const currentPage = pages[pageIdx] || pages[0]
  const zoom = ZOOM_STEPS[zoomIdx]

  const flashToast = useCallback((msg) => {
    setToast(msg)
    window.clearTimeout(flashToast._t)
    flashToast._t = window.setTimeout(() => setToast(''), 2800)
  }, [])

  const goPage = useCallback((idx) => {
    const clamped = Math.max(0, Math.min(pages.length - 1, idx))
    setPageIdx(clamped)
    setMobMenu(false)
    if (scrollRef.current) scrollRef.current.scrollTop = 0
  }, [pages.length])

  const goMode = useCallback((mode) => {
    const found = pages.findIndex(p => p.mode === mode)
    if (found >= 0) goPage(found)
  }, [pages, goPage])

  const prevPage = useCallback(() => goPage(pageIdx - 1), [goPage, pageIdx])
  const nextPage = useCallback(() => goPage(pageIdx + 1), [goPage, pageIdx])

  const filteredGallery = useMemo(() => {
    if (galFilter === 'all') return gallery
    return gallery.filter(g => g.tag === galFilter)
  }, [gallery, galFilter])

  // Keyboard navigation across viewer & lightbox
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        if (lbIndex >= 0) setLbIndex(-1)
        else if (activeProg) setActiveProg(null)
        else if (activeFaculty) setActiveFaculty(null)
        else onClose()
        return
      }
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return
      if (lbIndex >= 0) {
        if (e.key === 'ArrowLeft') setLbIndex(i => (i - 1 + filteredGallery.length) % filteredGallery.length)
        if (e.key === 'ArrowRight') setLbIndex(i => (i + 1) % filteredGallery.length)
        return
      }
      if (!activeProg && !activeFaculty) {
        if (e.key === 'ArrowLeft') prevPage()
        if (e.key === 'ArrowRight') nextPage()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [activeFaculty, activeProg, filteredGallery.length, lbIndex, nextPage, onClose, prevPage])

  // Fullscreen sync
  useEffect(() => {
    const onFsChange = () => setIsFs(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', onFsChange)
    return () => document.removeEventListener('fullscreenchange', onFsChange)
  }, [])

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement && shellRef.current?.requestFullscreen) {
        await shellRef.current.requestFullscreen()
      } else if (document.fullscreenElement && document.exitFullscreen) {
        await document.exitFullscreen()
      }
    } catch {
      flashToast('Fullscreen not available in this browser view')
    }
  }

  // Mobile swipe navigation
  const onTouchStart = (e) => { touchStartX.current = e.touches[0].clientX }
  const onTouchEnd = (e) => {
    if (touchStartX.current === null || activeProg || activeFaculty || lbIndex >= 0) return
    const dx = e.changedTouches[0].clientX - touchStartX.current
    if (Math.abs(dx) > 60) {
      if (dx < 0) nextPage()
      else prevPage()
    }
    touchStartX.current = null
  }

  // Filtered programmes
  const depts = useMemo(() => ['all', ...Array.from(new Set(programmes.map(p => p.dept)))], [programmes])
  const filteredProgrammes = useMemo(() => {
    const q = searchTerm.trim().toLowerCase()
    const list = programmes.filter(p => {
      const dOk = deptFilter === 'all' || p.dept === deptFilter
      const qOk = !q || p.title.toLowerCase().includes(q) || p.dept.toLowerCase().includes(q) || p.level.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q)
      return dOk && qOk
    })
    if (sortBy === 'name') return [...list].sort((a, b) => a.title.localeCompare(b.title))
    if (sortBy === 'fee') return [...list].sort((a, b) => a.feeNote - b.feeNote)
    return list
  }, [programmes, searchTerm, deptFilter, sortBy])

  const galleryTags = useMemo(() => ['all', ...Array.from(new Set(gallery.map(g => g.tag)))], [gallery])
  const noticeCats = useMemo(() => ['all', ...Array.from(new Set(notices.map(n => n.cat)))], [notices])
  const filteredNotices = useMemo(
    () => (noticeCat === 'all' ? notices : notices.filter(n => n.cat === noticeCat)),
    [notices, noticeCat]
  )
  const terms = useMemo(() => ['all', ...Array.from(new Set(calendar.map(c => c.term)))], [calendar])
  const filteredCalendar = useMemo(
    () => (termFilter === 'all' ? calendar : calendar.filter(c => c.term === termFilter)),
    [calendar, termFilter]
  )

  const downloadProspectus = () => {
    const lines = [
      `${brand} — ${name}`,
      '========================================',
      'SAMPLE PROSPECTUS (FRONTEND DEMO ONLY)',
      'Notice: Fictional institution. No accreditation, ranking, affiliation,',
      'examination result, placement record, or live admission is claimed.',
      '',
      `Head / Leadership: ${principal.name} (${principal.title})`,
      `"${principal.quote}"`,
      '',
      'Programmes / Classes / Tracks:',
      ...programmes.map(p => `- ${p.title} (${p.level} | ${p.dept} | ${p.duration}) — Sample ₹ ref: ${p.feeNote > 0 ? formatINR(p.feeNote) : 'Shared facility'}`),
      '',
      'Sample Notices:',
      ...notices.map(n => `- [${n.cat}] ${n.title} (${n.date})`),
      '',
      'Generated client-side in WebStudio.',
    ].join('\n')
    const blob = new Blob([lines], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `sample-prospectus-${concept.id}.txt`
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
    flashToast(`Downloaded sample prospectus for ${brand}`)
  }

  const enquireProgramme = (title) => {
    setForm(f => ({ ...f, programme: title }))
    setActiveProg(null)
    goMode('admissions')
    flashToast(`Selected "${title}" for demo enquiry`)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const nextErr = {}
    if (!form.studentName.trim()) nextErr.studentName = 'Enter student name.'
    if (!form.guardianName.trim()) nextErr.guardianName = 'Enter parent/guardian name.'
    if (!/^[0-9+\-\s]{7,16}$/.test(form.phone.trim())) nextErr.phone = 'Enter a valid contact number.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) nextErr.email = 'Enter a valid email address.'
    if (form.message.trim().length < 10) nextErr.message = 'Add a short enquiry note (10+ characters).'
    setErrors(nextErr)
    if (Object.keys(nextErr).length > 0) return

    const refId = `ED-${Math.floor(1000 + Math.random() * 9000)}`
    setConfirmation({ refId, ...form })
    flashToast(`Demo enquiry ${refId} recorded`)
  }

  const renderProgrammeCard = (prog) => (
    <article key={prog.id} className="edv-card">
      <div className="edv-card-media" onClick={() => setActiveProg(prog)}>
        <img src={getCafePhotoUrl(prog.image, 620, 80)} alt={prog.title} loading="lazy" onError={e => handleCafeImageError(e, prog.title)} />
        <span className="edv-card-badge">{prog.badge}</span>
      </div>
      <div className="edv-card-body">
        <span className="edv-card-type">{prog.dept} • {prog.duration}</span>
        <h3>{prog.title}</h3>
        <p className="edv-card-desc">{prog.desc}</p>
        <div className="edv-card-foot">
          <span className="edv-meta-sm">{prog.level}</span>
          <button type="button" className="edv-btn primary" onClick={() => setActiveProg(prog)}>
            Details <ArrowRight size={12} />
          </button>
        </div>
      </div>
    </article>
  )

  return (
    <div className="edv-overlay" role="dialog" aria-modal="true" aria-label={`${name} website presentation`}>
      <div ref={shellRef} className={`edv-shell edv-theme-${theme}`}>
        {/* Viewer Toolbar */}
        <div className="edv-bar">
          <div className="edv-bar-left">
            <strong>{brand}</strong>
            <span>{currentPage.label} — {currentPage.note}</span>
            <em className="edv-demo-tag">FICTIONAL DEMO</em>
          </div>

          <div className="edv-bar-mid">
            <button type="button" className="edv-icon-btn" onClick={prevPage} disabled={pageIdx === 0} aria-label="Previous page">
              <ChevronLeft size={14} />
            </button>
            <span className="edv-counter">{pageIdx + 1} / {pages.length}</span>
            <button type="button" className="edv-icon-btn" onClick={nextPage} disabled={pageIdx === pages.length - 1} aria-label="Next page">
              <ChevronRight size={14} />
            </button>
          </div>

          <div className="edv-bar-right">
            <button type="button" className="edv-icon-btn" onClick={() => setZoomIdx(i => Math.max(0, i - 1))} aria-label="Zoom out"><ZoomOut size={13} /></button>
            <button type="button" className="edv-icon-btn" onClick={() => setZoomIdx(2)} aria-label="Reset zoom">{zoom}%</button>
            <button type="button" className="edv-icon-btn" onClick={() => setZoomIdx(i => Math.min(ZOOM_STEPS.length - 1, i + 1))} aria-label="Zoom in"><ZoomIn size={13} /></button>
            <button type="button" className="edv-icon-btn" onClick={toggleFullscreen} aria-label="Toggle fullscreen">
              {isFs ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
            </button>
            <button type="button" className="edv-icon-btn edv-close" onClick={onClose} aria-label="Close viewer">
              <X size={14} /> Close
            </button>
          </div>
        </div>

        {/* Presentation Stage */}
        <div className="edv-stage" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
          {pageIdx > 0 && (
            <button type="button" className="edv-side-nav edv-side-prev" onClick={prevPage} aria-label="Previous slide">
              <ChevronLeft size={20} />
            </button>
          )}
          {pageIdx < pages.length - 1 && (
            <button type="button" className="edv-side-nav edv-side-next" onClick={nextPage} aria-label="Next slide">
              <ChevronRight size={20} />
            </button>
          )}

          <div ref={scrollRef} className="edv-scroll">
            <div className="edv-canvas" style={{ transform: zoom === 100 ? undefined : `scale(${zoom / 100})` }}>
              {/* Inner Strip */}
              <div className="edv-site-strip">
                <span><GraduationCap size={12} style={{ verticalAlign: 'middle', marginRight: 5 }} />{stripText}</span>
                <span>{stripBadge}</span>
              </div>

              {/* Sticky Site Navigation */}
              <nav className="edv-site-nav" aria-label={`${brand} navigation`}>
                <button type="button" className="edv-site-brand" onClick={() => goMode('home')}>
                  <i className="edv-site-crest">{crest}</i>{brand}
                </button>

                <div className={`edv-site-links ${mobMenu ? 'open' : ''}`}>
                  {pages.slice(0, 7).map((p, idx) => (
                    <button key={p.mode} type="button" className={pageIdx === idx ? 'on' : ''} onClick={() => goPage(idx)}>
                      {p.label.split(' ')[0]}
                    </button>
                  ))}
                  <button type="button" className={currentPage.mode === 'admissions' ? 'on' : ''} onClick={() => goMode('admissions')}>
                    Admissions
                  </button>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <button type="button" className="edv-pill-btn" onClick={downloadProspectus}>
                    <Download size={12} /> Prospectus
                  </button>
                  <button type="button" className="edv-mob-toggle" onClick={() => setMobMenu(v => !v)} aria-label="Toggle site menu">
                    {mobMenu ? <X size={16} /> : <Menu size={16} />}
                  </button>
                </div>
              </nav>

              {/* Inner Page Body */}
              <main className="edv-body">
                {currentPage.mode === 'home' && (
                  <>
                    {concept.heroStyle === 'full' ? (
                      <section className="edv-hero-full">
                        <img src={getCafePhotoUrl(heroPhoto, 1180, 82)} alt={brand} onError={e => handleCafeImageError(e, brand)} />
                        <div className="edv-hero-scrim" />
                        <div className="edv-hero-full-copy">
                          <span className="edv-eyebrow" style={{ color: '#fff' }}>{eyebrow}</span>
                          <h1>{headline.join(' ')}</h1>
                          <p>{tagline}</p>
                          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                            <button type="button" className="edv-btn primary" onClick={() => goMode('admissions')}>{ctaPrimary}</button>
                            <button type="button" className="edv-btn light" onClick={() => goMode('academics')}>{ctaSecondary}</button>
                          </div>
                        </div>
                      </section>
                    ) : (
                      <section className="edv-hero-split">
                        <div>
                          <span className="edv-eyebrow">{eyebrow}</span>
                          <h1>{headline.join(' ')}</h1>
                          <p>{tagline}</p>
                          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                            <button type="button" className="edv-btn primary" onClick={() => goMode('admissions')}>{ctaPrimary}</button>
                            <button type="button" className="edv-btn" onClick={() => goMode('academics')}>{ctaSecondary}</button>
                          </div>
                        </div>
                        <div className="edv-hero-split-img">
                          <img src={getCafePhotoUrl(heroPhoto, 900, 82)} alt={brand} onError={e => handleCafeImageError(e, brand)} />
                          <span>{heroNote}</span>
                        </div>
                      </section>
                    )}

                    <section>
                      <div className="edv-section-head" style={{ marginBottom: 14 }}>
                        <div>
                          <span className="edv-eyebrow">ACADEMIC HIGHLIGHTS</span>
                          <h2 className="edv-h2">Featured Programmes &amp; Wings</h2>
                        </div>
                        <button type="button" className="edv-btn" onClick={() => goMode('academics')}>
                          Explore All {programmes.length} <ArrowRight size={13} />
                        </button>
                      </div>
                      <div className="edv-grid">{programmes.slice(0, 3).map(renderProgrammeCard)}</div>
                    </section>

                    <div className="edv-two-col">
                      <div className="edv-panel">
                        <span className="edv-eyebrow"><Quote size={12} /> LEADERSHIP NOTE</span>
                        <p style={{ margin: 0, fontSize: 14, lineHeight: 1.65 }}>“{principal.quote}”</p>
                        <div style={{ marginTop: 6 }}>
                          <strong style={{ display: 'block', fontSize: 13 }}>{principal.name}</strong>
                          <span style={{ fontSize: 11.5, color: 'var(--ed-muted)' }}>{principal.title}</span>
                        </div>
                      </div>
                      <div className="edv-panel">
                        <span className="edv-eyebrow"><Bell size={12} /> LATEST ANNOUNCEMENTS</span>
                        {notices.slice(0, 2).map(n => (
                          <div key={n.title} style={{ paddingTop: 6, borderTop: '1px solid var(--ed-line)' }}>
                            <strong style={{ fontSize: 13.5, display: 'block' }}>{n.title}</strong>
                            <span style={{ fontSize: 11, color: 'var(--ed-muted)' }}>{n.cat} • {n.date}</span>
                          </div>
                        ))}
                        <button type="button" className="edv-btn" onClick={() => goMode('notices')} style={{ alignSelf: 'flex-start' }}>
                          Open Notice Board <ArrowRight size={12} />
                        </button>
                      </div>
                    </div>
                  </>
                )}

                {currentPage.mode === 'academics' && (
                  <>
                    <div className="edv-section-head">
                      <div>
                        <span className="edv-eyebrow"><BookOpen size={12} /> ACADEMICS &amp; PROGRAMMES</span>
                        <h2 className="edv-h2">Search Courses, Classes &amp; Tracks</h2>
                        <p className="edv-sub">Filter by department or keyword. Click any card for duration, eligibility, and sample ₹ reference details.</p>
                      </div>
                    </div>

                    <div className="edv-filter-bar">
                      <div className="edv-input-wrap">
                        <Search size={14} />
                        <input
                          type="text"
                          value={searchTerm}
                          onChange={e => setSearchTerm(e.target.value)}
                          placeholder="Search course, stream, batch or department…"
                          aria-label="Search academic programmes"
                        />
                        {searchTerm && (
                          <button type="button" onClick={() => setSearchTerm('')} style={{ border: 0, background: 'transparent', color: 'inherit', cursor: 'pointer' }} aria-label="Clear search">
                            <X size={13} />
                          </button>
                        )}
                      </div>

                      <select className="edv-select" value={deptFilter} onChange={e => setDeptFilter(e.target.value)} aria-label="Filter department">
                        {depts.map(d => <option key={d} value={d}>{d === 'all' ? 'All Departments' : d}</option>)}
                      </select>

                      <select className="edv-select" value={sortBy} onChange={e => setSortBy(e.target.value)} aria-label="Sort programmes">
                        <option value="featured">Sort: Featured</option>
                        <option value="name">Name: A – Z</option>
                        <option value="fee">Sample Fee: Low – High</option>
                      </select>
                    </div>

                    {filteredProgrammes.length > 0 ? (
                      <div className="edv-grid">{filteredProgrammes.map(renderProgrammeCard)}</div>
                    ) : (
                      <div className="edv-panel" style={{ alignItems: 'center', textAlign: 'center' }}>
                        <h3>No matching programmes</h3>
                        <p className="edv-sub">Try clearing the search query or selecting another department.</p>
                        <button type="button" className="edv-btn" onClick={() => { setSearchTerm(''); setDeptFilter('all') }}>
                          <RotateCcw size={13} /> Reset Filters
                        </button>
                      </div>
                    )}
                  </>
                )}

                {currentPage.mode === 'faculty' && (
                  <>
                    <div className="edv-section-head">
                      <div>
                        <span className="edv-eyebrow">FACULTY &amp; MENTORS</span>
                        <h2 className="edv-h2">Academic Leadership &amp; Departments</h2>
                        <p className="edv-sub">Click any illustrative faculty profile card to view specialization, bio, and sample office hours.</p>
                      </div>
                    </div>
                    <div className="edv-two-col">
                      {faculty.map(f => (
                        <div key={f.name} className="edv-fac-card" role="button" tabIndex={0} onClick={() => setActiveFaculty(f)} onKeyDown={e => (e.key === 'Enter' || e.key === ' ') && setActiveFaculty(f)}>
                          <img src={getCafePhotoUrl(f.image, 300, 82)} alt={f.name} onError={e => handleCafeImageError(e, f.name)} />
                          <div>
                            <span className="edv-eyebrow">{f.dept}</span>
                            <h3>{f.name}</h3>
                            <strong style={{ fontSize: 12, color: 'var(--ed-muted)' }}>{f.role}</strong>
                            <p>{f.spec}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="edv-disclaimer">Note: All faculty names, designations, and office hours above are fictional sample profiles for demonstration.</div>
                  </>
                )}

                {currentPage.mode === 'campus' && (
                  <>
                    <div className="edv-section-head">
                      <div>
                        <span className="edv-eyebrow">CAMPUS &amp; INFRASTRUCTURE</span>
                        <h2 className="edv-h2">Interactive Campus Gallery</h2>
                        <p className="edv-sub">Filter by space and click any photo to open the fullscreen gallery lightbox.</p>
                      </div>
                    </div>
                    <div className="edv-chip-row">
                      {galleryTags.map(t => (
                        <button key={t} type="button" className={`edv-chip ${galFilter === t ? 'on' : ''}`} onClick={() => { setGalFilter(t); setLbIndex(-1) }}>
                          {t === 'all' ? 'All Spaces' : t}
                        </button>
                      ))}
                    </div>
                    <div className="edv-gallery-grid">
                      {filteredGallery.map((g, idx) => (
                        <div key={g.image} className="edv-gal-tile" role="button" tabIndex={0} onClick={() => setLbIndex(idx)} onKeyDown={e => (e.key === 'Enter' || e.key === ' ') && setLbIndex(idx)}>
                          <img src={getCafePhotoUrl(g.image, 620, 80)} alt={g.title} loading="lazy" onError={e => handleCafeImageError(e, g.title)} />
                          <span><b>{g.title}</b><small>{g.tag}</small></span>
                        </div>
                      ))}
                    </div>
                  </>
                )}

                {currentPage.mode === 'notices' && (
                  <>
                    <div className="edv-section-head">
                      <div>
                        <span className="edv-eyebrow"><Bell size={12} /> NOTICE BOARD</span>
                        <h2 className="edv-h2">Notices &amp; Announcements</h2>
                      </div>
                      <button type="button" className="edv-btn primary" onClick={downloadProspectus}>
                        <Download size={13} /> Download Sample Prospectus
                      </button>
                    </div>

                    <div className="edv-chip-row">
                      {noticeCats.map(c => (
                        <button key={c} type="button" className={`edv-chip ${noticeCat === c ? 'on' : ''}`} onClick={() => setNoticeCat(c)}>
                          {c === 'all' ? 'All Notices' : c}
                        </button>
                      ))}
                    </div>

                    <div className="edv-notice-list">
                      {filteredNotices.map(n => (
                        <div key={n.title} className="edv-notice">
                          <div>
                            <span className="edv-notice-tag">{n.cat}</span>
                            <h3>{n.title}</h3>
                            <p>{n.body}</p>
                          </div>
                          <span className="edv-notice-date">{n.date}</span>
                        </div>
                      ))}
                    </div>
                  </>
                )}

                {currentPage.mode === 'calendar' && (
                  <>
                    <div className="edv-section-head">
                      <div>
                        <span className="edv-eyebrow"><Calendar size={12} /> ACADEMIC CALENDAR</span>
                        <h2 className="edv-h2">Upcoming Events &amp; Key Dates</h2>
                      </div>
                    </div>
                    <div className="edv-chip-row">
                      {terms.map(t => (
                        <button key={t} type="button" className={`edv-chip ${termFilter === t ? 'on' : ''}`} onClick={() => setTermFilter(t)}>
                          {t === 'all' ? 'All Terms' : t}
                        </button>
                      ))}
                    </div>
                    <div className="edv-two-col">
                      {filteredCalendar.map(c => (
                        <div key={c.event} className="edv-panel">
                          <span className="edv-eyebrow">{c.term} • {c.type}</span>
                          <h3>{c.event}</h3>
                          <span className="edv-meta-sm"><Clock size={12} style={{ verticalAlign: 'middle', marginRight: 5 }} />{c.date} (Sample Date)</span>
                        </div>
                      ))}
                    </div>
                  </>
                )}

                {currentPage.mode === 'life' && (
                  <>
                    <div className="edv-section-head">
                      <div>
                        <span className="edv-eyebrow"><Sparkles size={12} /> STUDENT LIFE &amp; ACTIVITIES</span>
                        <h2 className="edv-h2">Clubs, Culture &amp; Community</h2>
                      </div>
                    </div>
                    <div className="edv-three-col">
                      {lifeItems.map(it => (
                        <div key={it.title} className="edv-panel">
                          <h3>{it.title}</h3>
                          <p className="edv-sub" style={{ margin: 0 }}>{it.desc}</p>
                        </div>
                      ))}
                    </div>
                    <div className="edv-disclaimer">No verified board/exam rankings, accreditations, or placement records are represented in this portfolio demo.</div>
                  </>
                )}

                {currentPage.mode === 'about' && (
                  <div className="edv-two-col">
                    <div className="edv-panel">
                      <span className="edv-eyebrow">ABOUT {brand.toUpperCase()}</span>
                      <h2 className="edv-h2" style={{ marginTop: 0 }}>{name}</h2>
                      <p className="edv-sub">{aboutCopy}</p>
                      <div style={{ paddingTop: 10, borderTop: '1px solid var(--ed-line)' }}>
                        <strong style={{ display: 'block', fontSize: 13.5 }}>{principal.name}</strong>
                        <span style={{ fontSize: 11.5, color: 'var(--ed-muted)' }}>{principal.title}</span>
                        <p style={{ margin: '6px 0 0', fontSize: 13, fontStyle: 'italic' }}>“{principal.quote}”</p>
                      </div>
                      <div className="edv-disclaimer">Fictional showcase institution created inside WebStudio. No real recognition or affiliation is claimed.</div>
                    </div>
                    <div className="edv-panel" style={{ padding: 0, overflow: 'hidden' }}>
                      <img src={getCafePhotoUrl(gallery[0]?.image || heroPhoto, 800, 82)} alt={brand} style={{ width: '100%', height: '100%', minHeight: 260, objectFit: 'cover', display: 'block' }} onError={e => handleCafeImageError(e, brand)} />
                    </div>
                  </div>
                )}

                {currentPage.mode === 'faq' && (
                  <>
                    <div className="edv-section-head">
                      <div>
                        <span className="edv-eyebrow">FAQ</span>
                        <h2 className="edv-h2">Frequently Asked Questions</h2>
                      </div>
                    </div>
                    <div className="edv-faq-list">
                      {faqs.map((item, idx) => {
                        const isOpen = openFaq === idx
                        return (
                          <div key={item.q} className="edv-faq-item">
                            <button type="button" className="edv-faq-q" aria-expanded={isOpen} onClick={() => setOpenFaq(isOpen ? -1 : idx)}>
                              <span>{item.q}</span>
                              <ChevronDown size={16} style={{ transform: isOpen ? 'rotate(180deg)' : undefined, transition: 'transform 0.18s', flex: 'none' }} />
                            </button>
                            {isOpen && <div className="edv-faq-a">{item.a}</div>}
                          </div>
                        )
                      })}
                    </div>
                  </>
                )}

                {currentPage.mode === 'admissions' && (
                  <div className="edv-two-col">
                    <div className="edv-panel">
                      <span className="edv-eyebrow">ADMISSIONS ENQUIRY (DEMO)</span>
                      <h2 className="edv-h2" style={{ marginTop: 0 }}>Online Application Preview</h2>
                      <p className="edv-sub">Submit a test enquiry to preview client-side validation and receive a sample confirmation ID.</p>

                      {confirmation ? (
                        <div className="edv-confirm">
                          <strong><CheckCircle2 size={15} /> Demo Enquiry Recorded — {confirmation.refId}</strong>
                          <p style={{ margin: '6px 0' }}>
                            Thanks, <b>{confirmation.studentName}</b> (Guardian: <b>{confirmation.guardianName}</b>). We simulated an enquiry for <b>{confirmation.programme}</b> ({confirmation.session}).
                          </p>
                          <p style={{ margin: '6px 0 12px', fontSize: 11.5, opacity: 0.85 }}>
                            Frontend demo confirmation only — no real student data is stored, no admission is granted, and no payment was processed.
                          </p>
                          <button type="button" className="edv-btn" onClick={() => setConfirmation(null)}>Submit Another Demo Enquiry</button>
                        </div>
                      ) : (
                        <form className="edv-form" onSubmit={handleSubmit} noValidate>
                          <div className="edv-form-row">
                            <div className="edv-field">
                              <label htmlFor="ed-student">Student Name</label>
                              <input id="ed-student" value={form.studentName} onChange={e => setForm(f => ({ ...f, studentName: e.target.value }))} placeholder="Student full name" />
                              {errors.studentName && <span className="edv-err">{errors.studentName}</span>}
                            </div>
                            <div className="edv-field">
                              <label htmlFor="ed-guardian">Parent / Guardian Name</label>
                              <input id="ed-guardian" value={form.guardianName} onChange={e => setForm(f => ({ ...f, guardianName: e.target.value }))} placeholder="Guardian name" />
                              {errors.guardianName && <span className="edv-err">{errors.guardianName}</span>}
                            </div>
                          </div>

                          <div className="edv-form-row">
                            <div className="edv-field">
                              <label htmlFor="ed-phone">Contact Number</label>
                              <input id="ed-phone" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} placeholder="+91 90000 00000" />
                              {errors.phone && <span className="edv-err">{errors.phone}</span>}
                            </div>
                            <div className="edv-field">
                              <label htmlFor="ed-email">Email Address</label>
                              <input id="ed-email" type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="parent@example.com" />
                              {errors.email && <span className="edv-err">{errors.email}</span>}
                            </div>
                          </div>

                          <div className="edv-form-row">
                            <div className="edv-field">
                              <label htmlFor="ed-prog">Programme / Class</label>
                              <select id="ed-prog" value={form.programme} onChange={e => setForm(f => ({ ...f, programme: e.target.value }))}>
                                {programmes.map(p => <option key={p.id} value={p.title}>{p.title} ({p.level})</option>)}
                              </select>
                            </div>
                            <div className="edv-field">
                              <label htmlFor="ed-session">Preferred Academic Session</label>
                              <select id="ed-session" value={form.session} onChange={e => setForm(f => ({ ...f, session: e.target.value }))}>
                                <option>2027–28 (Demo)</option>
                                <option>2028–29 (Demo)</option>
                                <option>Immediate Enquiry (Demo)</option>
                              </select>
                            </div>
                          </div>

                          <div className="edv-field">
                            <label htmlFor="ed-msg">Enquiry Message</label>
                            <textarea id="ed-msg" rows="3" value={form.message} onChange={e => setForm(f => ({ ...f, message: e.target.value }))} placeholder="Share questions about curriculum, labs, or visits…" />
                            {errors.message && <span className="edv-err">{errors.message}</span>}
                          </div>

                          <button type="submit" className="edv-btn primary">Submit Demo Enquiry <ArrowRight size={13} /></button>
                        </form>
                      )}
                    </div>

                    <div className="edv-panel">
                      <span className="edv-eyebrow">SAMPLE ADMISSION STEPS</span>
                      <h3>How Admissions UI Works</h3>
                      <ul style={{ margin: '4px 0', paddingLeft: 18, fontSize: 13, lineHeight: 1.8 }}>
                        <li>Download the sample brochure via the Prospectus button.</li>
                        <li>Browse programmes, eligibility notes, and faculty profiles.</li>
                        <li>Submit this form to test validation &amp; get a code (<code>#ED-XXXX</code>).</li>
                        <li>Zero student records are persisted on any server.</li>
                      </ul>
                      <button type="button" className="edv-btn" onClick={downloadProspectus}>
                        <Download size={13} /> Download Sample Prospectus
                      </button>
                      <div className="edv-disclaimer"><Info size={12} style={{ verticalAlign: 'middle', marginRight: 5 }} />Demo only — no real admission, seat reservation, or fee payment occurs.</div>
                    </div>
                  </div>
                )}
              </main>

              {/* Inner Footer */}
              <footer className="edv-site-footer">
                <span>© 2026 {brand} — Fictional Education Concept (WebStudio Demo)</span>
                <span>No real accreditation, affiliation or ranking claimed</span>
              </footer>
            </div>
          </div>
        </div>

        {/* Bottom Thumbnails */}
        <div className="edv-thumbs" role="tablist" aria-label="Institution website pages">
          {pages.map((p, idx) => (
            <button
              key={p.mode}
              type="button"
              role="tab"
              aria-selected={pageIdx === idx}
              className={`edv-thumb ${pageIdx === idx ? 'on' : ''}`}
              onClick={() => goPage(idx)}
            >
              <b>{String(idx + 1).padStart(2, '0')}</b> {p.label}
            </button>
          ))}
        </div>

        {/* Programme Detail Modal */}
        {activeProg && (
          <div className="edv-modal-bg" onClick={() => setActiveProg(null)}>
            <div className="edv-modal" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true" aria-label={activeProg.title}>
              <div className="edv-modal-top">
                <div>
                  <span className="edv-eyebrow">{activeProg.dept} • {activeProg.level}</span>
                  <h2 className="edv-h2">{activeProg.title}</h2>
                </div>
                <button type="button" className="edv-btn" onClick={() => setActiveProg(null)} aria-label="Close programme details">
                  <X size={14} /> Close
                </button>
              </div>
              <div className="edv-modal-grid">
                <img className="edv-modal-img" src={getCafePhotoUrl(activeProg.image, 900, 82)} alt={activeProg.title} onError={e => handleCafeImageError(e, activeProg.title)} />
                <div style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
                  <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.6 }}>{activeProg.desc}</p>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, fontSize: 12 }}>
                    <div className="edv-panel" style={{ padding: 10 }}>
                      <span className="edv-eyebrow">Duration</span>
                      <strong>{activeProg.duration}</strong>
                    </div>
                    <div className="edv-panel" style={{ padding: 10 }}>
                      <span className="edv-eyebrow">Sample Ref Fee</span>
                      <strong>{activeProg.feeNote > 0 ? formatINR(activeProg.feeNote) : 'Shared Resource'}</strong>
                    </div>
                  </div>
                  <span style={{ fontSize: 12, color: 'var(--ed-muted)' }}><strong>Eligibility (Demo):</strong> {activeProg.eligibility}</span>
                  <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12.5, lineHeight: 1.7 }}>
                    {activeProg.highlights.map(h => <li key={h}>{h}</li>)}
                  </ul>
                  <button type="button" className="edv-btn primary" onClick={() => enquireProgramme(activeProg.title)}>
                    Enquire About This Programme <ArrowRight size={13} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Faculty Profile Modal */}
        {activeFaculty && (
          <div className="edv-modal-bg" onClick={() => setActiveFaculty(null)}>
            <div className="edv-modal" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true" aria-label={activeFaculty.name}>
              <div className="edv-modal-top">
                <div>
                  <span className="edv-eyebrow">{activeFaculty.dept} • SAMPLE PROFILE</span>
                  <h2 className="edv-h2">{activeFaculty.name}</h2>
                </div>
                <button type="button" className="edv-btn" onClick={() => setActiveFaculty(null)} aria-label="Close faculty profile">
                  <X size={14} /> Close
                </button>
              </div>
              <div className="edv-modal-grid">
                <img className="edv-modal-img" src={getCafePhotoUrl(activeFaculty.image, 760, 82)} alt={activeFaculty.name} onError={e => handleCafeImageError(e, activeFaculty.name)} />
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <strong style={{ fontSize: 15 }}>{activeFaculty.role}</strong>
                  <span style={{ fontSize: 12.5, color: 'var(--ed-accent)', fontWeight: 700 }}>{activeFaculty.spec}</span>
                  <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.65 }}>{activeFaculty.bio}</p>
                  <div className="edv-disclaimer">Office Hours: {activeFaculty.officeHours} — Fictional profile created for demo display.</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Campus Gallery Lightbox */}
        {lbIndex >= 0 && filteredGallery[lbIndex] && (
          <div className="edv-modal-bg" onClick={() => setLbIndex(-1)}>
            <div className="edv-modal" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Campus photo viewer">
              <div className="edv-modal-top">
                <div>
                  <span className="edv-eyebrow">{filteredGallery[lbIndex].tag} • {lbIndex + 1} / {filteredGallery.length}</span>
                  <h2 className="edv-h2">{filteredGallery[lbIndex].title}</h2>
                </div>
                <button type="button" className="edv-btn" onClick={() => setLbIndex(-1)}><X size={14} /> Close</button>
              </div>
              <img className="edv-lb-img" src={getCafePhotoUrl(filteredGallery[lbIndex].image, 1200, 84)} alt={filteredGallery[lbIndex].title} onError={e => handleCafeImageError(e, filteredGallery[lbIndex].title)} />
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
                <button type="button" className="edv-btn" onClick={() => setLbIndex(i => (i - 1 + filteredGallery.length) % filteredGallery.length)}>
                  <ChevronLeft size={14} /> Previous
                </button>
                <button type="button" className="edv-btn primary" onClick={() => setLbIndex(i => (i + 1) % filteredGallery.length)}>
                  Next <ChevronRight size={14} />
                </button>
              </div>
            </div>
          </div>
        )}

        {toast && <div className="edv-toast">{toast}</div>}
      </div>
    </div>
  )
}

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowRight, BookOpen, Check, CheckCircle2, ChevronDown, ChevronLeft,
  ChevronRight, Clock, Download, FileText, GitCompare, Info, Maximize2,
  Menu, Minimize2, Quote, RotateCcw, Search, Sparkles, X, ZoomIn, ZoomOut,
} from 'lucide-react'
import { getCafePhotoUrl, handleCafeImageError } from '../data/cafeMedia.js'
import { formatINR } from '../utils/currency.js'
import '../styles/CoachingThemes.css'

const ZOOM_STEPS = [75, 90, 100, 110, 120]

export default function CoachingViewer({ concept, initialPage = 0, onClose }) {
  const {
    name, brand, logo, theme, stripText, stripBadge, eyebrow, headline, tagline,
    ctaPrimary, ctaSecondary, heroNote, heroPhoto, aboutCopy, courses,
    batches, faculty, resources, mockQuestions, sampleNotes, faqs, pages,
  } = concept

  const [pageIdx, setPageIdx] = useState(initialPage)
  const [zoomIdx, setZoomIdx] = useState(2) // 100%
  const [isFs, setIsFs] = useState(false)
  const [mobMenu, setMobMenu] = useState(false)

  // Search, Filters, Compare & Modals
  const [searchTerm, setSearchTerm] = useState('')
  const [formatFilter, setFormatFilter] = useState('all')
  const [sortBy, setSortBy] = useState('featured')
  const [compareIds, setCompareIds] = useState([courses[0]?.id, courses[1]?.id].filter(Boolean))
  const [activeCourse, setActiveCourse] = useState(null)
  const [activeFaculty, setActiveFaculty] = useState(null)

  // Batch schedule filter
  const [batchMode, setBatchMode] = useState('all')

  // Interactive Sample Mock Test
  const [quizAnswers, setQuizAnswers] = useState({})
  const [quizSubmitted, setQuizSubmitted] = useState(false)

  // FAQ
  const [openFaq, setOpenFaq] = useState(0)

  // Demo Class / Admission Enquiry Form
  const [form, setForm] = useState({
    studentName: '', phone: '', email: '', targetExam: courses[0]?.target || '',
    preferredCourse: courses[0]?.title || '', learningFormat: 'Hybrid',
    preferredBatch: batches[0]?.name || '', message: '',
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
    flashToast._t = window.setTimeout(() => setToast(''), 2600)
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

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        if (activeCourse) setActiveCourse(null)
        else if (activeFaculty) setActiveFaculty(null)
        else onClose()
        return
      }
      if (!activeCourse && !activeFaculty && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) {
        if (e.key === 'ArrowLeft') prevPage()
        if (e.key === 'ArrowRight') nextPage()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [activeCourse, activeFaculty, nextPage, onClose, prevPage])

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

  const onTouchStart = (e) => { touchStartX.current = e.touches[0].clientX }
  const onTouchEnd = (e) => {
    if (touchStartX.current === null || activeCourse || activeFaculty) return
    const dx = e.changedTouches[0].clientX - touchStartX.current
    if (Math.abs(dx) > 60) {
      if (dx < 0) nextPage()
      else prevPage()
    }
    touchStartX.current = null
  }

  // Course filter & sort
  const filteredCourses = useMemo(() => {
    const q = searchTerm.trim().toLowerCase()
    const list = courses.filter(c => {
      const fOk = formatFilter === 'all' || c.format === formatFilter
      const qOk = !q || c.title.toLowerCase().includes(q) || c.subjects.toLowerCase().includes(q) || c.target.toLowerCase().includes(q)
      return fOk && qOk
    })
    if (sortBy === 'low') return [...list].sort((a, b) => a.fee - b.fee)
    if (sortBy === 'high') return [...list].sort((a, b) => b.fee - a.fee)
    return list
  }, [courses, searchTerm, formatFilter, sortBy])

  const comparedCourses = useMemo(
    () => courses.filter(c => compareIds.includes(c.id)),
    [courses, compareIds]
  )

  const toggleCompare = (course) => {
    setCompareIds(prev => {
      if (prev.includes(course.id)) {
        flashToast(`Removed "${course.title}" from compare`)
        return prev.filter(id => id !== course.id)
      }
      if (prev.length >= 3) {
        flashToast('Compare up to 3 courses at once')
        return prev
      }
      flashToast(`Added "${course.title}" to compare`)
      return [...prev, course.id]
    })
  }

  const filteredBatches = useMemo(
    () => (batchMode === 'all' ? batches : batches.filter(b => b.mode === batchMode)),
    [batches, batchMode]
  )

  const quizScore = useMemo(() => {
    return mockQuestions.reduce((acc, q, idx) => acc + (quizAnswers[idx] === q.answer ? 1 : 0), 0)
  }, [mockQuestions, quizAnswers])

  const downloadResource = (res) => {
    const text = [
      `${brand} — ${res.title}`,
      `Type: ${res.type} (${res.size})`,
      '========================================',
      res.desc,
      '',
      'NOTE: Sample study outline generated client-side inside WebStudio.',
      'No verified exam results, affiliations, or guarantees are claimed.',
    ].join('\n')
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `sample-${res.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.txt`
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
    flashToast(`Downloaded sample sheet: ${res.title}`)
  }

  const bookForCourse = (c) => {
    setForm(f => ({ ...f, preferredCourse: c.title, targetExam: c.target, learningFormat: c.format }))
    setActiveCourse(null)
    goMode('enquire')
    flashToast(`Selected "${c.title}" for demo booking`)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const nextErr = {}
    if (!form.studentName.trim()) nextErr.studentName = 'Enter student name.'
    if (!/^[0-9+\-\s]{7,16}$/.test(form.phone.trim())) nextErr.phone = 'Enter a valid phone number.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) nextErr.email = 'Enter a valid email address.'
    if (form.message.trim().length < 10) nextErr.message = 'Add a brief enquiry note (10+ chars).'
    setErrors(nextErr)
    if (Object.keys(nextErr).length > 0) return

    const refId = `CI-${Math.floor(1000 + Math.random() * 9000)}`
    setConfirmation({ refId, ...form })
    flashToast(`Demo booking ${refId} recorded`)
  }

  const renderCourseCard = (c) => {
    const inCmp = compareIds.includes(c.id)
    return (
      <article key={c.id} className="civ-card">
        <div className="civ-card-media" onClick={() => setActiveCourse(c)}>
          <img src={getCafePhotoUrl(c.image, 620, 80)} alt={c.title} loading="lazy" onError={e => handleCafeImageError(e, c.title)} />
          <span className="civ-card-badge">{c.badge} • {c.format}</span>
        </div>
        <div className="civ-card-body">
          <span className="civ-card-type">{c.subjects}</span>
          <h3>{c.title}</h3>
          <p className="civ-card-desc">{c.desc}</p>
          <div className="civ-card-foot">
            <div className="civ-price">
              <strong>{formatINR(c.fee)}</strong>
              <small>{c.duration} • demo</small>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <button type="button" className={`civ-btn ${inCmp ? 'primary' : ''}`} onClick={() => toggleCompare(c)} title="Toggle compare">
                {inCmp ? <Check size={12} /> : <GitCompare size={12} />}
              </button>
              <button type="button" className="civ-btn primary" onClick={() => setActiveCourse(c)}>
                Details <ArrowRight size={12} />
              </button>
            </div>
          </div>
        </div>
      </article>
    )
  }

  return (
    <div className="civ-overlay" role="dialog" aria-modal="true" aria-label={`${name} website presentation`}>
      <div ref={shellRef} className={`civ-shell civ-theme-${theme}`}>
        {/* Viewer Toolbar */}
        <div className="civ-bar">
          <div className="civ-bar-left">
            <strong>{brand}</strong>
            <span>{currentPage.label} — {currentPage.note}</span>
            <em className="civ-demo-tag">FICTIONAL DEMO</em>
          </div>

          <div className="civ-bar-mid">
            <button type="button" className="civ-icon-btn" onClick={prevPage} disabled={pageIdx === 0} aria-label="Previous page">
              <ChevronLeft size={14} />
            </button>
            <span className="civ-counter">{pageIdx + 1} / {pages.length}</span>
            <button type="button" className="civ-icon-btn" onClick={nextPage} disabled={pageIdx === pages.length - 1} aria-label="Next page">
              <ChevronRight size={14} />
            </button>
          </div>

          <div className="civ-bar-right">
            <button type="button" className="civ-icon-btn" onClick={() => setZoomIdx(i => Math.max(0, i - 1))} aria-label="Zoom out"><ZoomOut size={13} /></button>
            <button type="button" className="civ-icon-btn" onClick={() => setZoomIdx(2)} aria-label="Reset zoom">{zoom}%</button>
            <button type="button" className="civ-icon-btn" onClick={() => setZoomIdx(i => Math.min(ZOOM_STEPS.length - 1, i + 1))} aria-label="Zoom in"><ZoomIn size={13} /></button>
            <button type="button" className="civ-icon-btn" onClick={toggleFullscreen} aria-label="Toggle fullscreen">
              {isFs ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
            </button>
            <button type="button" className="civ-icon-btn civ-close" onClick={onClose} aria-label="Close viewer">
              <X size={14} /> Close
            </button>
          </div>
        </div>

        {/* Stage */}
        <div className="civ-stage" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
          {pageIdx > 0 && (
            <button type="button" className="civ-side-nav civ-side-prev" onClick={prevPage} aria-label="Previous slide">
              <ChevronLeft size={20} />
            </button>
          )}
          {pageIdx < pages.length - 1 && (
            <button type="button" className="civ-side-nav civ-side-next" onClick={nextPage} aria-label="Next slide">
              <ChevronRight size={20} />
            </button>
          )}

          <div ref={scrollRef} className="civ-scroll">
            <div className="civ-canvas" style={{ transform: zoom === 100 ? undefined : `scale(${zoom / 100})` }}>
              {/* Strip */}
              <div className="civ-site-strip">
                <span><BookOpen size={12} style={{ verticalAlign: 'middle', marginRight: 5 }} />{stripText}</span>
                <span>{stripBadge}</span>
              </div>

              {/* Sticky Navigation */}
              <nav className="civ-site-nav" aria-label={`${brand} navigation`}>
                <button type="button" className="civ-site-brand" onClick={() => goMode('home')}>
                  <i className="civ-site-badge">{logo}</i>{brand}
                </button>

                <div className={`civ-site-links ${mobMenu ? 'open' : ''}`}>
                  {pages.slice(0, 7).map((p, idx) => (
                    <button key={p.mode} type="button" className={pageIdx === idx ? 'on' : ''} onClick={() => goPage(idx)}>
                      {p.label.split(' ')[0]}
                    </button>
                  ))}
                  <button type="button" className={currentPage.mode === 'enquire' ? 'on' : ''} onClick={() => goMode('enquire')}>
                    Demo
                  </button>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <button type="button" className="civ-pill-btn" onClick={() => goMode('mocktest')}>Try Mock</button>
                  <button type="button" className="civ-mob-toggle" onClick={() => setMobMenu(v => !v)} aria-label="Toggle site menu">
                    {mobMenu ? <X size={16} /> : <Menu size={16} />}
                  </button>
                </div>
              </nav>

              {/* Main Body */}
              <main className="civ-body">
                {currentPage.mode === 'home' && (
                  <>
                    {concept.heroStyle === 'full' ? (
                      <section className="civ-hero-full">
                        <img src={getCafePhotoUrl(heroPhoto, 1180, 82)} alt={brand} onError={e => handleCafeImageError(e, brand)} />
                        <div className="civ-hero-scrim" />
                        <div className="civ-hero-full-copy">
                          <span className="civ-eyebrow" style={{ color: '#fff' }}>{eyebrow}</span>
                          <h1>{headline.join(' ')}</h1>
                          <p>{tagline}</p>
                          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                            <button type="button" className="civ-btn primary" onClick={() => goMode('enquire')}>{ctaPrimary}</button>
                            <button type="button" className="civ-btn light" onClick={() => goMode('mocktest')}>{ctaSecondary}</button>
                          </div>
                        </div>
                      </section>
                    ) : (
                      <section className="civ-hero-split">
                        <div>
                          <span className="civ-eyebrow">{eyebrow}</span>
                          <h1>{headline.join(' ')}</h1>
                          <p>{tagline}</p>
                          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                            <button type="button" className="civ-btn primary" onClick={() => goMode('enquire')}>{ctaPrimary}</button>
                            <button type="button" className="civ-btn" onClick={() => goMode('courses')}>{ctaSecondary}</button>
                          </div>
                        </div>
                        <div className="civ-hero-split-img">
                          <img src={getCafePhotoUrl(heroPhoto, 900, 82)} alt={brand} onError={e => handleCafeImageError(e, brand)} />
                          <span>{heroNote}</span>
                        </div>
                      </section>
                    )}

                    <section>
                      <div className="civ-section-head" style={{ marginBottom: 14 }}>
                        <div>
                          <span className="civ-eyebrow">FEATURED COURSES</span>
                          <h2 className="civ-h2">Sample Programmes &amp; Fees (₹)</h2>
                        </div>
                        <button type="button" className="civ-btn" onClick={() => goMode('courses')}>
                          All {courses.length} Courses <ArrowRight size={13} />
                        </button>
                      </div>
                      <div className="civ-grid">{courses.slice(0, 3).map(renderCourseCard)}</div>
                    </section>
                  </>
                )}

                {currentPage.mode === 'courses' && (
                  <>
                    <div className="civ-section-head">
                      <div>
                        <span className="civ-eyebrow">COURSE CATALOGUE</span>
                        <h2 className="civ-h2">Search &amp; Filter Programmes</h2>
                        <p className="civ-sub">Use the compare icon to shortlist up to 3 courses side by side. All ₹ fees are sample demo values.</p>
                      </div>
                      <button type="button" className="civ-btn primary" onClick={() => goMode('compare')}>
                        <GitCompare size={13} /> Compare ({compareIds.length}/3)
                      </button>
                    </div>

                    <div className="civ-filter-bar">
                      <div className="civ-input-wrap">
                        <Search size={14} />
                        <input
                          type="text"
                          value={searchTerm}
                          onChange={e => setSearchTerm(e.target.value)}
                          placeholder="Search course, subject or target exam…"
                          aria-label="Search coaching courses"
                        />
                        {searchTerm && (
                          <button type="button" onClick={() => setSearchTerm('')} style={{ border: 0, background: 'transparent', color: 'inherit', cursor: 'pointer' }} aria-label="Clear search">
                            <X size={13} />
                          </button>
                        )}
                      </div>

                      <select className="civ-select" value={formatFilter} onChange={e => setFormatFilter(e.target.value)} aria-label="Filter format">
                        <option value="all">All Formats</option>
                        <option value="Offline">Offline</option>
                        <option value="Online">Online</option>
                        <option value="Hybrid">Hybrid</option>
                      </select>

                      <select className="civ-select" value={sortBy} onChange={e => setSortBy(e.target.value)} aria-label="Sort courses">
                        <option value="featured">Sort: Featured</option>
                        <option value="low">Fee: Low to High</option>
                        <option value="high">Fee: High to Low</option>
                      </select>
                    </div>

                    {filteredCourses.length > 0 ? (
                      <div className="civ-grid">{filteredCourses.map(renderCourseCard)}</div>
                    ) : (
                      <div className="civ-panel" style={{ alignItems: 'center', textAlign: 'center' }}>
                        <h3>No matching courses</h3>
                        <button type="button" className="civ-btn" onClick={() => { setSearchTerm(''); setFormatFilter('all') }}>
                          <RotateCcw size={13} /> Reset Filters
                        </button>
                      </div>
                    )}
                  </>
                )}

                {currentPage.mode === 'compare' && (
                  <>
                    <div className="civ-section-head">
                      <div>
                        <span className="civ-eyebrow"><GitCompare size={12} /> COURSE COMPARISON</span>
                        <h2 className="civ-h2">Compare Selected Tracks ({comparedCourses.length}/3)</h2>
                      </div>
                      <button type="button" className="civ-btn" onClick={() => goMode('courses')}>Add / Remove Courses</button>
                    </div>

                    {comparedCourses.length > 0 ? (
                      <div className="civ-table-wrap">
                        <table className="civ-table">
                          <thead>
                            <tr>
                              <th>Feature</th>
                              {comparedCourses.map(c => (
                                <th key={c.id}>{c.title}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            <tr><td><strong>Target</strong></td>{comparedCourses.map(c => <td key={c.id}>{c.target}</td>)}</tr>
                            <tr><td><strong>Subjects</strong></td>{comparedCourses.map(c => <td key={c.id}>{c.subjects}</td>)}</tr>
                            <tr><td><strong>Duration</strong></td>{comparedCourses.map(c => <td key={c.id}>{c.duration}</td>)}</tr>
                            <tr><td><strong>Format</strong></td>{comparedCourses.map(c => <td key={c.id}>{c.format}</td>)}</tr>
                            <tr><td><strong>Batch</strong></td>{comparedCourses.map(c => <td key={c.id}>{c.batch}</td>)}</tr>
                            <tr><td><strong>Mentor (Demo)</strong></td>{comparedCourses.map(c => <td key={c.id}>{c.facultyName}</td>)}</tr>
                            <tr><td><strong>Sample Fee</strong></td>{comparedCourses.map(c => <td key={c.id}><strong>{formatINR(c.fee)}</strong></td>)}</tr>
                            <tr>
                              <td><strong>Action</strong></td>
                              {comparedCourses.map(c => (
                                <td key={c.id}>
                                  <button type="button" className="civ-btn primary" onClick={() => bookForCourse(c)}>Book Demo</button>
                                </td>
                              ))}
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <div className="civ-panel">
                        <p className="civ-sub" style={{ margin: 0 }}>Select up to 3 courses from the Courses tab to compare them side by side.</p>
                      </div>
                    )}
                  </>
                )}

                {currentPage.mode === 'batches' && (
                  <>
                    <div className="civ-section-head">
                      <div>
                        <span className="civ-eyebrow"><Clock size={12} /> BATCH SCHEDULE VIEWER</span>
                        <h2 className="civ-h2">Sample Timetables &amp; Formats</h2>
                      </div>
                    </div>
                    <div className="civ-chip-row">
                      {['all', 'Offline', 'Online', 'Hybrid'].map(m => (
                        <button key={m} type="button" className={`civ-chip ${batchMode === m ? 'on' : ''}`} onClick={() => setBatchMode(m)}>
                          {m === 'all' ? 'All Modes' : m}
                        </button>
                      ))}
                    </div>
                    <div className="civ-table-wrap">
                      <table className="civ-table">
                        <thead>
                          <tr>
                            <th>Batch</th>
                            <th>Course</th>
                            <th>Mode</th>
                            <th>Days</th>
                            <th>Time (Demo)</th>
                            <th>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredBatches.map(b => (
                            <tr key={b.name}>
                              <td><strong>{b.name}</strong></td>
                              <td>{b.course}</td>
                              <td>{b.mode}</td>
                              <td>{b.days}</td>
                              <td>{b.time}</td>
                              <td>{b.seats}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <div className="civ-disclaimer">Timings and modes shown above are illustrative sample schedules only.</div>
                  </>
                )}

                {currentPage.mode === 'mocktest' && (
                  <>
                    <div className="civ-section-head">
                      <div>
                        <span className="civ-eyebrow"><Sparkles size={12} /> INTERACTIVE MOCK TEST DEMO</span>
                        <h2 className="civ-h2">Try {mockQuestions.length} Sample Practice Questions</h2>
                        <p className="civ-sub">Runs strictly in browser state. Pick your answers and check explanations instantaneously.</p>
                      </div>
                      {quizSubmitted && (
                        <div className="civ-pill-btn" style={{ cursor: 'default' }}>
                          Score: {quizScore} / {mockQuestions.length}
                        </div>
                      )}
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                      {mockQuestions.map((item, qIdx) => {
                        const picked = quizAnswers[qIdx]
                        return (
                          <div key={item.q} className="civ-quiz-q">
                            <strong style={{ fontSize: 14.5 }}>Q{qIdx + 1}. {item.q}</strong>
                            <div className="civ-quiz-opts">
                              {item.options.map((opt, oIdx) => {
                                let cls = 'civ-quiz-opt'
                                if (quizSubmitted) {
                                  if (oIdx === item.answer) cls += ' right'
                                  else if (picked === oIdx) cls += ' wrong'
                                } else if (picked === oIdx) {
                                  cls += ' picked'
                                }
                                return (
                                  <button
                                    key={opt}
                                    type="button"
                                    className={cls}
                                    disabled={quizSubmitted}
                                    onClick={() => setQuizAnswers(prev => ({ ...prev, [qIdx]: oIdx }))}
                                  >
                                    {String.fromCharCode(65 + oIdx)}. {opt}
                                  </button>
                                )
                              })}
                            </div>
                            {quizSubmitted && (
                              <div className="civ-disclaimer">
                                <strong>{picked === item.answer ? 'Correct! ' : 'Explanation: '}</strong>{item.exp}
                              </div>
                            )}
                          </div>
                        )
                      })}
                    </div>

                    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                      {!quizSubmitted ? (
                        <button type="button" className="civ-btn primary" onClick={() => setQuizSubmitted(true)}>
                          Submit &amp; Check Score <ArrowRight size={13} />
                        </button>
                      ) : (
                        <button type="button" className="civ-btn" onClick={() => { setQuizAnswers({}); setQuizSubmitted(false) }}>
                          <RotateCcw size={13} /> Retake Sample Quiz
                        </button>
                      )}
                    </div>
                  </>
                )}

                {currentPage.mode === 'resources' && (
                  <>
                    <div className="civ-section-head">
                      <div>
                        <span className="civ-eyebrow"><FileText size={12} /> STUDY RESOURCES PREVIEW</span>
                        <h2 className="civ-h2">Sample Notes &amp; Revision Sheets</h2>
                      </div>
                    </div>
                    <div className="civ-three-col">
                      {resources.map(res => (
                        <div key={res.title} className="civ-panel">
                          <span className="civ-eyebrow">{res.type} • {res.size}</span>
                          <h3>{res.title}</h3>
                          <p className="civ-sub" style={{ margin: 0 }}>{res.desc}</p>
                          <button type="button" className="civ-btn primary" onClick={() => downloadResource(res)}>
                            <Download size={13} /> Download Sample
                          </button>
                        </div>
                      ))}
                    </div>
                  </>
                )}

                {currentPage.mode === 'faculty' && (
                  <>
                    <div className="civ-section-head">
                      <div>
                        <span className="civ-eyebrow">FACULTY &amp; MENTORS</span>
                        <h2 className="civ-h2">Illustrative Mentor Profiles</h2>
                      </div>
                    </div>
                    <div className="civ-two-col">
                      {faculty.map(f => (
                        <div key={f.name} className="civ-fac-card" role="button" tabIndex={0} onClick={() => setActiveFaculty(f)} onKeyDown={e => (e.key === 'Enter' || e.key === ' ') && setActiveFaculty(f)}>
                          <img src={getCafePhotoUrl(f.image, 300, 82)} alt={f.name} onError={e => handleCafeImageError(e, f.name)} />
                          <div>
                            <span className="civ-eyebrow">{f.subject}</span>
                            <h3>{f.name}</h3>
                            <strong style={{ fontSize: 12, color: 'var(--ci-muted)' }}>{f.role}</strong>
                            <p>{f.bio}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="civ-disclaimer">No verified faculty credentials, awards, or affiliations are claimed in this fictional demo.</div>
                  </>
                )}

                {currentPage.mode === 'about' && (
                  <>
                    <div className="civ-two-col">
                      <div className="civ-panel">
                        <span className="civ-eyebrow">ABOUT {brand.toUpperCase()}</span>
                        <h2 className="civ-h2" style={{ marginTop: 0 }}>{name}</h2>
                        <p className="civ-sub">{aboutCopy}</p>
                        <div className="civ-disclaimer">Fictional showcase institute. No verified ranks, exam results, admissions, or jobs are guaranteed.</div>
                      </div>
                      <div className="civ-panel" style={{ padding: 0, overflow: 'hidden' }}>
                        <img src={getCafePhotoUrl(courses[1]?.image || heroPhoto, 800, 82)} alt={brand} style={{ width: '100%', height: '100%', minHeight: 240, objectFit: 'cover', display: 'block' }} onError={e => handleCafeImageError(e, brand)} />
                      </div>
                    </div>

                    <div className="civ-three-col">
                      {sampleNotes.map(sn => (
                        <div key={sn.name} className="civ-panel">
                          <span className="civ-eyebrow"><Quote size={11} /> SAMPLE NOTE</span>
                          <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.6 }}>“{sn.note}”</p>
                          <strong style={{ fontSize: 12.5 }}>{sn.name}</strong>
                        </div>
                      ))}
                    </div>
                  </>
                )}

                {currentPage.mode === 'faq' && (
                  <>
                    <div className="civ-section-head">
                      <div>
                        <span className="civ-eyebrow">FAQ</span>
                        <h2 className="civ-h2">Frequently Asked Questions</h2>
                      </div>
                    </div>
                    <div className="civ-faq-list">
                      {faqs.map((item, idx) => {
                        const isOpen = openFaq === idx
                        return (
                          <div key={item.q} className="civ-faq-item">
                            <button type="button" className="civ-faq-q" aria-expanded={isOpen} onClick={() => setOpenFaq(isOpen ? -1 : idx)}>
                              <span>{item.q}</span>
                              <ChevronDown size={16} style={{ transform: isOpen ? 'rotate(180deg)' : undefined, transition: 'transform 0.18s', flex: 'none' }} />
                            </button>
                            {isOpen && <div className="civ-faq-a">{item.a}</div>}
                          </div>
                        )
                      })}
                    </div>
                  </>
                )}

                {currentPage.mode === 'enquire' && (
                  <div className="civ-two-col">
                    <div className="civ-panel">
                      <span className="civ-eyebrow">DEMO CLASS &amp; ENQUIRY</span>
                      <h2 className="civ-h2" style={{ marginTop: 0 }}>Book a Free Demo (UI Preview)</h2>
                      <p className="civ-sub">Test client-side validation and receive an instant frontend confirmation reference.</p>

                      {confirmation ? (
                        <div className="civ-confirm">
                          <strong><CheckCircle2 size={15} /> Demo Booking Recorded — {confirmation.refId}</strong>
                          <p style={{ margin: '6px 0' }}>
                            Thanks, <b>{confirmation.studentName}</b>. We simulated a <b>{confirmation.learningFormat}</b> demo request for <b>{confirmation.preferredCourse}</b> ({confirmation.preferredBatch}).
                          </p>
                          <p style={{ margin: '6px 0 12px', fontSize: 11.5, opacity: 0.85 }}>
                            Frontend demo confirmation only — no real booking, seat reservation, or payment occurred.
                          </p>
                          <button type="button" className="civ-btn" onClick={() => setConfirmation(null)}>Submit Another Demo Request</button>
                        </div>
                      ) : (
                        <form className="civ-form" onSubmit={handleSubmit} noValidate>
                          <div className="civ-form-row">
                            <div className="civ-field">
                              <label htmlFor="ci-name">Student Name</label>
                              <input id="ci-name" value={form.studentName} onChange={e => setForm(f => ({ ...f, studentName: e.target.value }))} placeholder="Student full name" />
                              {errors.studentName && <span className="civ-err">{errors.studentName}</span>}
                            </div>
                            <div className="civ-field">
                              <label htmlFor="ci-phone">Contact Number</label>
                              <input id="ci-phone" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} placeholder="+91 90000 00000" />
                              {errors.phone && <span className="civ-err">{errors.phone}</span>}
                            </div>
                          </div>

                          <div className="civ-form-row">
                            <div className="civ-field">
                              <label htmlFor="ci-email">Email Address</label>
                              <input id="ci-email" type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="student@example.com" />
                              {errors.email && <span className="civ-err">{errors.email}</span>}
                            </div>
                            <div className="civ-field">
                              <label htmlFor="ci-target">Target Exam / Class</label>
                              <input id="ci-target" value={form.targetExam} onChange={e => setForm(f => ({ ...f, targetExam: e.target.value }))} placeholder="e.g. Class 12 / Target Goal" />
                            </div>
                          </div>

                          <div className="civ-form-row">
                            <div className="civ-field">
                              <label htmlFor="ci-course">Preferred Course</label>
                              <select id="ci-course" value={form.preferredCourse} onChange={e => setForm(f => ({ ...f, preferredCourse: e.target.value }))}>
                                {courses.map(c => <option key={c.id} value={c.title}>{c.title} ({formatINR(c.fee)})</option>)}
                              </select>
                            </div>
                            <div className="civ-field">
                              <label htmlFor="ci-format">Learning Format</label>
                              <select id="ci-format" value={form.learningFormat} onChange={e => setForm(f => ({ ...f, learningFormat: e.target.value }))}>
                                <option>Offline</option>
                                <option>Online</option>
                                <option>Hybrid</option>
                              </select>
                            </div>
                          </div>

                          <div className="civ-field">
                            <label htmlFor="ci-batch">Preferred Batch</label>
                            <select id="ci-batch" value={form.preferredBatch} onChange={e => setForm(f => ({ ...f, preferredBatch: e.target.value }))}>
                              {batches.map(b => <option key={b.name} value={b.name}>{b.name} ({b.days}, {b.time})</option>)}
                            </select>
                          </div>

                          <div className="civ-field">
                            <label htmlFor="ci-msg">Enquiry Message</label>
                            <textarea id="ci-msg" rows="3" value={form.message} onChange={e => setForm(f => ({ ...f, message: e.target.value }))} placeholder="Tell us about your learning goal or preferred timing…" />
                            {errors.message && <span className="civ-err">{errors.message}</span>}
                          </div>

                          <button type="submit" className="civ-btn primary">Confirm Demo Request <ArrowRight size={13} /></button>
                        </form>
                      )}
                    </div>

                    <div className="civ-panel">
                      <span className="civ-eyebrow">BEFORE SUBMITTING</span>
                      <h3>Demo Flow Highlights</h3>
                      <ul style={{ margin: '4px 0', paddingLeft: 18, fontSize: 13, lineHeight: 1.8 }}>
                        <li>Validates name, phone, email, and message client-side.</li>
                        <li>Pre-fills course details from Courses or Compare tabs.</li>
                        <li>Issues a local code (<code>#CI-XXXX</code>) with zero backend calls.</li>
                        <li>Sample ₹ fees only — no payments or guarantees.</li>
                      </ul>
                      <div className="civ-disclaimer"><Info size={12} style={{ verticalAlign: 'middle', marginRight: 5 }} />WebStudio frontend demo — no real data collection occurs.</div>
                    </div>
                  </div>
                )}
              </main>

              {/* Footer */}
              <footer className="civ-site-footer">
                <span>© 2026 {brand} — Fictional Coaching Institute Demo</span>
                <span>Sample INR (₹) fees • No guaranteed ranks or jobs</span>
              </footer>
            </div>
          </div>
        </div>

        {/* Bottom Thumbnails */}
        <div className="civ-thumbs" role="tablist" aria-label="Academy website pages">
          {pages.map((p, idx) => (
            <button
              key={p.mode}
              type="button"
              role="tab"
              aria-selected={pageIdx === idx}
              className={`civ-thumb ${pageIdx === idx ? 'on' : ''}`}
              onClick={() => goPage(idx)}
            >
              <b>{String(idx + 1).padStart(2, '0')}</b> {p.label}
            </button>
          ))}
        </div>

        {/* Course Detail Modal */}
        {activeCourse && (
          <div className="civ-modal-bg" onClick={() => setActiveCourse(null)}>
            <div className="civ-modal" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true" aria-label={activeCourse.title}>
              <div className="civ-modal-top">
                <div>
                  <span className="civ-eyebrow">{activeCourse.badge} • {activeCourse.format}</span>
                  <h2 className="civ-h2">{activeCourse.title}</h2>
                </div>
                <button type="button" className="civ-btn" onClick={() => setActiveCourse(null)}><X size={14} /> Close</button>
              </div>
              <div className="civ-modal-grid">
                <img className="civ-modal-img" src={getCafePhotoUrl(activeCourse.image, 900, 82)} alt={activeCourse.title} onError={e => handleCafeImageError(e, activeCourse.title)} />
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.6 }}>{activeCourse.desc}</p>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, fontSize: 12 }}>
                    <div className="civ-panel" style={{ padding: 10 }}>
                      <span className="civ-eyebrow">Sample Fee</span>
                      <strong style={{ fontSize: 18 }}>{formatINR(activeCourse.fee)}</strong>
                    </div>
                    <div className="civ-panel" style={{ padding: 10 }}>
                      <span className="civ-eyebrow">Duration</span>
                      <strong>{activeCourse.duration}</strong>
                    </div>
                  </div>
                  <div style={{ fontSize: 12.2, lineHeight: 1.65 }}>
                    <div><strong>Target:</strong> {activeCourse.target}</div>
                    <div><strong>Subjects:</strong> {activeCourse.subjects}</div>
                    <div><strong>Batch:</strong> {activeCourse.batch}</div>
                    <div><strong>Faculty:</strong> {activeCourse.facultyName}</div>
                  </div>
                  <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12.5, lineHeight: 1.7 }}>
                    {activeCourse.features.map(f => <li key={f}>{f}</li>)}
                  </ul>
                  <button type="button" className="civ-btn primary" onClick={() => bookForCourse(activeCourse)}>
                    Book Demo Class for This Course <ArrowRight size={13} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Faculty Modal */}
        {activeFaculty && (
          <div className="civ-modal-bg" onClick={() => setActiveFaculty(null)}>
            <div className="civ-modal" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true" aria-label={activeFaculty.name}>
              <div className="civ-modal-top">
                <div>
                  <span className="civ-eyebrow">{activeFaculty.subject} • SAMPLE PROFILE</span>
                  <h2 className="civ-h2">{activeFaculty.name}</h2>
                </div>
                <button type="button" className="civ-btn" onClick={() => setActiveFaculty(null)}><X size={14} /> Close</button>
              </div>
              <div className="civ-modal-grid">
                <img className="civ-modal-img" src={getCafePhotoUrl(activeFaculty.image, 760, 82)} alt={activeFaculty.name} onError={e => handleCafeImageError(e, activeFaculty.name)} />
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <strong style={{ fontSize: 15 }}>{activeFaculty.role}</strong>
                  <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.65 }}>{activeFaculty.bio}</p>
                  <div className="civ-disclaimer">Doubt / Office Hours: {activeFaculty.hours} — Fictional demo profile only.</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {toast && <div className="civ-toast">{toast}</div>}
      </div>
    </div>
  )
}

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowRight, Check, CheckCircle2, ChevronLeft, ChevronRight, Info,
  Maximize2, Menu, Minimize2, X, ZoomIn, ZoomOut,
} from 'lucide-react'
import { getCafePhotoUrl, handleCafeImageError } from '../data/cafeMedia.js'
import { formatINR } from '../utils/currency.js'
import '../styles/GymThemes.css'

const ZOOM_STEPS = [75, 90, 100, 110, 120]

export default function GymViewer({ concept, initialPage = 0, onClose }) {
  const {
    name, brand, mark, theme, eyebrow, headline, tagline, ctaPrimary, ctaSecondary,
    photos, aboutCopy, programs, trainers, plans, facilities, timetable, pages,
  } = concept

  const [pageIdx, setPageIdx] = useState(initialPage)
  const [zoomIdx, setZoomIdx] = useState(2)
  const [isFs, setIsFs] = useState(false)
  const [mobMenu, setMobMenu] = useState(false)
  const [selectedPlanId, setSelectedPlanId] = useState(plans[1]?.id || plans[0]?.id || '')
  const [dayFilter, setDayFilter] = useState('all')
  const [lbIdx, setLbIdx] = useState(-1)

  const [form, setForm] = useState({
    fullName: '', phone: '', email: '', plan: plans[1]?.name || plans[0]?.name || '', goal: programs[0]?.name || '', notes: '',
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
    flashToast._t = window.setTimeout(() => setToast(''), 2500)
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
        if (lbIdx >= 0) setLbIdx(-1)
        else onClose()
        return
      }
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return
      if (lbIdx >= 0) {
        if (e.key === 'ArrowLeft') setLbIdx(i => (i - 1 + photos.length) % photos.length)
        if (e.key === 'ArrowRight') setLbIdx(i => (i + 1) % photos.length)
        return
      }
      if (e.key === 'ArrowLeft') prevPage()
      if (e.key === 'ArrowRight') nextPage()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [lbIdx, nextPage, onClose, photos.length, prevPage])

  useEffect(() => {
    const onFs = () => setIsFs(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', onFs)
    return () => document.removeEventListener('fullscreenchange', onFs)
  }, [])

  const toggleFs = async () => {
    try {
      if (!document.fullscreenElement && shellRef.current?.requestFullscreen) await shellRef.current.requestFullscreen()
      else if (document.fullscreenElement && document.exitFullscreen) await document.exitFullscreen()
    } catch { flashToast('Fullscreen not available here') }
  }

  const onTouchStart = (e) => { touchStartX.current = e.touches[0].clientX }
  const onTouchEnd = (e) => {
    if (touchStartX.current === null || lbIdx >= 0) return
    const dx = e.changedTouches[0].clientX - touchStartX.current
    if (Math.abs(dx) > 60) { dx < 0 ? nextPage() : prevPage() }
    touchStartX.current = null
  }

  const coaches = useMemo(() => ['all', ...Array.from(new Set(timetable.map(t => t.coach)))], [timetable])
  const filteredTimetable = useMemo(
    () => (dayFilter === 'all' ? timetable : timetable.filter(t => t.coach === dayFilter)),
    [timetable, dayFilter]
  )

  const pickPlan = (plan) => {
    setSelectedPlanId(plan.id)
    setForm(f => ({ ...f, plan: plan.name }))
    flashToast(`Selected ${plan.name} (${formatINR(plan.price)})`)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const nextErr = {}
    if (!form.fullName.trim()) nextErr.fullName = 'Enter your name.'
    if (!/^[0-9+\-\s]{7,16}$/.test(form.phone.trim())) nextErr.phone = 'Enter a valid phone.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) nextErr.email = 'Enter a valid email.'
    setErrors(nextErr)
    if (Object.keys(nextErr).length > 0) return
    const refId = `GF-${Math.floor(1000 + Math.random() * 9000)}`
    setConfirmation({ refId, ...form })
    flashToast(`Demo enquiry ${refId} created`)
  }

  return (
    <div className="gyv-overlay" role="dialog" aria-modal="true" aria-label={`${name} (${brand})`}>
      <div ref={shellRef} className={`gyv-shell gyv-theme-${theme}`}>
        <div className="gyv-bar">
          <div className="gyv-bar-left">
            <strong>{brand}</strong>
            <span>{currentPage.label}</span>
            <em className="gyv-demo-tag">DEMO CLUB</em>
          </div>
          <div className="gyv-bar-mid">
            <button type="button" className="gyv-icon-btn" onClick={prevPage} disabled={pageIdx === 0} aria-label="Previous"><ChevronLeft size={14} /></button>
            <span className="gyv-counter">{pageIdx + 1} / {pages.length}</span>
            <button type="button" className="gyv-icon-btn" onClick={nextPage} disabled={pageIdx === pages.length - 1} aria-label="Next"><ChevronRight size={14} /></button>
          </div>
          <div className="gyv-bar-right">
            <button type="button" className="gyv-icon-btn" onClick={() => setZoomIdx(i => Math.max(0, i - 1))} aria-label="Zoom out"><ZoomOut size={13} /></button>
            <button type="button" className="gyv-icon-btn" onClick={() => setZoomIdx(2)}>{zoom}%</button>
            <button type="button" className="gyv-icon-btn" onClick={() => setZoomIdx(i => Math.min(ZOOM_STEPS.length - 1, i + 1))} aria-label="Zoom in"><ZoomIn size={13} /></button>
            <button type="button" className="gyv-icon-btn" onClick={toggleFs} aria-label="Toggle fullscreen">{isFs ? <Minimize2 size={13} /> : <Maximize2 size={13} />}</button>
            <button type="button" className="gyv-icon-btn gyv-close" onClick={onClose}><X size={14} /> Close</button>
          </div>
        </div>

        <div className="gyv-stage" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
          {pageIdx > 0 && <button type="button" className="gyv-side-nav gyv-side-prev" onClick={prevPage} aria-label="Previous slide"><ChevronLeft size={20} /></button>}
          {pageIdx < pages.length - 1 && <button type="button" className="gyv-side-nav gyv-side-next" onClick={nextPage} aria-label="Next slide"><ChevronRight size={20} /></button>}

          <div ref={scrollRef} className="gyv-scroll">
            <div className="gyv-canvas" style={{ transform: zoom === 100 ? undefined : `scale(${zoom / 100})` }}>
              <nav className="gyv-site-nav">
                <button type="button" className="gyv-site-brand" onClick={() => goMode('home')}>
                  <i className="gyv-site-mark">{mark}</i>{brand}
                </button>
                <div className={`gyv-site-links ${mobMenu ? 'open' : ''}`}>
                  {pages.slice(0, 7).map((p, idx) => (
                    <button key={p.mode} type="button" className={pageIdx === idx ? 'on' : ''} onClick={() => goPage(idx)}>{p.label}</button>
                  ))}
                  <button type="button" className={currentPage.mode === 'enquire' ? 'on' : ''} onClick={() => goMode('enquire')}>Join</button>
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <button type="button" className="gyv-pill-btn" onClick={() => goMode('enquire')}>{ctaPrimary}</button>
                  <button type="button" className="gyv-mob-toggle" onClick={() => setMobMenu(v => !v)} aria-label="Menu">{mobMenu ? <X size={16} /> : <Menu size={16} />}</button>
                </div>
              </nav>

              <main className="gyv-body">
                {currentPage.mode === 'home' && (
                  <>
                    <section className="gyv-hero-full">
                      <img src={getCafePhotoUrl(photos[0], 1180, 82)} alt={brand} onError={e => handleCafeImageError(e, brand)} />
                      <div className="gyv-hero-scrim" />
                      <div className="gyv-hero-full-copy">
                        <span className="gyv-eyebrow" style={{ color: '#fff' }}>{eyebrow}</span>
                        <h1>{headline.join(' ')}</h1>
                        <p>{tagline}</p>
                        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                          <button type="button" className="gyv-btn primary" onClick={() => goMode('enquire')}>{ctaPrimary}</button>
                          <button type="button" className="gyv-btn light" onClick={() => goMode('schedule')}>{ctaSecondary}</button>
                        </div>
                      </div>
                    </section>
                    <div className="gyv-three-col">
                      {programs.map(p => (
                        <div key={p.name} className="gyv-panel">
                          <span className="gyv-eyebrow">{p.level}</span>
                          <h3>{p.name}</h3>
                          <p className="gyv-sub" style={{ margin: 0 }}>{p.desc}</p>
                        </div>
                      ))}
                    </div>
                  </>
                )}

                {currentPage.mode === 'about' && (
                  <div className="gyv-two-col">
                    <div className="gyv-panel">
                      <span className="gyv-eyebrow">ABOUT {brand.toUpperCase()}</span>
                      <h2 className="gyv-h2">{name}</h2>
                      <p className="gyv-sub">{aboutCopy}</p>
                      <div className="gyv-disclaimer">Fictional gym concept inside WebStudio — no real memberships or guarantees implied.</div>
                    </div>
                    <img src={getCafePhotoUrl(photos[1], 800, 82)} alt={brand} style={{ width: '100%', height: 280, objectFit: 'cover', borderRadius: 12, border: '1px solid var(--gy-line)' }} onError={e => handleCafeImageError(e, brand)} />
                  </div>
                )}

                {currentPage.mode === 'programs' && (
                  <>
                    <div className="gyv-section-head"><div><span className="gyv-eyebrow">TRAINING PROGRAMS</span><h2 className="gyv-h2">Built Around Consistency</h2></div></div>
                    <div className="gyv-three-col">
                      {programs.map((p, idx) => (
                        <div key={p.name} className="gyv-panel" style={{ padding: 0, overflow: 'hidden' }}>
                          <img src={getCafePhotoUrl(photos[idx % photos.length], 600, 80)} alt={p.name} style={{ width: '100%', height: 170, objectFit: 'cover' }} onError={e => handleCafeImageError(e, p.name)} />
                          <div style={{ padding: 16, display: 'grid', gap: 6 }}>
                            <span className="gyv-eyebrow">{p.level}</span>
                            <h3>{p.name}</h3>
                            <p className="gyv-sub" style={{ margin: 0 }}>{p.desc}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                )}

                {currentPage.mode === 'trainers' && (
                  <>
                    <div className="gyv-section-head"><div><span className="gyv-eyebrow">TRAINERS &amp; COACHES</span><h2 className="gyv-h2">Coaching Team (Demo)</h2></div></div>
                    <div className="gyv-two-col">
                      {trainers.map((t, idx) => (
                        <div key={t.name} className="gyv-panel">
                          <img src={getCafePhotoUrl(photos[(idx + 2) % photos.length], 640, 80)} alt={t.name} style={{ width: '100%', height: 190, objectFit: 'cover', borderRadius: 8 }} onError={e => handleCafeImageError(e, t.name)} />
                          <span className="gyv-eyebrow">{t.role}</span>
                          <h3>{t.name}</h3>
                          <p className="gyv-sub" style={{ margin: 0 }}>Focus: {t.spec}</p>
                        </div>
                      ))}
                    </div>
                  </>
                )}

                {currentPage.mode === 'plans' && (
                  <>
                    <div className="gyv-section-head"><div><span className="gyv-eyebrow">MEMBERSHIPS (INR)</span><h2 className="gyv-h2">Select a Demo Plan</h2></div></div>
                    <div className="gyv-three-col">
                      {plans.map(p => {
                        const isSel = selectedPlanId === p.id
                        return (
                          <div key={p.id} className="gyv-panel" style={isSel || p.featured ? { borderColor: 'var(--gy-accent)', boxShadow: '0 0 0 1px var(--gy-accent)' } : undefined}>
                            <span className="gyv-eyebrow">{p.featured ? 'POPULAR DEMO' : 'STANDARD'}</span>
                            <h3>{p.name}</h3>
                            <div className="gyv-price-big">{formatINR(p.price)}</div>
                            <span style={{ fontSize: 11, color: 'var(--gy-muted)' }}>{p.cadence} • sample price</span>
                            <p className="gyv-sub" style={{ margin: 0 }}>{p.desc}</p>
                            <ul style={{ margin: '4px 0', paddingLeft: 16, fontSize: 12.5, lineHeight: 1.75 }}>
                              {p.items.map(it => <li key={it}>{it}</li>)}
                            </ul>
                            <button type="button" className={`gyv-btn ${isSel ? 'primary' : ''}`} onClick={() => pickPlan(p)}>
                              {isSel ? <><Check size={13} /> Selected</> : 'Choose Plan'}
                            </button>
                            {isSel && <button type="button" className="gyv-btn primary" onClick={() => goMode('enquire')}>Proceed to Enquiry <ArrowRight size={13} /></button>}
                          </div>
                        )
                      })}
                    </div>
                  </>
                )}

                {currentPage.mode === 'facilities' && (
                  <>
                    <div className="gyv-section-head"><div><span className="gyv-eyebrow">FACILITIES &amp; EQUIPMENT</span><h2 className="gyv-h2">Inside {brand}</h2></div></div>
                    <div className="gyv-two-col">
                      {facilities.map((f, idx) => (
                        <div key={f} className="gyv-panel">
                          <span className="gyv-eyebrow">ZONE 0{idx + 1}</span>
                          <h3>{f}</h3>
                          <p className="gyv-sub" style={{ margin: 0 }}>Maintained daily with spacious floor layout and dedicated warm-up mats.</p>
                        </div>
                      ))}
                    </div>
                  </>
                )}

                {currentPage.mode === 'schedule' && (
                  <>
                    <div className="gyv-section-head"><div><span className="gyv-eyebrow">CLASS TIMETABLE</span><h2 className="gyv-h2">Weekly Schedule (Demo)</h2></div></div>
                    <div className="gyv-chip-row">
                      {coaches.map(c => (
                        <button key={c} type="button" className={`gyv-chip ${dayFilter === c ? 'on' : ''}`} onClick={() => setDayFilter(c)}>
                          {c === 'all' ? 'All Coaches' : c}
                        </button>
                      ))}
                    </div>
                    <div className="gyv-table-wrap">
                      <table className="gyv-table">
                        <thead><tr><th>Days</th><th>Time</th><th>Class</th><th>Coach</th></tr></thead>
                        <tbody>
                          {filteredTimetable.map(t => (
                            <tr key={`${t.day}-${t.cls}`}><td>{t.day}</td><td><strong>{t.time}</strong></td><td>{t.cls}</td><td>{t.coach}</td></tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </>
                )}

                {currentPage.mode === 'gallery' && (
                  <>
                    <div className="gyv-section-head"><div><span className="gyv-eyebrow">FITNESS GALLERY</span><h2 className="gyv-h2">Click Any Frame to Expand</h2></div></div>
                    <div className="gyv-gal-grid">
                      {photos.map((id, idx) => (
                        <div key={id} className="gyv-gal-tile" onClick={() => setLbIdx(idx)}>
                          <img src={getCafePhotoUrl(id, 620, 80)} alt={`${brand} gallery ${idx + 1}`} loading="lazy" onError={e => handleCafeImageError(e, brand)} />
                          <span>{brand} — View 0{idx + 1}</span>
                        </div>
                      ))}
                    </div>
                  </>
                )}

                {currentPage.mode === 'contact' && (
                  <div className="gyv-two-col">
                    <div className="gyv-panel">
                      <span className="gyv-eyebrow">CONTACT &amp; HOURS</span>
                      <h3>Visit {brand} (Demo)</h3>
                      <p className="gyv-sub" style={{ margin: 0 }}>Demo Address: Sample Avenue, Kolkata — Placeholder Location</p>
                      <p className="gyv-sub" style={{ margin: 0 }}>Hours: Mon – Sat 6:00 AM – 10:00 PM • Sun 7:00 AM – 2:00 PM</p>
                      <p className="gyv-sub" style={{ margin: 0 }}>Desk: hello@{concept.domain}</p>
                    </div>
                    <div className="gyv-panel">
                      <span className="gyv-eyebrow">READY TO START?</span>
                      <h3>Book a Guided Tour</h3>
                      <p className="gyv-sub" style={{ margin: 0 }}>Try the interactive membership enquiry form to test frontend validation.</p>
                      <button type="button" className="gyv-btn primary" onClick={() => goMode('enquire')}>Open Enquiry Form <ArrowRight size={13} /></button>
                    </div>
                  </div>
                )}

                {currentPage.mode === 'enquire' && (
                  <div className="gyv-two-col">
                    <div className="gyv-panel">
                      <span className="gyv-eyebrow">MEMBERSHIP ENQUIRY (DEMO)</span>
                      <h2 className="gyv-h2">Request a Trial Pass</h2>
                      {confirmation ? (
                        <div className="gyv-confirm">
                          <strong><CheckCircle2 size={15} /> Demo Enquiry Logged — {confirmation.refId}</strong>
                          <p style={{ margin: '6px 0' }}>Thanks, <b>{confirmation.fullName}</b>. Interest recorded for <b>{confirmation.plan}</b> ({confirmation.goal}).</p>
                          <p style={{ margin: '4px 0 10px', fontSize: 11.5, opacity: 0.85 }}>Frontend demo only — no real membership or payment processed.</p>
                          <button type="button" className="gyv-btn" onClick={() => setConfirmation(null)}>Submit Another</button>
                        </div>
                      ) : (
                        <form className="gyv-form" onSubmit={handleSubmit} noValidate>
                          <div className="gyv-form-row">
                            <div className="gyv-field"><label htmlFor="gy-name">Full Name</label><input id="gy-name" value={form.fullName} onChange={e => setForm(f => ({ ...f, fullName: e.target.value }))} />{errors.fullName && <span className="gyv-err">{errors.fullName}</span>}</div>
                            <div className="gyv-field"><label htmlFor="gy-phone">Phone</label><input id="gy-phone" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} />{errors.phone && <span className="gyv-err">{errors.phone}</span>}</div>
                          </div>
                          <div className="gyv-form-row">
                            <div className="gyv-field"><label htmlFor="gy-email">Email</label><input id="gy-email" type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />{errors.email && <span className="gyv-err">{errors.email}</span>}</div>
                            <div className="gyv-field"><label htmlFor="gy-plan">Membership Plan</label><select id="gy-plan" value={form.plan} onChange={e => setForm(f => ({ ...f, plan: e.target.value }))}>{plans.map(p => <option key={p.id} value={p.name}>{p.name} ({formatINR(p.price)})</option>)}</select></div>
                          </div>
                          <div className="gyv-field"><label htmlFor="gy-goal">Primary Program</label><select id="gy-goal" value={form.goal} onChange={e => setForm(f => ({ ...f, goal: e.target.value }))}>{programs.map(p => <option key={p.name} value={p.name}>{p.name}</option>)}</select></div>
                          <div className="gyv-field"><label htmlFor="gy-notes">Notes (optional)</label><textarea id="gy-notes" rows="3" value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} /></div>
                          <button type="submit" className="gyv-btn primary">Submit Demo Enquiry <ArrowRight size={13} /></button>
                        </form>
                      )}
                    </div>
                    <div className="gyv-panel">
                      <span className="gyv-eyebrow">DEMO INFO</span>
                      <h3>No Payments Processed</h3>
                      <div className="gyv-disclaimer"><Info size={12} style={{ verticalAlign: 'middle', marginRight: 5 }} />Validates inputs locally and outputs a sample confirmation ID (<code>#GF-XXXX</code>).</div>
                    </div>
                  </div>
                )}
              </main>

              <footer className="gyv-site-footer">
                <span>© 2026 {brand} — Fictional Fitness Concept</span>
                <span>Sample INR (₹) pricing • Frontend Demo</span>
              </footer>
            </div>
          </div>
        </div>

        <div className="gyv-thumbs" role="tablist">
          {pages.map((p, idx) => (
            <button key={p.mode} type="button" role="tab" aria-selected={pageIdx === idx} className={`gyv-thumb ${pageIdx === idx ? 'on' : ''}`} onClick={() => goPage(idx)}>
              <b>{String(idx + 1).padStart(2, '0')}</b> {p.label}
            </button>
          ))}
        </div>

        {lbIdx >= 0 && (
          <div className="gyv-lb-bg" onClick={() => setLbIdx(-1)}>
            <div className="gyv-lb-card" onClick={e => e.stopPropagation()}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong>{brand} — Photo {lbIdx + 1} / {photos.length}</strong>
                <button type="button" className="gyv-btn" onClick={() => setLbIdx(-1)}><X size={14} /> Close</button>
              </div>
              <img className="gyv-lb-img" src={getCafePhotoUrl(photos[lbIdx], 1200, 84)} alt={brand} onError={e => handleCafeImageError(e, brand)} />
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <button type="button" className="gyv-btn" onClick={() => setLbIdx(i => (i - 1 + photos.length) % photos.length)}><ChevronLeft size={14} /> Prev</button>
                <button type="button" className="gyv-btn primary" onClick={() => setLbIdx(i => (i + 1) % photos.length)}>Next <ChevronRight size={14} /></button>
              </div>
            </div>
          </div>
        )}

        {toast && <div className="gyv-toast">{toast}</div>}
      </div>
    </div>
  )
}

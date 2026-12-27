import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowRight, CheckCircle2, ChevronLeft, ChevronRight, Download,
  Info, Maximize2, Menu, Minimize2, Moon, Quote, Sun, X, ZoomIn, ZoomOut,
} from 'lucide-react'
import { getCafePhotoUrl, handleCafeImageError } from '../data/cafeMedia.js'
import '../styles/PersonalPortfolioThemes.css'

const ZOOM_STEPS = [75, 90, 100, 110, 120]

export default function PersonalPortfolioViewer({ concept, initialPage = 0, onClose }) {
  const {
    name, person, monogram, role, theme, defaultDark, eyebrow, headline, tagline,
    ctaPrimary, avatar, location, aboutCopy, skills, projects, timeline,
    services, testimonials, pages,
  } = concept

  const [pageIdx, setPageIdx] = useState(initialPage)
  const [zoomIdx, setZoomIdx] = useState(2) // 100%
  const [isFs, setIsFs] = useState(false)
  const [mobMenu, setMobMenu] = useState(false)
  const [altMode, setAltMode] = useState(false) // toggles light <-> dark preview

  // Filters & Case Study Modal
  const [projCat, setProjCat] = useState('all')
  const [activeProj, setActiveProj] = useState(null)

  // Contact Demo Form
  const [form, setForm] = useState({ name: '', email: '', subject: services[0] || '', message: '' })
  const [errors, setErrors] = useState({})
  const [confirmation, setConfirmation] = useState(null)
  const [toast, setToast] = useState('')

  const shellRef = useRef(null)
  const scrollRef = useRef(null)
  const touchStartX = useRef(null)

  const currentPage = pages[pageIdx] || pages[0]
  const zoom = ZOOM_STEPS[zoomIdx]
  const canvasAltClass = altMode ? (defaultDark ? 'alt-light' : 'alt-dark') : ''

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
        if (activeProj) setActiveProj(null)
        else onClose()
        return
      }
      if (!activeProj && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) {
        if (e.key === 'ArrowLeft') prevPage()
        if (e.key === 'ArrowRight') nextPage()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [activeProj, nextPage, onClose, prevPage])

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
    if (touchStartX.current === null || activeProj) return
    const dx = e.changedTouches[0].clientX - touchStartX.current
    if (Math.abs(dx) > 60) {
      if (dx < 0) nextPage()
      else prevPage()
    }
    touchStartX.current = null
  }

  const categories = useMemo(() => ['all', ...Array.from(new Set(projects.map(p => p.cat)))], [projects])
  const filteredProjects = useMemo(
    () => (projCat === 'all' ? projects : projects.filter(p => p.cat === projCat)),
    [projects, projCat]
  )

  const downloadResume = () => {
    const text = [
      `${person} — ${role}`,
      `Location: ${location}`,
      '========================================',
      'SAMPLE RESUME / CV (FICTIONAL DEMO ONLY)',
      'Notice: All personas, projects, employers, and credentials are illustrative.',
      '',
      'Summary:',
      aboutCopy,
      '',
      'Core Skills:',
      ...skills.map(s => `- ${s.name} (${s.pct}% demo indicator)`),
      '',
      'Selected Projects:',
      ...projects.map(p => `- ${p.title} (${p.year} | ${p.cat}): ${p.desc}`),
      '',
      'Timeline:',
      ...timeline.map(t => `- [${t.period}] ${t.title} — ${t.desc}`),
      '',
      'Generated client-side inside WebStudio.',
    ].join('\n')
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `sample-cv-${concept.id}.txt`
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
    flashToast(`Downloaded sample CV for ${person}`)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const nextErr = {}
    if (!form.name.trim()) nextErr.name = 'Enter your name.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) nextErr.email = 'Enter a valid email address.'
    if (form.message.trim().length < 10) nextErr.message = 'Write a short message (10+ characters).'
    setErrors(nextErr)
    if (Object.keys(nextErr).length > 0) return

    const refId = `PP-${Math.floor(1000 + Math.random() * 9000)}`
    setConfirmation({ refId, ...form })
    flashToast(`Demo message ${refId} sent`)
  }

  return (
    <div className="ppv-overlay" role="dialog" aria-modal="true" aria-label={`${name} (${person})`}>
      <div ref={shellRef} className={`ppv-shell ppv-theme-${theme}`}>
        {/* Viewer Toolbar */}
        <div className="ppv-bar">
          <div className="ppv-bar-left">
            <strong>{person}</strong>
            <span>{currentPage.label} — {currentPage.note}</span>
            <em className="ppv-demo-tag">FICTIONAL PERSONA</em>
          </div>

          <div className="ppv-bar-mid">
            <button type="button" className="ppv-icon-btn" onClick={prevPage} disabled={pageIdx === 0} aria-label="Previous page">
              <ChevronLeft size={14} />
            </button>
            <span className="ppv-counter">{pageIdx + 1} / {pages.length}</span>
            <button type="button" className="ppv-icon-btn" onClick={nextPage} disabled={pageIdx === pages.length - 1} aria-label="Next page">
              <ChevronRight size={14} />
            </button>
          </div>

          <div className="ppv-bar-right">
            <button type="button" className="ppv-icon-btn" onClick={() => setZoomIdx(i => Math.max(0, i - 1))} aria-label="Zoom out"><ZoomOut size={13} /></button>
            <button type="button" className="ppv-icon-btn" onClick={() => setZoomIdx(2)} aria-label="Reset zoom">{zoom}%</button>
            <button type="button" className="ppv-icon-btn" onClick={() => setZoomIdx(i => Math.min(ZOOM_STEPS.length - 1, i + 1))} aria-label="Zoom in"><ZoomIn size={13} /></button>
            <button type="button" className="ppv-icon-btn" onClick={toggleFullscreen} aria-label="Toggle fullscreen">
              {isFs ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
            </button>
            <button type="button" className="ppv-icon-btn ppv-close" onClick={onClose} aria-label="Close viewer">
              <X size={14} /> Close
            </button>
          </div>
        </div>

        {/* Stage */}
        <div className="ppv-stage" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
          {pageIdx > 0 && (
            <button type="button" className="ppv-side-nav ppv-side-prev" onClick={prevPage} aria-label="Previous slide">
              <ChevronLeft size={20} />
            </button>
          )}
          {pageIdx < pages.length - 1 && (
            <button type="button" className="ppv-side-nav ppv-side-next" onClick={nextPage} aria-label="Next slide">
              <ChevronRight size={20} />
            </button>
          )}

          <div ref={scrollRef} className="ppv-scroll">
            <div className={`ppv-canvas ${canvasAltClass}`} style={{ transform: zoom === 100 ? undefined : `scale(${zoom / 100})` }}>
              {/* Inner Site Nav */}
              <nav className="ppv-site-nav" aria-label={`${person} navigation`}>
                <button type="button" className="ppv-site-brand" onClick={() => goMode('home')}>
                  <i className="ppv-site-mono">{monogram}</i>{person}
                </button>

                <div className={`ppv-site-links ${mobMenu ? 'open' : ''}`}>
                  {pages.map((p, idx) => (
                    <button key={p.mode} type="button" className={pageIdx === idx ? 'on' : ''} onClick={() => goPage(idx)}>
                      {p.label}
                    </button>
                  ))}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                  <button
                    type="button"
                    className="ppv-mode-btn"
                    title="Toggle preview light/dark mode"
                    aria-label="Toggle preview light or dark mode"
                    onClick={() => setAltMode(v => !v)}
                  >
                    {(defaultDark ? altMode : !altMode) ? <Moon size={13} /> : <Sun size={13} />}
                  </button>
                  <button type="button" className="ppv-pill-btn" onClick={() => goMode('contact')}>Contact</button>
                  <button type="button" className="ppv-mob-toggle" onClick={() => setMobMenu(v => !v)} aria-label="Toggle site menu">
                    {mobMenu ? <X size={16} /> : <Menu size={16} />}
                  </button>
                </div>
              </nav>

              {/* Main Body */}
              <main className="ppv-body">
                {currentPage.mode === 'home' && (
                  <>
                    <section className="ppv-hero-split">
                      <div>
                        <span className="ppv-eyebrow">{eyebrow}</span>
                        <h1>{headline.join(' ')}</h1>
                        <p>{tagline}</p>
                        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                          <button type="button" className="ppv-btn primary" onClick={() => goMode('projects')}>{ctaPrimary} <ArrowRight size={13} /></button>
                          <button type="button" className="ppv-btn" onClick={downloadResume}><Download size={13} /> Sample CV</button>
                        </div>
                      </div>
                      <img className="ppv-avatar-lg" src={getCafePhotoUrl(avatar, 620, 84)} alt={person} onError={e => handleCafeImageError(e, person)} />
                    </section>

                    <section>
                      <div className="ppv-section-head" style={{ marginBottom: 14 }}>
                        <div>
                          <span className="ppv-eyebrow">FEATURED WORK</span>
                          <h2 className="ppv-h2">Selected Case Studies</h2>
                        </div>
                        <button type="button" className="ppv-btn" onClick={() => goMode('projects')}>
                          All {projects.length} Projects <ArrowRight size={13} />
                        </button>
                      </div>
                      <div className="ppv-grid">
                        {projects.slice(0, 2).map(p => (
                          <article key={p.title} className="ppv-proj-card" onClick={() => setActiveProj(p)}>
                            <img src={getCafePhotoUrl(p.image, 760, 82)} alt={p.title} loading="lazy" onError={e => handleCafeImageError(e, p.title)} />
                            <div className="ppv-proj-body">
                              <span className="ppv-eyebrow">{p.cat} • {p.year}</span>
                              <h3>{p.title}</h3>
                              <p>{p.desc}</p>
                              <div className="ppv-tag-mini">{p.tools.map(t => <span key={t}>{t}</span>)}</div>
                            </div>
                          </article>
                        ))}
                      </div>
                    </section>
                  </>
                )}

                {currentPage.mode === 'projects' && (
                  <>
                    <div className="ppv-section-head">
                      <div>
                        <span className="ppv-eyebrow">SELECTED CASE STUDIES</span>
                        <h2 className="ppv-h2">Work by {person}</h2>
                        <p className="ppv-sub">Filter by category and click any project to inspect its process, challenges, tools, and outcome.</p>
                      </div>
                    </div>

                    <div className="ppv-chip-row">
                      {categories.map(c => (
                        <button key={c} type="button" className={`ppv-chip ${projCat === c ? 'on' : ''}`} onClick={() => setProjCat(c)}>
                          {c === 'all' ? 'All Work' : c}
                        </button>
                      ))}
                    </div>

                    <div className="ppv-grid">
                      {filteredProjects.map(p => (
                        <article key={p.title} className="ppv-proj-card" onClick={() => setActiveProj(p)}>
                          <img src={getCafePhotoUrl(p.image, 760, 82)} alt={p.title} loading="lazy" onError={e => handleCafeImageError(e, p.title)} />
                          <div className="ppv-proj-body">
                            <span className="ppv-eyebrow">{p.cat} • {p.year}</span>
                            <h3>{p.title}</h3>
                            <p>{p.desc}</p>
                            <div className="ppv-tag-mini">{p.tools.map(t => <span key={t}>{t}</span>)}</div>
                          </div>
                        </article>
                      ))}
                    </div>
                  </>
                )}

                {currentPage.mode === 'skills' && (
                  <>
                    <div className="ppv-section-head">
                      <div>
                        <span className="ppv-eyebrow">CAPABILITIES</span>
                        <h2 className="ppv-h2">Skills &amp; Craft Focus</h2>
                      </div>
                    </div>
                    <div className="ppv-two-col">
                      {skills.map(s => (
                        <div key={s.name} className="ppv-panel">
                          <div className="ppv-skill-bar">
                            <div><span>{s.name}</span><span>{s.pct}%</span></div>
                            <i><b style={{ width: `${s.pct}%` }} /></i>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="ppv-disclaimer">Skill indicators above are illustrative demo visuals for a fictional persona.</div>
                  </>
                )}

                {currentPage.mode === 'experience' && (
                  <>
                    <div className="ppv-section-head">
                      <div>
                        <span className="ppv-eyebrow">TIMELINE</span>
                        <h2 className="ppv-h2">Experience &amp; Education</h2>
                      </div>
                    </div>
                    <div className="ppv-timeline">
                      {timeline.map(t => (
                        <div key={t.title} className="ppv-tl-item">
                          <span className="ppv-eyebrow">{t.period}</span>
                          <h3>{t.title}</h3>
                          <p>{t.desc}</p>
                        </div>
                      ))}
                    </div>
                  </>
                )}

                {currentPage.mode === 'services' && (
                  <>
                    <div className="ppv-section-head">
                      <div>
                        <span className="ppv-eyebrow">OFFERINGS</span>
                        <h2 className="ppv-h2">How We Can Work Together</h2>
                      </div>
                    </div>
                    <div className="ppv-three-col">
                      {services.map((s, idx) => (
                        <div key={s} className="ppv-panel">
                          <span className="ppv-eyebrow">0{idx + 1}</span>
                          <h3>{s}</h3>
                          <p className="ppv-sub" style={{ margin: 0 }}>Tailored scope, calm weekly check-ins, and transparent handover notes.</p>
                        </div>
                      ))}
                    </div>
                  </>
                )}

                {currentPage.mode === 'resume' && (
                  <div className="ppv-panel">
                    <div className="ppv-section-head">
                      <div>
                        <span className="ppv-eyebrow">CURRICULUM VITAE (DEMO)</span>
                        <h2 className="ppv-h2" style={{ marginTop: 4 }}>{person} — {role}</h2>
                        <span style={{ fontSize: 12, color: 'var(--pp-muted)' }}>{location}</span>
                      </div>
                      <button type="button" className="ppv-btn primary" onClick={downloadResume}>
                        <Download size={13} /> Download Sample CV (.txt)
                      </button>
                    </div>
                    <p className="ppv-sub">{aboutCopy}</p>
                    <div className="ppv-two-col">
                      <div>
                        <h3 style={{ fontSize: 15, marginBottom: 6 }}>Core Skills</h3>
                        <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12.5, lineHeight: 1.8 }}>
                          {skills.map(s => <li key={s.name}>{s.name}</li>)}
                        </ul>
                      </div>
                      <div>
                        <h3 style={{ fontSize: 15, marginBottom: 6 }}>Recent Milestones</h3>
                        <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12.5, lineHeight: 1.8 }}>
                          {timeline.map(t => <li key={t.title}>{t.period}: {t.title}</li>)}
                        </ul>
                      </div>
                    </div>
                    <div className="ppv-disclaimer">Fictional resume content created strictly for WebStudio demonstration.</div>
                  </div>
                )}

                {currentPage.mode === 'about' && (
                  <>
                    <div className="ppv-two-col">
                      <div className="ppv-panel">
                        <span className="ppv-eyebrow">ABOUT {person.toUpperCase()}</span>
                        <h2 className="ppv-h2" style={{ marginTop: 0 }}>{role}</h2>
                        <p className="ppv-sub">{aboutCopy}</p>
                        <span style={{ fontSize: 12, color: 'var(--pp-muted)' }}>{location}</span>
                      </div>
                      <div className="ppv-panel" style={{ padding: 0, overflow: 'hidden' }}>
                        <img src={getCafePhotoUrl(avatar, 760, 82)} alt={person} style={{ width: '100%', height: '100%', minHeight: 240, objectFit: 'cover', display: 'block' }} onError={e => handleCafeImageError(e, person)} />
                      </div>
                    </div>
                    <div className="ppv-two-col">
                      {testimonials.map(t => (
                        <div key={t.name} className="ppv-panel">
                          <span className="ppv-eyebrow"><Quote size={11} /> SAMPLE NOTE</span>
                          <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.6 }}>“{t.note}”</p>
                          <strong style={{ fontSize: 12.5 }}>{t.name}</strong>
                        </div>
                      ))}
                    </div>
                  </>
                )}

                {currentPage.mode === 'contact' && (
                  <div className="ppv-two-col">
                    <div className="ppv-panel">
                      <span className="ppv-eyebrow">SAY HELLO (DEMO)</span>
                      <h2 className="ppv-h2" style={{ marginTop: 0 }}>Send a Message</h2>
                      <p className="ppv-sub">Test client-side validation and receive an instant demo confirmation code.</p>

                      {confirmation ? (
                        <div className="ppv-confirm">
                          <strong><CheckCircle2 size={15} /> Demo Message Sent — {confirmation.refId}</strong>
                          <p style={{ margin: '6px 0' }}>
                            Thanks, <b>{confirmation.name}</b>. Your sample enquiry regarding <b>{confirmation.subject}</b> has been simulated.
                          </p>
                          <p style={{ margin: '6px 0 12px', fontSize: 11.5, opacity: 0.85 }}>
                            Frontend demo confirmation only — no real email or backend message was transmitted.
                          </p>
                          <button type="button" className="ppv-btn" onClick={() => setConfirmation(null)}>Send Another Demo Message</button>
                        </div>
                      ) : (
                        <form className="ppv-form" onSubmit={handleSubmit} noValidate>
                          <div className="ppv-form-row">
                            <div className="ppv-field">
                              <label htmlFor="pp-name">Your Name</label>
                              <input id="pp-name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Your full name" />
                              {errors.name && <span className="ppv-err">{errors.name}</span>}
                            </div>
                            <div className="ppv-field">
                              <label htmlFor="pp-email">Email Address</label>
                              <input id="pp-email" type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="you@example.com" />
                              {errors.email && <span className="ppv-err">{errors.email}</span>}
                            </div>
                          </div>
                          <div className="ppv-field">
                            <label htmlFor="pp-subj">Topic / Service</label>
                            <select id="pp-subj" value={form.subject} onChange={e => setForm(f => ({ ...f, subject: e.target.value }))}>
                              {services.map(s => <option key={s} value={s}>{s}</option>)}
                              <option value="General Hello">General Hello</option>
                            </select>
                          </div>
                          <div className="ppv-field">
                            <label htmlFor="pp-msg">Message</label>
                            <textarea id="pp-msg" rows="4" value={form.message} onChange={e => setForm(f => ({ ...f, message: e.target.value }))} placeholder="Share brief details about your project or role…" />
                            {errors.message && <span className="ppv-err">{errors.message}</span>}
                          </div>
                          <button type="submit" className="ppv-btn primary">Send Demo Message <ArrowRight size={13} /></button>
                        </form>
                      )}
                    </div>
                    <div className="ppv-panel">
                      <span className="ppv-eyebrow">DETAILS</span>
                      <h3>Demo Notes</h3>
                      <ul style={{ margin: '4px 0', paddingLeft: 18, fontSize: 13, lineHeight: 1.8 }}>
                        <li>Try the sun/moon icon in the navbar to switch light &amp; dark mode live.</li>
                        <li>Download the generated sample CV (<code>.txt</code>) on the Resume page.</li>
                        <li>Generates a local code (<code>#PP-XXXX</code>) with zero network calls.</li>
                      </ul>
                      <div className="ppv-disclaimer"><Info size={12} style={{ verticalAlign: 'middle', marginRight: 5 }} />Fictional persona showcase — no real employment or live links claimed.</div>
                    </div>
                  </div>
                )}
              </main>

              <footer className="ppv-site-footer">
                <span>© 2026 {person} — Fictional Personal Portfolio Demo</span>
                <span>WebStudio Showcase • Frontend Simulation Only</span>
              </footer>
            </div>
          </div>
        </div>

        {/* Bottom Thumbnails */}
        <div className="ppv-thumbs" role="tablist" aria-label="Portfolio website pages">
          {pages.map((p, idx) => (
            <button
              key={p.mode}
              type="button"
              role="tab"
              aria-selected={pageIdx === idx}
              className={`ppv-thumb ${pageIdx === idx ? 'on' : ''}`}
              onClick={() => goPage(idx)}
            >
              <b>{String(idx + 1).padStart(2, '0')}</b> {p.label}
            </button>
          ))}
        </div>

        {/* Project Case Study Modal */}
        {activeProj && (
          <div className="ppv-modal-bg" onClick={() => setActiveProj(null)}>
            <div className="ppv-modal" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true" aria-label={activeProj.title}>
              <div className="ppv-modal-top">
                <div>
                  <span className="ppv-eyebrow">{activeProj.cat} • {activeProj.year} • SAMPLE CASE STUDY</span>
                  <h2 className="ppv-h2">{activeProj.title}</h2>
                </div>
                <button type="button" className="ppv-btn" onClick={() => setActiveProj(null)}><X size={14} /> Close</button>
              </div>
              <img className="ppv-modal-img" src={getCafePhotoUrl(activeProj.image, 1100, 84)} alt={activeProj.title} onError={e => handleCafeImageError(e, activeProj.title)} />
              <div className="ppv-tag-mini">{activeProj.tools.map(t => <span key={t}>{t}</span>)}</div>
              <div className="ppv-two-col">
                <div className="ppv-panel">
                  <span className="ppv-eyebrow">Overview</span>
                  <p style={{ margin: 0, fontSize: 13, lineHeight: 1.6 }}>{activeProj.desc}</p>
                </div>
                <div className="ppv-panel">
                  <span className="ppv-eyebrow">Process</span>
                  <p style={{ margin: 0, fontSize: 13, lineHeight: 1.6 }}>{activeProj.process}</p>
                </div>
                <div className="ppv-panel">
                  <span className="ppv-eyebrow">Challenge</span>
                  <p style={{ margin: 0, fontSize: 13, lineHeight: 1.6 }}>{activeProj.challenge}</p>
                </div>
                <div className="ppv-panel">
                  <span className="ppv-eyebrow">Outcome</span>
                  <p style={{ margin: 0, fontSize: 13, lineHeight: 1.6 }}>{activeProj.outcome}</p>
                </div>
              </div>
              <div className="ppv-disclaimer">Note: Fictional sample case study — no external dead demo or repository URLs are linked.</div>
            </div>
          </div>
        )}

        {toast && <div className="ppv-toast">{toast}</div>}
      </div>
    </div>
  )
}

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Check, ChevronDown, ChevronLeft, ChevronRight, Mail, MapPin, Maximize2, Menu,
  Minimize2, MoveHorizontal, Phone, RotateCcw, Search, Send, Sparkles, X,
  ZoomIn, ZoomOut,
} from 'lucide-react'
import { getCafePhotoUrl, handleCafeImageError } from '../data/cafeMedia.js'
import '../styles/ConstructionThemes.css'

const VIEW_ANGLES = [
  { label: 'Exterior / Elevation', pos: 'center center', scale: 1 },
  { label: 'Structural Detail', pos: '35% 32%', scale: 1.48 },
  { label: 'Finish & Cladding Crop', pos: '75% 74%', scale: 1.56 },
]

export default function ConstructionViewer({ design, initialPageIndex = 0, onClose }) {
  const [pageIdx, setPageIdx] = useState(
    Math.min(Math.max(0, initialPageIndex), Math.max(0, design.pages.length - 1))
  )
  const [zoom, setZoom] = useState(1)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  // Filters & FAQ
  const [query, setQuery] = useState('')
  const [catFilter, setCatFilter] = useState('All')
  const [openFaq, setOpenFaq] = useState(0)

  // Before & After slider
  const [sliderPos, setSliderPos] = useState(50)
  const baDragging = useRef(false)
  const baStageRef = useRef(null)

  // Project Detail modal
  const [detailProj, setDetailProj] = useState(null)
  const [angleIdx, setAngleIdx] = useState(0)

  // Request a Quote form demo
  const [quoteForm, setQuoteForm] = useState({
    name: '',
    projectType: design.services[0]?.name || 'Residential Build',
    location: '',
    size: '2,400 sq. ft.',
    budget: '₹35,00,000 – ₹75,00,000',
    notes: '',
  })
  const [quoteConfirm, setQuoteConfirm] = useState(null)

  const [toast, setToast] = useState('')
  const toastTimer = useRef(null)
  const shellRef = useRef(null)
  const scrollRef = useRef(null)
  const thumbsRef = useRef(null)
  const swipeRef = useRef({ x: null, y: null })

  const showToast = useCallback(msg => {
    setToast(msg)
    if (toastTimer.current) clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(''), 2400)
  }, [])

  useEffect(() => () => {
    if (toastTimer.current) clearTimeout(toastTimer.current)
  }, [])

  const goPage = useCallback(idx => {
    const total = design.pages.length
    setPageIdx(((idx % total) + total) % total)
    setMobileNavOpen(false)
  }, [design.pages.length])

  const goToMode = useCallback(mode => {
    const idx = design.pages.findIndex(p => p.mode === mode)
    goPage(idx >= 0 ? idx : 0)
  }, [design.pages, goPage])

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = 0
    const activeThumb = thumbsRef.current?.querySelector(`[data-slide-idx="${pageIdx}"]`)
    activeThumb?.scrollIntoView?.({ behavior: 'smooth', inline: 'center', block: 'nearest' })
  }, [pageIdx])

  useEffect(() => {
    const onKey = e => {
      if (e.key === 'Escape') {
        if (detailProj) { setDetailProj(null); return }
        onClose()
      } else if (!detailProj && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) {
        if (e.key === 'ArrowRight') goPage(pageIdx + 1)
        else if (e.key === 'ArrowLeft') goPage(pageIdx - 1)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [detailProj, goPage, onClose, pageIdx])

  useEffect(() => {
    const onFs = () => setIsFullscreen(document.fullscreenElement === shellRef.current)
    document.addEventListener('fullscreenchange', onFs)
    return () => document.removeEventListener('fullscreenchange', onFs)
  }, [])

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) await shellRef.current?.requestFullscreen?.()
      else await document.exitFullscreen?.()
    } catch {
      showToast('Fullscreen unavailable in this browser.')
    }
  }

  const onTouchStart = e => {
    if (e.target.closest?.('.csv-ba-stage')) return
    swipeRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }
  }
  const onTouchEnd = e => {
    if (swipeRef.current.x === null || detailProj) return
    const dx = e.changedTouches[0].clientX - swipeRef.current.x
    const dy = e.changedTouches[0].clientY - swipeRef.current.y
    swipeRef.current = { x: null, y: null }
    if (Math.abs(dx) > 58 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      goPage(dx < 0 ? pageIdx + 1 : pageIdx - 1)
    }
  }

  const updateSlider = useCallback(clientX => {
    const rect = baStageRef.current?.getBoundingClientRect()
    if (!rect || rect.width <= 0) return
    setSliderPos(Math.min(100, Math.max(0, ((clientX - rect.left) / rect.width) * 100)))
  }, [])

  const categories = useMemo(() => ['All', ...new Set(design.projects.map(p => p.category))], [design.projects])

  const filteredProjects = useMemo(() => {
    let list = [...design.projects]
    if (catFilter !== 'All') list = list.filter(p => p.category === catFilter)
    if (query.trim()) {
      const q = query.trim().toLowerCase()
      list = list.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.location.toLowerCase().includes(q) ||
        p.buildingType.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      )
    }
    return list
  }, [catFilter, design.projects, query])

  const currentPage = design.pages[pageIdx]

  const renderProjectCard = p => (
    <article className="csv-card" key={p.id}>
      <div className="csv-card-media" onClick={() => { setDetailProj(p); setAngleIdx(0) }}>
        <img src={getCafePhotoUrl(p.image, 620, 82)} alt={p.name} loading="lazy" onError={e => handleCafeImageError(e, p.name)} />
        <span className="csv-card-badge">{p.status}</span>
      </div>
      <div className="csv-card-body">
        <span className="csv-card-type">{p.category} · {p.location}</span>
        <h3>{p.name}</h3>
        <p className="csv-card-desc">{p.desc}</p>
        <div className="csv-tags">
          <i>{p.buildingType}</i>
          {p.materials.slice(0, 2).map(m => <i key={m}>{m}</i>)}
        </div>
        <button type="button" className="csv-btn primary" style={{ marginTop: 6 }} onClick={() => { setDetailProj(p); setAngleIdx(0) }}>
          View Project Details
        </button>
      </div>
    </article>
  )

  const renderBeforeAfter = () => {
    const ba = design.beforeAfter
    return (
      <section className="csv-ba-wrap">
        <div className="csv-section-head">
          <div>
            <span className="csv-eyebrow"><MoveHorizontal size={12} /> SITE TO COMPLETION · DEMO</span>
            <h2 className="csv-h2">{ba.title}</h2>
            <p className="csv-sub">{ba.note}</p>
          </div>
          <span style={{ fontFamily: 'IBM Plex Mono, monospace', fontSize: 11, color: 'var(--cs-accent)', fontWeight: 700 }}>
            {Math.round(sliderPos)}% Before / {Math.round(100 - sliderPos)}% After
          </span>
        </div>

        <div
          ref={baStageRef}
          className="csv-ba-stage"
          onPointerDown={e => { baDragging.current = true; e.currentTarget.setPointerCapture?.(e.pointerId); updateSlider(e.clientX) }}
          onPointerMove={e => { if (baDragging.current) updateSlider(e.clientX) }}
          onPointerUp={() => { baDragging.current = false }}
          onPointerCancel={() => { baDragging.current = false }}
        >
          <img src={getCafePhotoUrl(ba.afterImg, 1180, 84)} alt={ba.afterLabel} onError={e => handleCafeImageError(e, ba.afterLabel)} />
          <div className="csv-ba-before" style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}>
            <img src={getCafePhotoUrl(ba.beforeImg, 1180, 84)} alt={ba.beforeLabel} style={{ filter: 'grayscale(0.32)' }} onError={e => handleCafeImageError(e, ba.beforeLabel)} />
          </div>
          <span className="csv-ba-pill left">{ba.beforeLabel}</span>
          <span className="csv-ba-pill right">{ba.afterLabel}</span>
          <div className="csv-ba-handle" style={{ left: `${sliderPos}%` }}>
            <div className="csv-ba-knob"><MoveHorizontal size={17} /></div>
          </div>
        </div>
        <input className="csv-ba-range" type="range" min="0" max="100" value={sliderPos} onChange={e => setSliderPos(Number(e.target.value))} aria-label="Before and after comparison slider" />
      </section>
    )
  }

  const renderHero = () => {
    const p0 = design.projects[0]
    if (design.heroStyle === 'full') {
      return (
        <section className="csv-hero-full">
          <img src={getCafePhotoUrl(p0.image, 1320, 84)} alt={design.brand} onError={e => handleCafeImageError(e, design.brand)} />
          <div className="csv-hero-scrim" />
          <div className="csv-hero-full-copy">
            <span className="csv-eyebrow">{design.hero.eyebrow}</span>
            <h1>{design.hero.headline.replace('\n', ' ')}</h1>
            <p>{design.hero.subcopy}</p>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button type="button" className="csv-btn primary" onClick={() => goToMode('projects')}>{design.hero.ctaPrimary}</button>
              <button type="button" className="csv-btn light" onClick={() => goToMode('quote')}>{design.hero.ctaSecondary}</button>
            </div>
          </div>
        </section>
      )
    }
    return (
      <section className="csv-hero-split">
        <div>
          <span className="csv-eyebrow">{design.hero.eyebrow}</span>
          <h1>{design.hero.headline.replace('\n', ' ')}</h1>
          <p>{design.hero.subcopy}</p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button type="button" className="csv-btn primary" onClick={() => goToMode('projects')}>{design.hero.ctaPrimary}</button>
            <button type="button" className="csv-btn" onClick={() => goToMode('quote')}>{design.hero.ctaSecondary}</button>
          </div>
        </div>
        <div className={`csv-hero-split-img ${design.heroStyle === 'arch' ? 'arch' : ''}`}>
          <img src={getCafePhotoUrl(p0.image, 880, 84)} alt={p0.name} onError={e => handleCafeImageError(e, p0.name)} />
          <span>{p0.name} · {p0.status}</span>
        </div>
      </section>
    )
  }

  const renderPageContent = () => {
    const mode = currentPage.mode

    if (mode === 'home') {
      return (
        <>
          {renderHero()}
          <section>
            <div className="csv-section-head" style={{ marginBottom: 14 }}>
              <div>
                <span className="csv-eyebrow">DEMO PROJECT PORTFOLIO</span>
                <h2 className="csv-h2">{design.shelfTitle}</h2>
              </div>
              <button type="button" className="csv-btn" onClick={() => goToMode('projects')}>View All ({design.projects.length})</button>
            </div>
            <div className="csv-grid">{design.projects.slice(0, 6).map(renderProjectCard)}</div>
          </section>
          {renderBeforeAfter()}
        </>
      )
    }

    if (mode === 'projects') {
      return (
        <section style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="csv-section-head">
            <div>
              <span className="csv-eyebrow">{design.brand} · DEMO PROJECTS</span>
              <h2 className="csv-h2">Featured Construction Works</h2>
              <p className="csv-sub">All fictional projects, locations, and completion labels are sample demo data only.</p>
            </div>
          </div>
          <div className="csv-filter-bar" role="search">
            <div className="csv-input-wrap">
              <Search size={14} />
              <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search project name, location, type..." />
            </div>
            <select className="csv-select" value={catFilter} onChange={e => setCatFilter(e.target.value)} aria-label="Category filter">
              {categories.map(c => <option key={c} value={c}>{c === 'All' ? 'All Categories' : c}</option>)}
            </select>
            <button type="button" className="csv-btn" onClick={() => { setQuery(''); setCatFilter('All') }}>Reset</button>
          </div>
          {filteredProjects.length === 0 ? (
            <div className="csv-panel" style={{ alignItems: 'center', padding: 32 }}>
              <h3>No matching demo projects</h3>
              <button type="button" className="csv-btn primary" onClick={() => { setQuery(''); setCatFilter('All') }}>Clear Filters</button>
            </div>
          ) : (
            <div className="csv-grid">{filteredProjects.map(renderProjectCard)}</div>
          )}
        </section>
      )
    }

    if (mode === 'transform') return renderBeforeAfter()

    if (mode === 'services') {
      return (
        <section style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <span className="csv-eyebrow">CONSTRUCTION &amp; ENGINEERING</span>
            <h2 className="csv-h2">Our Services</h2>
          </div>
          <div className="csv-two-col">
            {design.services.map((s, i) => (
              <div className="csv-panel" key={s.name}>
                <span className="csv-eyebrow">SERVICE 0{i + 1}</span>
                <h3>{s.name}</h3>
                <p className="csv-sub" style={{ margin: 0 }}>{s.desc}</p>
                <button type="button" className="csv-btn primary" style={{ alignSelf: 'flex-start', marginTop: 6 }} onClick={() => { setQuoteForm(f => ({ ...f, projectType: s.name })); showToast(`Selected "${s.name}"`); goToMode('quote') }}>
                  Request Quote for {s.name}
                </button>
              </div>
            ))}
          </div>
        </section>
      )
    }

    if (mode === 'process') {
      return (
        <section style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <span className="csv-eyebrow">EXECUTION METHODOLOGY</span>
            <h2 className="csv-h2">Construction Process &amp; Timeline</h2>
          </div>
          <div className="csv-four-col">
            {design.process.map(st => (
              <div className="csv-panel" key={st.step}>
                <span className="csv-eyebrow">STAGE {st.step}</span>
                <h3>{st.title}</h3>
                <p className="csv-sub" style={{ margin: 0, fontSize: 12.5 }}>{st.detail}</p>
              </div>
            ))}
          </div>
        </section>
      )
    }

    if (mode === 'testimonials') {
      return (
        <section style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <span className="csv-eyebrow">CLIENT VOICES (DEMO)</span>
            <h2 className="csv-h2">Testimonials</h2>
          </div>
          <div className="csv-two-col">
            {design.testimonials.map(t => (
              <div className="csv-panel" key={t.client}>
                <Sparkles size={16} color="var(--cs-accent)" />
                <p style={{ margin: 0, fontFamily: 'var(--cs-font)', fontSize: 19, lineHeight: 1.45 }}>“{t.quote}”</p>
                <span style={{ fontSize: 12, color: 'var(--cs-muted)', fontWeight: 700 }}>{t.client}</span>
              </div>
            ))}
          </div>
        </section>
      )
    }

    if (mode === 'faq') {
      return (
        <section style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <span className="csv-eyebrow">FAQ</span>
            <h2 className="csv-h2">Common Project Questions</h2>
          </div>
          <div className="csv-faq-list">
            {design.faqs.map((item, idx) => (
              <div className="csv-faq-item" key={item.q}>
                <button type="button" className="csv-faq-q" aria-expanded={openFaq === idx} onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}>
                  <span>{item.q}</span>
                  <ChevronDown size={16} style={{ transform: openFaq === idx ? 'rotate(180deg)' : undefined, transition: 'transform 0.2s' }} />
                </button>
                {openFaq === idx && <div className="csv-faq-a">{item.a}</div>}
              </div>
            ))}
          </div>
        </section>
      )
    }

    if (mode === 'about') {
      return (
        <section className="csv-two-col">
          <div className="csv-panel">
            <span className="csv-eyebrow">ABOUT {design.brand}</span>
            <h2 className="csv-h2">{design.about.title}</h2>
            <p className="csv-sub">{design.about.body}</p>
            <ul style={{ margin: '6px 0 0', paddingLeft: 18, fontSize: 13.5, lineHeight: 1.9 }}>
              {design.about.highlights.map(h => <li key={h}>{h}</li>)}
            </ul>
            <div style={{ display: 'grid', gap: 8, marginTop: 8, fontSize: 12.5, color: 'var(--cs-muted)' }}>
              <span><MapPin size={13} style={{ verticalAlign: -2 }} /> {design.contact.address}</span>
              <span><Phone size={13} style={{ verticalAlign: -2 }} /> {design.contact.phone}</span>
              <span><Mail size={13} style={{ verticalAlign: -2 }} /> {design.contact.email}</span>
            </div>
          </div>
          <div className="csv-panel" style={{ padding: 0, overflow: 'hidden' }}>
            <img src={getCafePhotoUrl(design.projects[0].image, 840, 82)} alt={design.brand} style={{ width: '100%', height: '100%', minHeight: 280, objectFit: 'cover' }} onError={e => handleCafeImageError(e, design.brand)} />
          </div>
        </section>
      )
    }

    // quote / contact
    return (
      <section className="csv-two-col">
        <div className="csv-panel">
          <span className="csv-eyebrow">REQUEST A QUOTE · DEMO</span>
          <h2 className="csv-h2">Estimate Your Project Scope</h2>
          <p className="csv-sub">Share project type, location, size, and sample ₹ budget to preview our frontend quote request confirmation.</p>
          <div style={{ display: 'grid', gap: 8, fontSize: 12.5, color: 'var(--cs-muted)' }}>
            <span><MapPin size={13} style={{ verticalAlign: -2 }} /> {design.contact.address}</span>
            <span><Phone size={13} style={{ verticalAlign: -2 }} /> {design.contact.phone}</span>
            <span><Mail size={13} style={{ verticalAlign: -2 }} /> {design.contact.email}</span>
          </div>
          <div className="csv-disclaimer">{design.contact.hours} · Frontend showcase demo only — no real quotes issued.</div>
        </div>
        <div className="csv-panel">
          {quoteConfirm ? (
            <div className="csv-confirm">
              <strong><Check size={15} /> Quote Request Logged (Demo · {quoteConfirm})</strong>
              <div>Name: {quoteForm.name}<br />Scope: {quoteForm.projectType} ({quoteForm.size})<br />Budget: {quoteForm.budget} · {quoteForm.location}</div>
              <button type="button" className="csv-btn" style={{ marginTop: 10 }} onClick={() => setQuoteConfirm(null)}>Submit Another Demo</button>
            </div>
          ) : (
            <form className="csv-form" onSubmit={e => { e.preventDefault(); setQuoteConfirm(`#CS-${Math.floor(1000 + Math.random() * 8999)}`); showToast('Demo quote request logged') }}>
              <div className="csv-form-row">
                <div className="csv-field"><label>Your Name</label><input required value={quoteForm.name} onChange={e => setQuoteForm(v => ({ ...v, name: e.target.value }))} placeholder="Full name" /></div>
                <div className="csv-field"><label>Project Type</label><select value={quoteForm.projectType} onChange={e => setQuoteForm(v => ({ ...v, projectType: e.target.value }))}>{design.services.map(s => <option key={s.name} value={s.name}>{s.name}</option>)}</select></div>
              </div>
              <div className="csv-form-row">
                <div className="csv-field"><label>City / Location</label><input required value={quoteForm.location} onChange={e => setQuoteForm(v => ({ ...v, location: e.target.value }))} placeholder="e.g., Bengaluru (Demo)" /></div>
                <div className="csv-field"><label>Property Size</label><input value={quoteForm.size} onChange={e => setQuoteForm(v => ({ ...v, size: e.target.value }))} placeholder="e.g., 2,400 sq. ft." /></div>
              </div>
              <div className="csv-field"><label>Approximate Budget (₹)</label><select value={quoteForm.budget} onChange={e => setQuoteForm(v => ({ ...v, budget: e.target.value }))}><option>Under ₹20,00,000</option><option>₹20,00,000 – ₹35,00,000</option><option>₹35,00,000 – ₹75,00,000</option><option>₹75,00,000 – ₹2,00,00,000</option><option>₹2,00,00,000+ (Commercial / Infra)</option></select></div>
              <div className="csv-field"><label>Project Brief</label><textarea rows={3} value={quoteForm.notes} onChange={e => setQuoteForm(v => ({ ...v, notes: e.target.value }))} placeholder="Required services, timeline, site notes..." /></div>
              <button type="submit" className="csv-btn primary"><Send size={13} /> Send Demo Quote Request</button>
            </form>
          )}
        </div>
      </section>
    )
  }

  return (
    <div className={`csv-overlay csv-theme-${design.palette}`} role="dialog" aria-modal="true" aria-label={`${design.name} website presentation`}>
      <div className="csv-shell" ref={shellRef} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
        <header className="csv-bar">
          <div className="csv-bar-left">
            <strong>{design.brand}</strong>
            <span>— {design.name} · {currentPage.name}</span>
            <i className="csv-demo-tag">DEMO PROJECTS</i>
          </div>

          <div className="csv-bar-mid">
            <button type="button" className="csv-icon-btn" onClick={() => goPage(pageIdx - 1)} aria-label="Previous page"><ChevronLeft size={15} /></button>
            <span className="csv-counter">{pageIdx + 1} / {design.pages.length}</span>
            <button type="button" className="csv-icon-btn" onClick={() => goPage(pageIdx + 1)} aria-label="Next page"><ChevronRight size={15} /></button>
          </div>

          <div className="csv-bar-right">
            <button type="button" className="csv-icon-btn" onClick={() => setZoom(z => Math.max(0.75, +(z - 0.1).toFixed(2)))} aria-label="Zoom out"><ZoomOut size={13} /></button>
            <button type="button" className="csv-icon-btn" onClick={() => setZoom(1)} aria-label="Reset zoom"><RotateCcw size={12} /> {Math.round(zoom * 100)}%</button>
            <button type="button" className="csv-icon-btn" onClick={() => setZoom(z => Math.min(1.2, +(z + 0.1).toFixed(2)))} aria-label="Zoom in"><ZoomIn size={13} /></button>
            <button type="button" className="csv-icon-btn" onClick={toggleFullscreen} aria-label="Toggle fullscreen">
              {isFullscreen ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
            </button>
            <button type="button" className="csv-icon-btn csv-close" onClick={onClose} aria-label="Close presentation"><X size={14} /> Close</button>
          </div>
        </header>

        <div className="csv-stage">
          <button type="button" className="csv-side-nav csv-side-prev" onClick={() => goPage(pageIdx - 1)} aria-label="Previous website page"><ChevronLeft size={20} /></button>
          <button type="button" className="csv-side-nav csv-side-next" onClick={() => goPage(pageIdx + 1)} aria-label="Next website page"><ChevronRight size={20} /></button>

          <div className="csv-scroll" ref={scrollRef}>
            <div className="csv-canvas" style={{ transform: zoom === 1 ? undefined : `scale(${zoom})` }}>
              <div className="csv-site-strip">
                <span>{design.promoStrip}</span>
                <span>Fictional Demo Showcase</span>
              </div>

              <nav className="csv-site-nav">
                <button type="button" className="csv-site-brand" onClick={() => goPage(0)}>
                  <i /> {design.brand}
                </button>
                <div className={`csv-site-links ${mobileNavOpen ? 'open' : ''}`}>
                  {design.pages.slice(0, 7).map((p, i) => (
                    <button key={p.id} type="button" className={i === pageIdx ? 'on' : ''} onClick={() => goPage(i)}>
                      {p.name}
                    </button>
                  ))}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <button type="button" className="csv-pill-btn" onClick={() => goToMode('quote')}>Get Quote</button>
                  <button type="button" className="csv-mob-toggle" onClick={() => setMobileNavOpen(o => !o)} aria-label="Toggle site navigation">
                    <Menu size={16} />
                  </button>
                </div>
              </nav>

              <div className="csv-body">{renderPageContent()}</div>

              <footer className="csv-site-footer">
                <span>© {design.brand} ({design.domain}) — WebStudio Concept {design.number}</span>
                <span>Fictional construction demo data only · Not verified builds</span>
              </footer>
            </div>
          </div>
        </div>

        <div className="csv-thumbs" ref={thumbsRef} role="tablist" aria-label="Website page previews">
          {design.pages.map((p, i) => (
            <button key={p.id} data-slide-idx={i} type="button" role="tab" aria-selected={i === pageIdx} className={`csv-thumb ${i === pageIdx ? 'on' : ''}`} onClick={() => goPage(i)}>
              <b>{String(i + 1).padStart(2, '0')}</b> {p.name}
            </button>
          ))}
        </div>
      </div>

      {/* Project Detail Modal */}
      {detailProj && (
        <div className="csv-modal-bg" onClick={() => setDetailProj(null)}>
          <div className="csv-modal" onClick={e => e.stopPropagation()} role="dialog" aria-label={`${detailProj.name} details`}>
            <div className="csv-modal-top">
              <div>
                <span className="csv-eyebrow">{detailProj.category} · {detailProj.status}</span>
                <h2 className="csv-h2">{detailProj.name}</h2>
                <span style={{ fontSize: 12.5, color: 'var(--cs-muted)' }}><MapPin size={12} style={{ verticalAlign: -2 }} /> {detailProj.location} · {detailProj.buildingType}</span>
              </div>
              <button type="button" className="csv-icon-btn csv-close" onClick={() => setDetailProj(null)} aria-label="Close details"><X size={14} /></button>
            </div>

            <div className="csv-modal-grid">
              <div>
                <div className="csv-gallery-main">
                  <img
                    src={getCafePhotoUrl(detailProj.image, 1080, 84)}
                    alt={`${detailProj.name} — ${VIEW_ANGLES[angleIdx].label}`}
                    style={{ objectPosition: VIEW_ANGLES[angleIdx].pos, transform: `scale(${VIEW_ANGLES[angleIdx].scale})` }}
                    onError={e => handleCafeImageError(e, detailProj.name)}
                  />
                  <button type="button" className="csv-gallery-nav prev" onClick={() => setAngleIdx(i => (i - 1 + VIEW_ANGLES.length) % VIEW_ANGLES.length)} aria-label="Previous angle"><ChevronLeft size={16} /></button>
                  <button type="button" className="csv-gallery-nav next" onClick={() => setAngleIdx(i => (i + 1) % VIEW_ANGLES.length)} aria-label="Next angle"><ChevronRight size={16} /></button>
                  <span className="csv-gallery-label">{VIEW_ANGLES[angleIdx].label}</span>
                </div>
                <div className="csv-gallery-thumbs">
                  {VIEW_ANGLES.map((a, i) => (
                    <button key={a.label} type="button" className={i === angleIdx ? 'on' : ''} onClick={() => setAngleIdx(i)}>
                      <img src={getCafePhotoUrl(detailProj.image, 260, 72)} alt={a.label} style={{ objectPosition: a.pos, transform: `scale(${a.scale})` }} onError={e => handleCafeImageError(e, a.label)} />
                    </button>
                  ))}
                </div>

                <div className="csv-floorplan">
                  <span className="csv-eyebrow" style={{ marginBottom: 6 }}>SCHEMATIC PLAN PLACEHOLDER (NOT TO SCALE)</span>
                  <svg viewBox="0 0 420 100" fill="none" stroke="currentColor" strokeWidth="1.4" opacity="0.72">
                    <rect x="6" y="8" width="408" height="84" rx="4" />
                    <line x1="145" y1="8" x2="145" y2="92" />
                    <line x1="285" y1="8" x2="285" y2="92" />
                    <text x="42" y="54" fill="currentColor" stroke="none" fontSize="10" fontFamily="IBM Plex Mono, monospace">ZONE A / CORE</text>
                    <text x="176" y="54" fill="currentColor" stroke="none" fontSize="10" fontFamily="IBM Plex Mono, monospace">MAIN BAY / SPAN</text>
                    <text x="312" y="54" fill="currentColor" stroke="none" fontSize="10" fontFamily="IBM Plex Mono, monospace">SERVICES / DECK</text>
                  </svg>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div className="csv-panel">
                  <span className="csv-eyebrow">ARCHITECTURAL CONCEPT</span>
                  <p style={{ margin: 0, fontSize: 13, lineHeight: 1.6 }}>{detailProj.concept}</p>
                  <p style={{ margin: 0, fontSize: 12.5, lineHeight: 1.55, color: 'var(--cs-muted)' }}>{detailProj.desc}</p>
                </div>
                <div className="csv-panel">
                  <span className="csv-eyebrow">MATERIALS &amp; HIGHLIGHTS (DEMO)</span>
                  <div className="csv-tags">{detailProj.materials.map(m => <i key={m}>{m}</i>)}</div>
                  <div className="csv-disclaimer">Sample project specification — fictional demo data only.</div>
                  <button type="button" className="csv-btn primary" onClick={() => { setQuoteForm(f => ({ ...f, notes: `Interested in work similar to ${detailProj.name}.` })); setDetailProj(null); goToMode('quote') }}>
                    Request Similar Quote
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {toast && <div className="csv-toast" role="status">{toast}</div>}
    </div>
  )
}

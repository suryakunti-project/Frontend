import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowRight, Camera, Check, CheckCircle2, ChevronDown, ChevronLeft,
  ChevronRight, Info, Maximize2, Menu, Minimize2, MoveHorizontal,
  Quote, X, ZoomIn, ZoomOut,
} from 'lucide-react'
import { getCafePhotoUrl, handleCafeImageError } from '../data/cafeMedia.js'
import { formatINR } from '../utils/currency.js'
import '../styles/PhotographyThemes.css'

const ZOOM_STEPS = [75, 90, 100, 110, 120]

export default function PhotographyViewer({ concept, initialPage = 0, onClose }) {
  const {
    name, brand, theme, eyebrow, headline, tagline, ctaPrimary, ctaSecondary,
    gallery, galleryLayout, services, packages, stories, bts, testimonials,
    faqs, photographer, studioCity, aboutCopy, pages,
  } = concept

  const [pageIdx, setPageIdx] = useState(initialPage)
  const [zoomIdx, setZoomIdx] = useState(2) // 100%
  const [isFs, setIsFs] = useState(false)
  const [mobMenu, setMobMenu] = useState(false)

  // Gallery filter + Lightbox
  const [catFilter, setCatFilter] = useState('all')
  const [lbIdx, setLbIdx] = useState(-1)

  // Before / After editing slider
  const [baPos, setBaPos] = useState(52)
  const [baIdx, setBaIdx] = useState(0)

  // Packages & FAQ
  const [selectedPkgId, setSelectedPkgId] = useState(packages[1]?.id || packages[0]?.id || '')
  const [openFaq, setOpenFaq] = useState(0)

  // Shoot Booking Enquiry Form
  const [form, setForm] = useState({
    customerName: '', phone: '', email: '', service: services[0] || '',
    preferredDate: '', location: '', pkg: packages[1]?.name || packages[0]?.name || '', details: '',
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

  const categories = useMemo(() => ['all', ...Array.from(new Set(gallery.map(g => g.cat)))], [gallery])
  const filteredGallery = useMemo(
    () => (catFilter === 'all' ? gallery : gallery.filter(g => g.cat === catFilter)),
    [gallery, catFilter]
  )

  // Keyboard shortcuts (viewer + lightbox)
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        if (lbIdx >= 0) setLbIdx(-1)
        else onClose()
        return
      }
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return
      if (lbIdx >= 0) {
        if (e.key === 'ArrowLeft') setLbIdx(i => (i - 1 + filteredGallery.length) % filteredGallery.length)
        if (e.key === 'ArrowRight') setLbIdx(i => (i + 1) % filteredGallery.length)
        return
      }
      if (e.key === 'ArrowLeft') prevPage()
      if (e.key === 'ArrowRight') nextPage()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [filteredGallery.length, lbIdx, nextPage, onClose, prevPage])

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
    if (touchStartX.current === null || lbIdx >= 0) return
    const dx = e.changedTouches[0].clientX - touchStartX.current
    if (Math.abs(dx) > 60) {
      if (dx < 0) nextPage()
      else prevPage()
    }
    touchStartX.current = null
  }

  const selectPackage = (pkg) => {
    setSelectedPkgId(pkg.id)
    setForm(f => ({ ...f, pkg: pkg.name }))
    flashToast(`Selected ${pkg.name} (${formatINR(pkg.price)})`)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const nextErr = {}
    if (!form.customerName.trim()) nextErr.customerName = 'Enter your name.'
    if (!/^[0-9+\-\s]{7,16}$/.test(form.phone.trim())) nextErr.phone = 'Enter a valid phone number.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) nextErr.email = 'Enter a valid email address.'
    if (!form.preferredDate) nextErr.preferredDate = 'Select a preferred date.'
    if (!form.location.trim()) nextErr.location = 'Enter city or venue.'
    if (form.details.trim().length < 10) nextErr.details = 'Add shoot details (10+ characters).'
    setErrors(nextErr)
    if (Object.keys(nextErr).length > 0) return

    const refId = `PH-${Math.floor(1000 + Math.random() * 9000)}`
    setConfirmation({ refId, ...form })
    flashToast(`Demo shoot enquiry ${refId} generated`)
  }

  const renderPortfolioGrid = (items) => {
    if (galleryLayout === 'masonry') {
      return (
        <div className="phv-masonry">
          {items.map((g, idx) => (
            <figure key={g.image} className="phv-m-item" onClick={() => setLbIdx(idx)}>
              <img src={getCafePhotoUrl(g.image, 760, 82)} alt={g.title} loading="lazy" onError={e => handleCafeImageError(e, g.title)} />
              <figcaption>
                <div><strong>{g.title}</strong><br /><small>{g.loc} • {g.note}</small></div>
                <small>{g.cat}</small>
              </figcaption>
            </figure>
          ))}
        </div>
      )
    }
    return (
      <div className="phv-gal-grid">
        {items.map((g, idx) => (
          <div key={g.image} className="phv-gal-tile" role="button" tabIndex={0} onClick={() => setLbIdx(idx)} onKeyDown={e => (e.key === 'Enter' || e.key === ' ') && setLbIdx(idx)}>
            <img src={getCafePhotoUrl(g.image, 620, 82)} alt={g.title} loading="lazy" onError={e => handleCafeImageError(e, g.title)} />
            <span><b>{g.title}</b><small>{g.cat}</small></span>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="phv-overlay" role="dialog" aria-modal="true" aria-label={`${name} website presentation`}>
      <div ref={shellRef} className={`phv-shell phv-theme-${theme}`}>
        {/* Viewer Toolbar */}
        <div className="phv-bar">
          <div className="phv-bar-left">
            <strong>{brand}</strong>
            <span>{currentPage.label} — {currentPage.note}</span>
            <em className="phv-demo-tag">STUDIO DEMO</em>
          </div>

          <div className="phv-bar-mid">
            <button type="button" className="phv-icon-btn" onClick={prevPage} disabled={pageIdx === 0} aria-label="Previous page">
              <ChevronLeft size={14} />
            </button>
            <span className="phv-counter">{pageIdx + 1} / {pages.length}</span>
            <button type="button" className="phv-icon-btn" onClick={nextPage} disabled={pageIdx === pages.length - 1} aria-label="Next page">
              <ChevronRight size={14} />
            </button>
          </div>

          <div className="phv-bar-right">
            <button type="button" className="phv-icon-btn" onClick={() => setZoomIdx(i => Math.max(0, i - 1))} aria-label="Zoom out"><ZoomOut size={13} /></button>
            <button type="button" className="phv-icon-btn" onClick={() => setZoomIdx(2)} aria-label="Reset zoom">{zoom}%</button>
            <button type="button" className="phv-icon-btn" onClick={() => setZoomIdx(i => Math.min(ZOOM_STEPS.length - 1, i + 1))} aria-label="Zoom in"><ZoomIn size={13} /></button>
            <button type="button" className="phv-icon-btn" onClick={toggleFullscreen} aria-label="Toggle fullscreen">
              {isFs ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
            </button>
            <button type="button" className="phv-icon-btn phv-close" onClick={onClose} aria-label="Close viewer">
              <X size={14} /> Close
            </button>
          </div>
        </div>

        {/* Stage */}
        <div className="phv-stage" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
          {pageIdx > 0 && (
            <button type="button" className="phv-side-nav phv-side-prev" onClick={prevPage} aria-label="Previous slide">
              <ChevronLeft size={20} />
            </button>
          )}
          {pageIdx < pages.length - 1 && (
            <button type="button" className="phv-side-nav phv-side-next" onClick={nextPage} aria-label="Next slide">
              <ChevronRight size={20} />
            </button>
          )}

          <div ref={scrollRef} className="phv-scroll">
            <div className="phv-canvas" style={{ transform: zoom === 100 ? undefined : `scale(${zoom / 100})` }}>
              {/* Inner Site Nav */}
              <nav className="phv-site-nav" aria-label={`${brand} navigation`}>
                <button type="button" className="phv-site-brand" onClick={() => goMode('home')}>
                  <i />{brand}
                </button>

                <div className={`phv-site-links ${mobMenu ? 'open' : ''}`}>
                  {pages.slice(0, 7).map((p, idx) => (
                    <button key={p.mode} type="button" className={pageIdx === idx ? 'on' : ''} onClick={() => goPage(idx)}>
                      {p.label.split(' ')[0]}
                    </button>
                  ))}
                  <button type="button" className={currentPage.mode === 'book' ? 'on' : ''} onClick={() => goMode('book')}>
                    Book
                  </button>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <button type="button" className="phv-pill-btn" onClick={() => goMode('book')}>{ctaPrimary}</button>
                  <button type="button" className="phv-mob-toggle" onClick={() => setMobMenu(v => !v)} aria-label="Toggle site menu">
                    {mobMenu ? <X size={16} /> : <Menu size={16} />}
                  </button>
                </div>
              </nav>

              {/* Inner Body */}
              <main className="phv-body">
                {currentPage.mode === 'home' && (
                  <>
                    <section className="phv-hero-full">
                      <img src={getCafePhotoUrl(gallery[0].image, 1180, 84)} alt={gallery[0].title} onError={e => handleCafeImageError(e, brand)} />
                      <div className="phv-hero-scrim" />
                      <div className="phv-hero-full-copy">
                        <span className="phv-eyebrow" style={{ color: '#fff' }}>{eyebrow}</span>
                        <h1>{headline.join(' ')}</h1>
                        <p>{tagline}</p>
                        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                          <button type="button" className="phv-btn primary" onClick={() => goMode('book')}>{ctaPrimary}</button>
                          <button type="button" className="phv-btn light" onClick={() => goMode('portfolio')}>{ctaSecondary}</button>
                        </div>
                      </div>
                    </section>

                    <section>
                      <div className="phv-section-head" style={{ marginBottom: 14 }}>
                        <div>
                          <span className="phv-eyebrow">SELECTED ARCHIVE</span>
                          <h2 className="phv-h2">Featured Frames</h2>
                        </div>
                        <button type="button" className="phv-btn" onClick={() => goMode('portfolio')}>
                          Explore All {gallery.length} <ArrowRight size={13} />
                        </button>
                      </div>
                      <div className="phv-gal-grid">
                        {gallery.slice(0, 4).map((g, idx) => (
                          <div key={g.image} className="phv-gal-tile" role="button" tabIndex={0} onClick={() => { setCatFilter('all'); setLbIdx(idx) }} onKeyDown={e => (e.key === 'Enter' || e.key === ' ') && setLbIdx(idx)}>
                            <img src={getCafePhotoUrl(g.image, 620, 82)} alt={g.title} loading="lazy" onError={e => handleCafeImageError(e, g.title)} />
                            <span><b>{g.title}</b><small>{g.cat}</small></span>
                          </div>
                        ))}
                      </div>
                    </section>
                  </>
                )}

                {currentPage.mode === 'portfolio' && (
                  <>
                    <div className="phv-section-head">
                      <div>
                        <span className="phv-eyebrow"><Camera size={12} /> {galleryLayout.toUpperCase()} PORTFOLIO</span>
                        <h2 className="phv-h2">{brand} Archive ({filteredGallery.length} Frames)</h2>
                        <p className="phv-sub">Filter by collection and click any frame to launch the fullscreen lightbox with thumbnails &amp; keyboard controls.</p>
                      </div>
                    </div>

                    <div className="phv-chip-row">
                      {categories.map(c => (
                        <button key={c} type="button" className={`phv-chip ${catFilter === c ? 'on' : ''}`} onClick={() => { setCatFilter(c); setLbIdx(-1) }}>
                          {c === 'all' ? 'All Frames' : c}
                        </button>
                      ))}
                    </div>

                    {renderPortfolioGrid(filteredGallery)}
                  </>
                )}

                {currentPage.mode === 'stories' && (
                  <>
                    <div className="phv-section-head">
                      <div>
                        <span className="phv-eyebrow">FEATURED STORIES</span>
                        <h2 className="phv-h2">Editorial Essays &amp; Case Notes</h2>
                      </div>
                    </div>
                    <div className="phv-two-col">
                      {stories.map((st, idx) => (
                        <div key={st.title} className="phv-panel" style={{ gap: 12 }}>
                          <img src={getCafePhotoUrl(gallery[idx + 1]?.image || gallery[0].image, 760, 82)} alt={st.title} style={{ width: '100%', height: 220, objectFit: 'cover', borderRadius: 10 }} onError={e => handleCafeImageError(e, st.title)} />
                          <span className="phv-eyebrow">{st.meta}</span>
                          <h3>{st.title}</h3>
                          <p className="phv-sub" style={{ margin: 0 }}>{st.desc}</p>
                        </div>
                      ))}
                    </div>
                  </>
                )}

                {currentPage.mode === 'edit' && (
                  <>
                    <div className="phv-section-head">
                      <div>
                        <span className="phv-eyebrow"><MoveHorizontal size={12} /> EDITING COMPARISON</span>
                        <h2 className="phv-h2">Interactive Before &amp; After Grade</h2>
                        <p className="phv-sub">Drag the divider left or right to compare a flatter neutral preview against a richer final colour grade.</p>
                      </div>
                    </div>

                    <div className="phv-ba-wrap">
                      <img className="phv-ba-img phv-ba-before" src={getCafePhotoUrl(gallery[baIdx].image, 1180, 84)} alt={`${gallery[baIdx].title} before`} onError={e => handleCafeImageError(e, gallery[baIdx].title)} />
                      <div className="phv-ba-after-clip" style={{ clipPath: `inset(0 ${100 - baPos}% 0 0)` }}>
                        <img className="phv-ba-img phv-ba-after" src={getCafePhotoUrl(gallery[baIdx].image, 1180, 84)} alt={`${gallery[baIdx].title} after`} onError={e => handleCafeImageError(e, gallery[baIdx].title)} />
                      </div>
                      <span className="phv-ba-label l">GRADED</span>
                      <span className="phv-ba-label r">NEUTRAL / RAW</span>
                      <div className="phv-ba-divider" style={{ left: `${baPos}%` }}>
                        <span className="phv-ba-handle"><MoveHorizontal size={15} /></span>
                      </div>
                      <input className="phv-ba-range" type="range" min="0" max="100" value={baPos} onChange={e => setBaPos(Number(e.target.value))} aria-label="Before and after editing slider" />
                    </div>

                    <div className="phv-chip-row">
                      {gallery.slice(0, 4).map((g, idx) => (
                        <button key={g.image} type="button" className={`phv-chip ${baIdx === idx ? 'on' : ''}`} onClick={() => setBaIdx(idx)}>
                          {g.title}
                        </button>
                      ))}
                    </div>
                  </>
                )}

                {currentPage.mode === 'services' && (
                  <>
                    <div className="phv-section-head">
                      <div>
                        <span className="phv-eyebrow">PHOTOGRAPHY SERVICES</span>
                        <h2 className="phv-h2">Commissions &amp; Offerings</h2>
                      </div>
                    </div>
                    <div className="phv-two-col">
                      {services.map((s, idx) => (
                        <div key={s} className="phv-panel">
                          <span className="phv-eyebrow">OFFERING 0{idx + 1}</span>
                          <h3>{s}</h3>
                          <p className="phv-sub" style={{ margin: 0 }}>Tailored lighting, curated selects, and calibrated web/print exports.</p>
                        </div>
                      ))}
                    </div>
                  </>
                )}

                {currentPage.mode === 'packages' && (
                  <>
                    <div className="phv-section-head">
                      <div>
                        <span className="phv-eyebrow">SAMPLE PACKAGES (INR)</span>
                        <h2 className="phv-h2">Select a Photography Package</h2>
                        <p className="phv-sub">All ₹ figures are illustrative sample demo pricing only.</p>
                      </div>
                    </div>
                    <div className="phv-three-col">
                      {packages.map(pkg => {
                        const isSel = selectedPkgId === pkg.id
                        return (
                          <div key={pkg.id} className="phv-panel" style={isSel || pkg.featured ? { borderColor: 'var(--ph-accent)', boxShadow: '0 0 0 1px var(--ph-accent)' } : undefined}>
                            <span className="phv-eyebrow">{pkg.featured ? 'POPULAR DEMO' : 'STANDARD'}</span>
                            <h3>{pkg.name}</h3>
                            <div className="phv-price-big">{formatINR(pkg.price)}</div>
                            <p className="phv-sub" style={{ margin: 0 }}>{pkg.desc}</p>
                            <ul style={{ margin: '4px 0', paddingLeft: 16, fontSize: 12.5, lineHeight: 1.75 }}>
                              {pkg.items.map(it => <li key={it}>{it}</li>)}
                            </ul>
                            <button type="button" className={`phv-btn ${isSel ? 'primary' : ''}`} onClick={() => selectPackage(pkg)}>
                              {isSel ? <><Check size={13} /> Selected</> : 'Select Package'}
                            </button>
                            {isSel && (
                              <button type="button" className="phv-btn primary" onClick={() => goMode('book')}>
                                Proceed to Booking Form <ArrowRight size={13} />
                              </button>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  </>
                )}

                {currentPage.mode === 'bts' && (
                  <>
                    <div className="phv-section-head">
                      <div>
                        <span className="phv-eyebrow">BEHIND THE SCENES</span>
                        <h2 className="phv-h2">Craft, Lighting &amp; Care</h2>
                      </div>
                    </div>
                    <div className="phv-three-col">
                      {bts.map(item => (
                        <div key={item.title} className="phv-panel">
                          <h3>{item.title}</h3>
                          <p className="phv-sub" style={{ margin: 0 }}>{item.desc}</p>
                        </div>
                      ))}
                    </div>
                  </>
                )}

                {currentPage.mode === 'about' && (
                  <>
                    <div className="phv-two-col">
                      <div className="phv-panel">
                        <span className="phv-eyebrow">{studioCity}</span>
                        <h2 className="phv-h2" style={{ marginTop: 0 }}>{photographer}</h2>
                        <p className="phv-sub">{aboutCopy}</p>
                        <div className="phv-disclaimer">Fictional studio concept inside WebStudio. All names, locations, and quotes are sample copy.</div>
                      </div>
                      <div className="phv-panel" style={{ padding: 0, overflow: 'hidden' }}>
                        <img src={getCafePhotoUrl(gallery[2].image, 800, 82)} alt={brand} style={{ width: '100%', height: '100%', minHeight: 240, objectFit: 'cover', display: 'block' }} onError={e => handleCafeImageError(e, brand)} />
                      </div>
                    </div>
                    <div className="phv-three-col">
                      {testimonials.map(t => (
                        <div key={t.name} className="phv-panel">
                          <span className="phv-eyebrow"><Quote size={11} /> SAMPLE NOTE</span>
                          <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.6 }}>“{t.note}”</p>
                          <strong style={{ fontSize: 12.5 }}>{t.name}</strong>
                        </div>
                      ))}
                    </div>
                  </>
                )}

                {currentPage.mode === 'faq' && (
                  <>
                    <div className="phv-section-head">
                      <div>
                        <span className="phv-eyebrow">FAQ</span>
                        <h2 className="phv-h2">Frequently Asked Questions</h2>
                      </div>
                    </div>
                    <div className="phv-faq-list">
                      {faqs.map((item, idx) => {
                        const isOpen = openFaq === idx
                        return (
                          <div key={item.q} className="phv-faq-item">
                            <button type="button" className="phv-faq-q" aria-expanded={isOpen} onClick={() => setOpenFaq(isOpen ? -1 : idx)}>
                              <span>{item.q}</span>
                              <ChevronDown size={16} style={{ transform: isOpen ? 'rotate(180deg)' : undefined, transition: 'transform 0.18s', flex: 'none' }} />
                            </button>
                            {isOpen && <div className="phv-faq-a">{item.a}</div>}
                          </div>
                        )
                      })}
                    </div>
                  </>
                )}

                {currentPage.mode === 'book' && (
                  <div className="phv-two-col">
                    <div className="phv-panel">
                      <span className="phv-eyebrow">SCHEDULE A SHOOT (DEMO)</span>
                      <h2 className="phv-h2" style={{ marginTop: 0 }}>Booking Enquiry Form</h2>
                      <p className="phv-sub">Preview client-side validation and receive a local demo reference code.</p>

                      {confirmation ? (
                        <div className="phv-confirm">
                          <strong><CheckCircle2 size={15} /> Demo Booking Logged — {confirmation.refId}</strong>
                          <p style={{ margin: '6px 0' }}>
                            Thanks, <b>{confirmation.customerName}</b>. We simulated a request for <b>{confirmation.service}</b> ({confirmation.pkg}) on <b>{confirmation.preferredDate}</b> at <b>{confirmation.location}</b>.
                          </p>
                          <p style={{ margin: '6px 0 12px', fontSize: 11.5, opacity: 0.85 }}>
                            Frontend demo confirmation only — no real shoot has been booked and no payment was processed.
                          </p>
                          <button type="button" className="phv-btn" onClick={() => setConfirmation(null)}>Submit Another Demo Enquiry</button>
                        </div>
                      ) : (
                        <form className="phv-form" onSubmit={handleSubmit} noValidate>
                          <div className="phv-form-row">
                            <div className="phv-field">
                              <label htmlFor="ph-name">Customer Name</label>
                              <input id="ph-name" value={form.customerName} onChange={e => setForm(f => ({ ...f, customerName: e.target.value }))} placeholder="Your full name" />
                              {errors.customerName && <span className="phv-err">{errors.customerName}</span>}
                            </div>
                            <div className="phv-field">
                              <label htmlFor="ph-phone">Contact Number</label>
                              <input id="ph-phone" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} placeholder="+91 90000 00000" />
                              {errors.phone && <span className="phv-err">{errors.phone}</span>}
                            </div>
                          </div>

                          <div className="phv-form-row">
                            <div className="phv-field">
                              <label htmlFor="ph-email">Email Address</label>
                              <input id="ph-email" type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="you@example.com" />
                              {errors.email && <span className="phv-err">{errors.email}</span>}
                            </div>
                            <div className="phv-field">
                              <label htmlFor="ph-date">Preferred Shoot Date</label>
                              <input id="ph-date" type="date" value={form.preferredDate} onChange={e => setForm(f => ({ ...f, preferredDate: e.target.value }))} />
                              {errors.preferredDate && <span className="phv-err">{errors.preferredDate}</span>}
                            </div>
                          </div>

                          <div className="phv-form-row">
                            <div className="phv-field">
                              <label htmlFor="ph-svc">Photography Service</label>
                              <select id="ph-svc" value={form.service} onChange={e => setForm(f => ({ ...f, service: e.target.value }))}>
                                {services.map(s => <option key={s} value={s}>{s}</option>)}
                              </select>
                            </div>
                            <div className="phv-field">
                              <label htmlFor="ph-pkg">Package</label>
                              <select id="ph-pkg" value={form.pkg} onChange={e => setForm(f => ({ ...f, pkg: e.target.value }))}>
                                {packages.map(p => <option key={p.id} value={p.name}>{p.name} ({formatINR(p.price)})</option>)}
                              </select>
                            </div>
                          </div>

                          <div className="phv-field">
                            <label htmlFor="ph-loc">Location / Venue</label>
                            <input id="ph-loc" value={form.location} onChange={e => setForm(f => ({ ...f, location: e.target.value }))} placeholder="City, studio, or outdoor venue" />
                            {errors.location && <span className="phv-err">{errors.location}</span>}
                          </div>

                          <div className="phv-field">
                            <label htmlFor="ph-det">Event or Shoot Details</label>
                            <textarea id="ph-det" rows="3" value={form.details} onChange={e => setForm(f => ({ ...f, details: e.target.value }))} placeholder="Share mood, duration, or deliverables…" />
                            {errors.details && <span className="phv-err">{errors.details}</span>}
                          </div>

                          <button type="submit" className="phv-btn primary">Send Demo Booking <ArrowRight size={13} /></button>
                        </form>
                      )}
                    </div>

                    <div className="phv-panel">
                      <span className="phv-eyebrow">BEFORE SUBMITTING</span>
                      <h3>Demo Booking Notes</h3>
                      <ul style={{ margin: '4px 0', paddingLeft: 18, fontSize: 13, lineHeight: 1.8 }}>
                        <li>Client-side validation on name, phone, email, date, venue &amp; details.</li>
                        <li>Pre-fills your chosen package automatically from Packages.</li>
                        <li>Generates a local code (<code>#PH-XXXX</code>) with zero backend calls.</li>
                        <li>All ₹ prices shown are sample demo figures only.</li>
                      </ul>
                      <div className="phv-disclaimer"><Info size={12} style={{ verticalAlign: 'middle', marginRight: 5 }} />Frontend showcase only — no real booking or payment is made.</div>
                    </div>
                  </div>
                )}
              </main>

              <footer className="phv-site-footer">
                <span>© 2026 {brand} — Fictional Photography Studio Concept</span>
                <span>Sample INR (₹) rates • Lightbox &amp; Before/After Preview</span>
              </footer>
            </div>
          </div>
        </div>

        {/* Bottom Thumbnails */}
        <div className="phv-thumbs" role="tablist" aria-label="Studio website pages">
          {pages.map((p, idx) => (
            <button
              key={p.mode}
              type="button"
              role="tab"
              aria-selected={pageIdx === idx}
              className={`phv-thumb ${pageIdx === idx ? 'on' : ''}`}
              onClick={() => goPage(idx)}
            >
              <b>{String(idx + 1).padStart(2, '0')}</b> {p.label}
            </button>
          ))}
        </div>

        {/* Fullscreen Image Lightbox */}
        {lbIdx >= 0 && filteredGallery[lbIdx] && (
          <div className="phv-lb-bg" onClick={() => setLbIdx(-1)}>
            <div className="phv-lb-card" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true" aria-label={filteredGallery[lbIdx].title}>
              <div className="phv-lb-top">
                <div>
                  <span className="phv-eyebrow">{filteredGallery[lbIdx].cat} • {lbIdx + 1} / {filteredGallery.length} • {filteredGallery[lbIdx].note}</span>
                  <h2 className="phv-h2">{filteredGallery[lbIdx].title}</h2>
                </div>
                <button type="button" className="phv-btn" onClick={() => setLbIdx(-1)}><X size={14} /> Close</button>
              </div>
              <img className="phv-lb-img" src={getCafePhotoUrl(filteredGallery[lbIdx].image, 1280, 86)} alt={filteredGallery[lbIdx].title} onError={e => handleCafeImageError(e, filteredGallery[lbIdx].title)} />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <span style={{ fontSize: 12.5, color: 'var(--ph-muted)' }}>{filteredGallery[lbIdx].caption} ({filteredGallery[lbIdx].loc})</span>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button type="button" className="phv-btn" onClick={() => setLbIdx(i => (i - 1 + filteredGallery.length) % filteredGallery.length)}>
                    <ChevronLeft size={14} /> Prev
                  </button>
                  <button type="button" className="phv-btn primary" onClick={() => setLbIdx(i => (i + 1) % filteredGallery.length)}>
                    Next <ChevronRight size={14} />
                  </button>
                </div>
              </div>
              <div className="phv-lb-thumbs">
                {filteredGallery.map((g, idx) => (
                  <img
                    key={g.image}
                    src={getCafePhotoUrl(g.image, 180, 72)}
                    alt={g.title}
                    className={lbIdx === idx ? 'on' : ''}
                    onClick={() => setLbIdx(idx)}
                    onError={e => handleCafeImageError(e, g.title)}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {toast && <div className="phv-toast">{toast}</div>}
      </div>
    </div>
  )
}

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowRight, Calculator, CalendarCheck, Check, CheckCircle2, ChevronDown,
  ChevronLeft, ChevronRight, Clock, Info, MapPin, Maximize2, Menu, Minimize2,
  Quote, RotateCcw, Search, ShieldCheck, X, ZoomIn, ZoomOut,
} from 'lucide-react'
import { getCafePhotoUrl, handleCafeImageError } from '../data/cafeMedia.js'
import { formatINR } from '../utils/currency.js'
import '../styles/ServiceCompanyThemes.css'

const ZOOM_STEPS = [75, 90, 100, 110, 120]

export default function ServiceCompanyViewer({ concept, initialPage = 0, onClose }) {
  const {
    name, brand, theme, stripText, stripBadge, eyebrow, headline, tagline,
    ctaPrimary, ctaSecondary, heroNote, heroPhoto, services, packages,
    process, areas, testimonials, faqs, aboutCopy, pages,
  } = concept

  const [pageIdx, setPageIdx] = useState(initialPage)
  const [zoomIdx, setZoomIdx] = useState(2) // 100%
  const [isFs, setIsFs] = useState(false)
  const [mobMenu, setMobMenu] = useState(false)

  // Interactive discovery & modal state
  const [searchTerm, setSearchTerm] = useState('')
  const [catFilter, setCatFilter] = useState('all')
  const [sortBy, setSortBy] = useState('featured')
  const [activeSvc, setActiveSvc] = useState(null)
  const [selectedOption, setSelectedOption] = useState('')

  // Packages & Estimator
  const [selectedPkgId, setSelectedPkgId] = useState(packages[1]?.id || packages[0]?.id || '')
  const [estServiceId, setEstServiceId] = useState(services[0]?.id || '')
  const [estScale, setEstScale] = useState(2)
  const [estUrgency, setEstUrgency] = useState('standard')
  const [estAddOns, setEstAddOns] = useState({ checklist: true, weekend: false, followup: false })

  // FAQ Accordion
  const [openFaq, setOpenFaq] = useState(0)

  // Booking / Request a Service Form
  const [form, setForm] = useState({
    fullName: '', phone: '', email: '', serviceType: services[0]?.name || '',
    preferredDate: '', location: '', description: '',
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

  // Keyboard navigation
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        if (activeSvc) setActiveSvc(null)
        else onClose()
      } else if (!activeSvc && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) {
        if (e.key === 'ArrowLeft') prevPage()
        if (e.key === 'ArrowRight') nextPage()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [activeSvc, nextPage, onClose, prevPage])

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
    if (touchStartX.current === null || activeSvc) return
    const dx = e.changedTouches[0].clientX - touchStartX.current
    if (Math.abs(dx) > 60) {
      if (dx < 0) nextPage()
      else prevPage()
    }
    touchStartX.current = null
  }

  // Filtered & sorted services
  const categories = useMemo(
    () => ['all', ...Array.from(new Set(services.map(s => s.category)))],
    [services]
  )
  const filteredServices = useMemo(() => {
    const q = searchTerm.trim().toLowerCase()
    const list = services.filter(s => {
      const catOk = catFilter === 'all' || s.category === catFilter
      const qOk = !q || s.name.toLowerCase().includes(q) || s.desc.toLowerCase().includes(q) || s.category.toLowerCase().includes(q)
      return catOk && qOk
    })
    if (sortBy === 'low') return [...list].sort((a, b) => a.price - b.price)
    if (sortBy === 'high') return [...list].sort((a, b) => b.price - a.price)
    return list
  }, [services, searchTerm, catFilter, sortBy])

  // Estimator live math (plain numeric INR)
  const estService = services.find(s => s.id === estServiceId) || services[0]
  const estBase = estService.price * (0.65 + estScale * 0.35)
  const estUrgencyFee = estUrgency === 'priority' ? Math.round(estBase * 0.2) : 0
  const estAddOnFee =
    (estAddOns.checklist ? 350 : 0) +
    (estAddOns.weekend ? 500 : 0) +
    (estAddOns.followup ? 650 : 0)
  const estTotal = Math.round((estBase + estUrgencyFee + estAddOnFee) / 10) * 10

  const openServiceModal = (svc) => {
    setActiveSvc(svc)
    setSelectedOption(svc.options?.[0] || '')
  }

  const requestSpecificService = (svcName) => {
    setForm(prev => ({ ...prev, serviceType: svcName }))
    setActiveSvc(null)
    goMode('book')
    flashToast(`Selected "${svcName}" for demo request`)
  }

  const handleSelectPackage = (pkg) => {
    setSelectedPkgId(pkg.id)
    setForm(prev => ({ ...prev, serviceType: `${pkg.name} Package` }))
    flashToast(`Selected ${pkg.name} (${formatINR(pkg.price)}) — demo`)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const nextErr = {}
    if (!form.fullName.trim()) nextErr.fullName = 'Please enter your name.'
    if (!/^[0-9+\-\s]{7,16}$/.test(form.phone.trim())) nextErr.phone = 'Enter a valid phone number.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) nextErr.email = 'Enter a valid email address.'
    if (!form.preferredDate) nextErr.preferredDate = 'Choose a preferred date.'
    if (!form.location.trim()) nextErr.location = 'Enter your city or area.'
    if (form.description.trim().length < 10) nextErr.description = 'Add a short note (at least 10 characters).'
    setErrors(nextErr)
    if (Object.keys(nextErr).length > 0) return

    const refId = `SC-${Math.floor(1000 + Math.random() * 9000)}`
    setConfirmation({ refId, ...form })
    flashToast(`Demo confirmation ${refId} generated`)
  }

  const renderServiceCard = (svc) => (
    <article key={svc.id} className="scv-card">
      <div className="scv-card-media" onClick={() => openServiceModal(svc)}>
        <img src={getCafePhotoUrl(svc.image, 620, 80)} alt={svc.name} loading="lazy" onError={e => handleCafeImageError(e, svc.name)} />
        <span className="scv-card-badge">{svc.badge}</span>
      </div>
      <div className="scv-card-body">
        <span className="scv-card-type">{svc.category} • {svc.duration}</span>
        <h3>{svc.name}</h3>
        <p className="scv-card-desc">{svc.desc}</p>
        <div className="scv-card-foot">
          <div className="scv-price">
            <strong>{formatINR(svc.price)}</strong>
            <small>Sample starting ₹</small>
          </div>
          <button type="button" className="scv-btn primary" onClick={() => openServiceModal(svc)}>
            Details <ArrowRight size={12} />
          </button>
        </div>
      </div>
    </article>
  )

  return (
    <div className="scv-overlay" role="dialog" aria-modal="true" aria-label={`${name} website presentation`}>
      <div ref={shellRef} className={`scv-shell scv-theme-${theme}`}>
        {/* Viewer Toolbar */}
        <div className="scv-bar">
          <div className="scv-bar-left">
            <strong>{brand}</strong>
            <span>{currentPage.label} — {currentPage.note}</span>
            <em className="scv-demo-tag">DEMO PREVIEW</em>
          </div>

          <div className="scv-bar-mid">
            <button type="button" className="scv-icon-btn" onClick={prevPage} disabled={pageIdx === 0} aria-label="Previous page">
              <ChevronLeft size={14} />
            </button>
            <span className="scv-counter">{pageIdx + 1} / {pages.length}</span>
            <button type="button" className="scv-icon-btn" onClick={nextPage} disabled={pageIdx === pages.length - 1} aria-label="Next page">
              <ChevronRight size={14} />
            </button>
          </div>

          <div className="scv-bar-right">
            <button type="button" className="scv-icon-btn" onClick={() => setZoomIdx(i => Math.max(0, i - 1))} aria-label="Zoom out"><ZoomOut size={13} /></button>
            <button type="button" className="scv-icon-btn" onClick={() => setZoomIdx(2)} aria-label="Reset zoom">{zoom}%</button>
            <button type="button" className="scv-icon-btn" onClick={() => setZoomIdx(i => Math.min(ZOOM_STEPS.length - 1, i + 1))} aria-label="Zoom in"><ZoomIn size={13} /></button>
            <button type="button" className="scv-icon-btn" onClick={toggleFullscreen} aria-label="Toggle fullscreen">
              {isFs ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
            </button>
            <button type="button" className="scv-icon-btn scv-close" onClick={onClose} aria-label="Close viewer">
              <X size={14} /> Close
            </button>
          </div>
        </div>

        {/* Presentation Stage */}
        <div className="scv-stage" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
          {pageIdx > 0 && (
            <button type="button" className="scv-side-nav scv-side-prev" onClick={prevPage} aria-label="Previous slide">
              <ChevronLeft size={20} />
            </button>
          )}
          {pageIdx < pages.length - 1 && (
            <button type="button" className="scv-side-nav scv-side-next" onClick={nextPage} aria-label="Next slide">
              <ChevronRight size={20} />
            </button>
          )}

          <div ref={scrollRef} className="scv-scroll">
            <div className="scv-canvas" style={{ transform: zoom === 100 ? undefined : `scale(${zoom / 100})` }}>
              {/* Inner Website Strip */}
              <div className="scv-site-strip">
                <span><ShieldCheck size={12} style={{ verticalAlign: 'middle', marginRight: 5 }} />{stripText}</span>
                <span>{stripBadge}</span>
              </div>

              {/* Inner Website Sticky Navigation */}
              <nav className="scv-site-nav" aria-label={`${brand} navigation`}>
                <button type="button" className="scv-site-brand" onClick={() => goMode('home')}>
                  <i />{brand}
                </button>

                <div className={`scv-site-links ${mobMenu ? 'open' : ''}`}>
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
                  <button type="button" className="scv-pill-btn" onClick={() => goMode('book')}>{ctaPrimary}</button>
                  <button type="button" className="scv-mob-toggle" onClick={() => setMobMenu(v => !v)} aria-label="Toggle site menu">
                    {mobMenu ? <X size={16} /> : <Menu size={16} />}
                  </button>
                </div>
              </nav>

              {/* Inner Website Page Body */}
              <main className="scv-body">
                {currentPage.mode === 'home' && (
                  <>
                    {concept.heroStyle === 'full' ? (
                      <section className="scv-hero-full">
                        <img src={getCafePhotoUrl(heroPhoto, 1180, 82)} alt={brand} onError={e => handleCafeImageError(e, brand)} />
                        <div className="scv-hero-scrim" />
                        <div className="scv-hero-full-copy">
                          <span className="scv-eyebrow" style={{ color: '#fff' }}>{eyebrow}</span>
                          <h1>{headline.join(' ')}</h1>
                          <p>{tagline}</p>
                          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                            <button type="button" className="scv-btn primary" onClick={() => goMode('book')}>{ctaPrimary}</button>
                            <button type="button" className="scv-btn light" onClick={() => goMode('estimator')}>{ctaSecondary}</button>
                          </div>
                        </div>
                      </section>
                    ) : (
                      <section className="scv-hero-split">
                        <div>
                          <span className="scv-eyebrow">{eyebrow}</span>
                          <h1>{headline.join(' ')}</h1>
                          <p>{tagline}</p>
                          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                            <button type="button" className="scv-btn primary" onClick={() => goMode('book')}>{ctaPrimary}</button>
                            <button type="button" className="scv-btn" onClick={() => goMode('estimator')}>{ctaSecondary}</button>
                          </div>
                        </div>
                        <div className="scv-hero-split-img">
                          <img src={getCafePhotoUrl(heroPhoto, 900, 82)} alt={brand} onError={e => handleCafeImageError(e, brand)} />
                          <span>{heroNote}</span>
                        </div>
                      </section>
                    )}

                    <section>
                      <div className="scv-section-head" style={{ marginBottom: 14 }}>
                        <div>
                          <span className="scv-eyebrow">FEATURED SERVICES</span>
                          <h2 className="scv-h2">Transparent Starting Rates</h2>
                        </div>
                        <button type="button" className="scv-btn" onClick={() => goMode('services')}>
                          Explore All {services.length} <ArrowRight size={13} />
                        </button>
                      </div>
                      <div className="scv-grid">{services.slice(0, 3).map(renderServiceCard)}</div>
                    </section>

                    <div className="scv-three-col">
                      {process.slice(0, 3).map(p => (
                        <div key={p.step} className="scv-panel">
                          <span className="scv-eyebrow">STEP {p.step}</span>
                          <h3>{p.title}</h3>
                          <p className="scv-sub" style={{ margin: 0 }}>{p.desc}</p>
                        </div>
                      ))}
                    </div>
                  </>
                )}

                {currentPage.mode === 'services' && (
                  <>
                    <div className="scv-section-head">
                      <div>
                        <span className="scv-eyebrow">SERVICE CATALOGUE</span>
                        <h2 className="scv-h2">Explore All {services.length} {brand} Services</h2>
                        <p className="scv-sub">Search, filter by category, or sort by sample ₹ pricing. Click any card for full details and options.</p>
                      </div>
                    </div>

                    <div className="scv-filter-bar">
                      <div className="scv-input-wrap">
                        <Search size={14} />
                        <input
                          type="text"
                          value={searchTerm}
                          onChange={e => setSearchTerm(e.target.value)}
                          placeholder="Search services, tasks, or categories…"
                          aria-label="Search services"
                        />
                        {searchTerm && (
                          <button type="button" onClick={() => setSearchTerm('')} style={{ border: 0, background: 'transparent', color: 'inherit', cursor: 'pointer' }} aria-label="Clear search">
                            <X size={13} />
                          </button>
                        )}
                      </div>

                      <select className="scv-select" value={catFilter} onChange={e => setCatFilter(e.target.value)} aria-label="Filter category">
                        {categories.map(c => (
                          <option key={c} value={c}>{c === 'all' ? 'All Categories' : c}</option>
                        ))}
                      </select>

                      <select className="scv-select" value={sortBy} onChange={e => setSortBy(e.target.value)} aria-label="Sort services">
                        <option value="featured">Sort: Featured</option>
                        <option value="low">Price: Low to High</option>
                        <option value="high">Price: High to Low</option>
                      </select>
                    </div>

                    {filteredServices.length > 0 ? (
                      <div className="scv-grid">{filteredServices.map(renderServiceCard)}</div>
                    ) : (
                      <div className="scv-panel" style={{ alignItems: 'center', textAlign: 'center' }}>
                        <h3>No matching services</h3>
                        <p className="scv-sub">Try clearing your search or choosing another category.</p>
                        <button type="button" className="scv-btn" onClick={() => { setSearchTerm(''); setCatFilter('all') }}>
                          <RotateCcw size={13} /> Reset Filters
                        </button>
                      </div>
                    )}
                  </>
                )}

                {currentPage.mode === 'packages' && (
                  <>
                    <div className="scv-section-head">
                      <div>
                        <span className="scv-eyebrow">SERVICE PACKAGES</span>
                        <h2 className="scv-h2">Compare Demo Care Plans</h2>
                        <p className="scv-sub">Select a package to pre-fill your sample booking request. All ₹ figures are illustrative.</p>
                      </div>
                    </div>
                    <div className="scv-three-col">
                      {packages.map(pkg => {
                        const isSel = selectedPkgId === pkg.id
                        return (
                          <div
                            key={pkg.id}
                            className="scv-panel"
                            style={isSel || pkg.featured ? { borderColor: 'var(--sc-accent)', boxShadow: '0 0 0 1px var(--sc-accent)' } : undefined}
                          >
                            <span className="scv-eyebrow">{pkg.featured ? 'RECOMMENDED DEMO' : 'STANDARD TIER'}</span>
                            <h3>{pkg.name}</h3>
                            <div className="scv-est-big">{formatINR(pkg.price)}</div>
                            <span style={{ fontSize: 11, color: 'var(--sc-muted)' }}>{pkg.cadence} • sample estimate</span>
                            <p className="scv-sub" style={{ margin: 0 }}>{pkg.desc}</p>
                            <ul style={{ margin: '6px 0', paddingLeft: 16, fontSize: 12.5, lineHeight: 1.75 }}>
                              {pkg.items.map(it => <li key={it}>{it}</li>)}
                            </ul>
                            <button type="button" className={`scv-btn ${isSel ? 'primary' : ''}`} onClick={() => handleSelectPackage(pkg)}>
                              {isSel ? <><Check size={13} /> Selected</> : 'Select Package'}
                            </button>
                            {isSel && (
                              <button type="button" className="scv-btn primary" onClick={() => goMode('book')}>
                                Continue to Request Form <ArrowRight size={13} />
                              </button>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  </>
                )}

                {currentPage.mode === 'estimator' && (
                  <>
                    <div className="scv-section-head">
                      <div>
                        <span className="scv-eyebrow"><Calculator size={12} /> INTERACTIVE PRICE ESTIMATOR</span>
                        <h2 className="scv-h2">Estimate Your Sample Cost (₹)</h2>
                        <p className="scv-sub">Adjust service scope, schedule priority, and add-ons to preview an instant frontend calculation.</p>
                      </div>
                    </div>

                    <div className="scv-two-col">
                      <div className="scv-panel">
                        <div className="scv-field">
                          <label htmlFor="scv-est-svc">Service</label>
                          <select id="scv-est-svc" value={estServiceId} onChange={e => setEstServiceId(e.target.value)}>
                            {services.map(s => <option key={s.id} value={s.id}>{s.name} (from {formatINR(s.price)})</option>)}
                          </select>
                        </div>

                        <div className="scv-field">
                          <label htmlFor="scv-est-scale">Scope / Unit Scale: <strong>{estScale}x</strong></label>
                          <input id="scv-est-scale" className="scv-range" type="range" min="1" max="5" step="1" value={estScale} onChange={e => setEstScale(Number(e.target.value))} />
                        </div>

                        <div className="scv-field">
                          <label>Visit Priority</label>
                          <div style={{ display: 'flex', gap: 8 }}>
                            <button type="button" className={`scv-btn ${estUrgency === 'standard' ? 'primary' : ''}`} onClick={() => setEstUrgency('standard')}>Standard Slot</button>
                            <button type="button" className={`scv-btn ${estUrgency === 'priority' ? 'primary' : ''}`} onClick={() => setEstUrgency('priority')}>Priority (+20%)</button>
                          </div>
                        </div>

                        <div className="scv-field">
                          <label>Optional Add-Ons (Sample)</label>
                          <div style={{ display: 'grid', gap: 6, fontSize: 12.5 }}>
                            <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                              <input type="checkbox" checked={estAddOns.checklist} onChange={e => setEstAddOns(a => ({ ...a, checklist: e.target.checked }))} />
                              Detailed Inspection Checklist (+{formatINR(350)})
                            </label>
                            <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                              <input type="checkbox" checked={estAddOns.weekend} onChange={e => setEstAddOns(a => ({ ...a, weekend: e.target.checked }))} />
                              Weekend / After-Hours Slot (+{formatINR(500)})
                            </label>
                            <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                              <input type="checkbox" checked={estAddOns.followup} onChange={e => setEstAddOns(a => ({ ...a, followup: e.target.checked }))} />
                              30-Day Follow-Up Check (+{formatINR(650)})
                            </label>
                          </div>
                        </div>
                      </div>

                      <div className="scv-panel" style={{ justifyContent: 'space-between' }}>
                        <div>
                          <span className="scv-eyebrow">ILLUSTRATIVE ESTIMATE</span>
                          <div className="scv-est-big" style={{ marginTop: 8 }}>{formatINR(estTotal)}</div>
                          <p className="scv-sub">Estimated range: {formatINR(Math.round(estTotal * 0.9))} – {formatINR(Math.round(estTotal * 1.12))}</p>
                          <div style={{ marginTop: 14, display: 'grid', gap: 6, fontSize: 12.5, borderTop: '1px solid var(--sc-line)', paddingTop: 12 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Base scope ({estScale}x)</span><strong>{formatINR(Math.round(estBase))}</strong></div>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Priority adjustment</span><strong>{formatINR(estUrgencyFee)}</strong></div>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Selected add-ons</span><strong>{formatINR(estAddOnFee)}</strong></div>
                          </div>
                        </div>

                        <div style={{ display: 'grid', gap: 8 }}>
                          <div className="scv-disclaimer"><Info size={12} style={{ verticalAlign: 'middle', marginRight: 5 }} />Sample estimate only — not a binding quote or invoice.</div>
                          <button type="button" className="scv-btn primary" onClick={() => requestSpecificService(`${estService.name} (~${formatINR(estTotal)} demo)`)}>
                            Carry Estimate to Booking Form <ArrowRight size={13} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </>
                )}

                {currentPage.mode === 'process' && (
                  <>
                    <div className="scv-section-head">
                      <div>
                        <span className="scv-eyebrow">HOW WE WORK</span>
                        <h2 className="scv-h2">Four Clear Steps From Brief to Finish</h2>
                      </div>
                    </div>
                    <div className="scv-four-col">
                      {process.map(p => (
                        <div key={p.step} className="scv-panel">
                          <span className="scv-eyebrow">STEP {p.step}</span>
                          <h3>{p.title}</h3>
                          <p className="scv-sub" style={{ margin: 0 }}>{p.desc}</p>
                        </div>
                      ))}
                    </div>
                  </>
                )}

                {currentPage.mode === 'areas' && (
                  <>
                    <div className="scv-section-head">
                      <div>
                        <span className="scv-eyebrow"><MapPin size={12} /> SERVICE AREAS</span>
                        <h2 className="scv-h2">Sample Coverage &amp; Scheduling Windows</h2>
                      </div>
                    </div>
                    <div className="scv-two-col">
                      {areas.map(a => (
                        <div key={a.zone} className="scv-panel">
                          <span className="scv-eyebrow">{a.window}</span>
                          <h3>{a.zone}</h3>
                          <p className="scv-sub" style={{ margin: 0 }}>{a.hubs}</p>
                        </div>
                      ))}
                    </div>
                  </>
                )}

                {currentPage.mode === 'testimonials' && (
                  <>
                    <div className="scv-section-head">
                      <div>
                        <span className="scv-eyebrow"><Quote size={12} /> SAMPLE FEEDBACK</span>
                        <h2 className="scv-h2">Illustrative Client Reflections</h2>
                      </div>
                    </div>
                    <div className="scv-three-col">
                      {testimonials.map(t => (
                        <div key={t.name} className="scv-panel">
                          <p style={{ fontSize: 13.5, lineHeight: 1.65, margin: 0 }}>“{t.quote}”</p>
                          <div style={{ marginTop: 8, paddingTop: 8, borderTop: '1px solid var(--sc-line)' }}>
                            <strong style={{ display: 'block', fontSize: 13 }}>{t.name}</strong>
                            <span style={{ fontSize: 11, color: 'var(--sc-muted)' }}>{t.role}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="scv-disclaimer">Note: Testimonials above are fictional placeholder copy written strictly for portfolio demonstration.</div>
                  </>
                )}

                {currentPage.mode === 'faq' && (
                  <>
                    <div className="scv-section-head">
                      <div>
                        <span className="scv-eyebrow">FAQ</span>
                        <h2 className="scv-h2">Frequently Asked Questions</h2>
                      </div>
                    </div>
                    <div className="scv-faq-list">
                      {faqs.map((item, idx) => {
                        const isOpen = openFaq === idx
                        return (
                          <div key={item.q} className="scv-faq-item">
                            <button type="button" className="scv-faq-q" aria-expanded={isOpen} onClick={() => setOpenFaq(isOpen ? -1 : idx)}>
                              <span>{item.q}</span>
                              <ChevronDown size={16} style={{ transform: isOpen ? 'rotate(180deg)' : undefined, transition: 'transform 0.18s', flex: 'none' }} />
                            </button>
                            {isOpen && <div className="scv-faq-a">{item.a}</div>}
                          </div>
                        )
                      })}
                    </div>
                  </>
                )}

                {currentPage.mode === 'about' && (
                  <div className="scv-two-col">
                    <div className="scv-panel">
                      <span className="scv-eyebrow">ABOUT {brand.toUpperCase()}</span>
                      <h2 className="scv-h2" style={{ marginTop: 0 }}>{name}</h2>
                      <p className="scv-sub">{aboutCopy}</p>
                      <div className="scv-disclaimer">Fictional showcase brand created for WebStudio. No real licences, certifications, or live operations are represented.</div>
                    </div>
                    <div className="scv-panel" style={{ padding: 0, overflow: 'hidden' }}>
                      <img src={getCafePhotoUrl(services[1]?.image || heroPhoto, 800, 82)} alt={brand} style={{ width: '100%', height: '100%', minHeight: 240, objectFit: 'cover', display: 'block' }} onError={e => handleCafeImageError(e, brand)} />
                    </div>
                  </div>
                )}

                {currentPage.mode === 'book' && (
                  <div className="scv-two-col">
                    <div className="scv-panel">
                      <span className="scv-eyebrow"><CalendarCheck size={12} /> REQUEST A SERVICE (DEMO)</span>
                      <h2 className="scv-h2" style={{ marginTop: 0 }}>Book an Appointment</h2>
                      <p className="scv-sub">Fill out the fields below to test full client-side validation and receive a sample confirmation ID.</p>

                      {confirmation ? (
                        <div className="scv-confirm">
                          <strong><CheckCircle2 size={15} /> Demo Request Recorded — {confirmation.refId}</strong>
                          <p style={{ margin: '6px 0' }}>
                            Thanks, <b>{confirmation.fullName}</b>. We simulated a request for <b>{confirmation.serviceType}</b> on <b>{confirmation.preferredDate}</b> at <b>{confirmation.location}</b>.
                          </p>
                          <p style={{ margin: '6px 0 12px', fontSize: 11.5, opacity: 0.85 }}>
                            Frontend demo confirmation only — no real appointment has been booked and no payment was processed.
                          </p>
                          <button type="button" className="scv-btn" onClick={() => setConfirmation(null)}>Submit Another Demo Request</button>
                        </div>
                      ) : (
                        <form className="scv-form" onSubmit={handleSubmit} noValidate>
                          <div className="scv-form-row">
                            <div className="scv-field">
                              <label htmlFor="sc-name">Full Name</label>
                              <input id="sc-name" value={form.fullName} onChange={e => setForm(f => ({ ...f, fullName: e.target.value }))} placeholder="Your name" />
                              {errors.fullName && <span className="scv-err">{errors.fullName}</span>}
                            </div>
                            <div className="scv-field">
                              <label htmlFor="sc-phone">Phone Number</label>
                              <input id="sc-phone" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} placeholder="+91 90000 00000" />
                              {errors.phone && <span className="scv-err">{errors.phone}</span>}
                            </div>
                          </div>

                          <div className="scv-form-row">
                            <div className="scv-field">
                              <label htmlFor="sc-email">Email Address</label>
                              <input id="sc-email" type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="you@example.com" />
                              {errors.email && <span className="scv-err">{errors.email}</span>}
                            </div>
                            <div className="scv-field">
                              <label htmlFor="sc-date">Preferred Date</label>
                              <input id="sc-date" type="date" value={form.preferredDate} onChange={e => setForm(f => ({ ...f, preferredDate: e.target.value }))} />
                              {errors.preferredDate && <span className="scv-err">{errors.preferredDate}</span>}
                            </div>
                          </div>

                          <div className="scv-form-row">
                            <div className="scv-field">
                              <label htmlFor="sc-type">Service / Package</label>
                              <select id="sc-type" value={form.serviceType} onChange={e => setForm(f => ({ ...f, serviceType: e.target.value }))}>
                                {services.map(s => <option key={s.id} value={s.name}>{s.name} ({formatINR(s.price)})</option>)}
                                {packages.map(p => <option key={p.id} value={`${p.name} Package`}>{p.name} Package ({formatINR(p.price)})</option>)}
                                {form.serviceType && !services.some(s => s.name === form.serviceType) && !packages.some(p => `${p.name} Package` === form.serviceType) && (
                                  <option value={form.serviceType}>{form.serviceType}</option>
                                )}
                              </select>
                            </div>
                            <div className="scv-field">
                              <label htmlFor="sc-loc">City / Area</label>
                              <input id="sc-loc" value={form.location} onChange={e => setForm(f => ({ ...f, location: e.target.value }))} placeholder="Area, city" />
                              {errors.location && <span className="scv-err">{errors.location}</span>}
                            </div>
                          </div>

                          <div className="scv-field">
                            <label htmlFor="sc-desc">Task Description</label>
                            <textarea id="sc-desc" rows="3" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Briefly describe what you need help with…" />
                            {errors.description && <span className="scv-err">{errors.description}</span>}
                          </div>

                          <button type="submit" className="scv-btn primary">Confirm Demo Request <ArrowRight size={13} /></button>
                        </form>
                      )}
                    </div>

                    <div className="scv-panel">
                      <span className="scv-eyebrow">BEFORE YOU SUBMIT</span>
                      <h3>Demo Booking Highlights</h3>
                      <ul style={{ margin: '4px 0', paddingLeft: 18, fontSize: 13, lineHeight: 1.8 }}>
                        <li>Client-side validation on name, phone, email, date, location, and description.</li>
                        <li>Generates an instant demo code (<code>#SC-XXXX</code>) with zero network calls.</li>
                        <li>All ₹ prices shown are illustrative demo figures only.</li>
                        <li>Pre-fills automatically from the Price Estimator or Packages view.</li>
                      </ul>
                      <div className="scv-disclaimer">Note: This is a WebStudio frontend design showcase. No real booking or payment is made.</div>
                    </div>
                  </div>
                )}
              </main>

              {/* Inner Website Footer */}
              <footer className="scv-site-footer">
                <span>© 2026 {brand} — Sample Service Company Concept (Demo)</span>
                <span>Prices in INR (₹) • Frontend Simulation Only</span>
              </footer>
            </div>
          </div>
        </div>

        {/* Bottom Page Thumbnails */}
        <div className="scv-thumbs" role="tablist" aria-label="Website pages">
          {pages.map((p, idx) => (
            <button
              key={p.mode}
              type="button"
              role="tab"
              aria-selected={pageIdx === idx}
              className={`scv-thumb ${pageIdx === idx ? 'on' : ''}`}
              onClick={() => goPage(idx)}
            >
              <b>{String(idx + 1).padStart(2, '0')}</b> {p.label}
            </button>
          ))}
        </div>

        {/* Service Detail Modal */}
        {activeSvc && (
          <div className="scv-modal-bg" onClick={() => setActiveSvc(null)}>
            <div className="scv-modal" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true" aria-label={activeSvc.name}>
              <div className="scv-modal-top">
                <div>
                  <span className="scv-eyebrow">{activeSvc.category} • {activeSvc.badge}</span>
                  <h2 className="scv-h2">{activeSvc.name}</h2>
                </div>
                <button type="button" className="scv-btn" onClick={() => setActiveSvc(null)} aria-label="Close service details">
                  <X size={14} /> Close
                </button>
              </div>

              <div className="scv-modal-grid">
                <img className="scv-modal-img" src={getCafePhotoUrl(activeSvc.image, 900, 82)} alt={activeSvc.name} onError={e => handleCafeImageError(e, activeSvc.name)} />
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.6 }}>{activeSvc.desc}</p>
                  <div style={{ display: 'flex', gap: 14, alignItems: 'center', flexWrap: 'wrap' }}>
                    <div>
                      <strong style={{ fontSize: 24, display: 'block' }}>{formatINR(activeSvc.price)}</strong>
                      <small style={{ color: 'var(--sc-muted)', fontSize: 11 }}>Sample starting rate</small>
                    </div>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 12, color: 'var(--sc-muted)' }}>
                      <Clock size={13} /> {activeSvc.duration}
                    </span>
                  </div>

                  <div>
                    <strong style={{ fontSize: 11.5, display: 'block', marginBottom: 6, color: 'var(--sc-muted)' }}>Key Highlights</strong>
                    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12.5, lineHeight: 1.7 }}>
                      {activeSvc.benefits.map(b => <li key={b}>{b}</li>)}
                    </ul>
                  </div>

                  <div>
                    <strong style={{ fontSize: 11.5, display: 'block', marginBottom: 6, color: 'var(--sc-muted)' }}>Sample Options</strong>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      {activeSvc.options.map(opt => (
                        <button
                          key={opt}
                          type="button"
                          className={`scv-btn ${selectedOption === opt ? 'primary' : ''}`}
                          onClick={() => setSelectedOption(opt)}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button type="button" className="scv-btn primary" onClick={() => requestSpecificService(`${activeSvc.name}${selectedOption ? ` — ${selectedOption}` : ''}`)}>
                    Request This Service <ArrowRight size={13} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {toast && <div className="scv-toast">{toast}</div>}
      </div>
    </div>
  )
}

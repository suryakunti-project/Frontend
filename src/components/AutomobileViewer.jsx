import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Calculator, Calendar, Check, ChevronLeft, ChevronRight, Heart, Mail, MapPin,
  Maximize2, Menu, Minimize2, Phone, RotateCcw, Search, Send, Sparkles, X,
  ZoomIn, ZoomOut,
} from 'lucide-react'
import { getCafePhotoUrl, handleCafeImageError } from '../data/cafeMedia.js'
import { formatINR } from '../utils/currency.js'
import '../styles/AutomobileThemes.css'

const VIEW_ANGLES = [
  { label: 'Exterior Profile', pos: 'center center', scale: 1 },
  { label: 'Cockpit & Trim Crop', pos: '35% 38%', scale: 1.48 },
  { label: 'Wheel & Detail Crop', pos: '72% 76%', scale: 1.56 },
]

export default function AutomobileViewer({ design, initialPageIndex = 0, onClose }) {
  const [pageIdx, setPageIdx] = useState(
    Math.min(Math.max(0, initialPageIndex), Math.max(0, design.pages.length - 1))
  )
  const [zoom, setZoom] = useState(1)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  // Search & filter state
  const [query, setQuery] = useState('')
  const [catFilter, setCatFilter] = useState('All')
  const [priceCap, setPriceCap] = useState('all')
  const [sortBy, setSortBy] = useState('featured')

  // Wishlist & comparison list (max 3)
  const [wishlist, setWishlist] = useState(() => [design.vehicles[0]?.id].filter(Boolean))
  const [compareIds, setCompareIds] = useState(() => design.vehicles.slice(0, 3).map(v => v.id))

  // Vehicle Detail modal
  const [detailVehicle, setDetailVehicle] = useState(null)
  const [angleIdx, setAngleIdx] = useState(0)
  const [selectedColor, setSelectedColor] = useState('')

  // EMI Calculator demo state
  const defaultPrincipal = design.vehicles[0]?.price || 1500000
  const [emiPrice, setEmiPrice] = useState(defaultPrincipal)
  const [downPct, setDownPct] = useState(20)
  const [ratePct, setRatePct] = useState(9.2)
  const [tenureYears, setTenureYears] = useState(5)

  // Test Drive & Contact form validation demo
  const [driveForm, setDriveForm] = useState({ name: '', phone: '', vehicle: design.vehicles[0]?.name || '', date: '2026-12-30', slot: '11:00 AM' })
  const [driveConfirm, setDriveConfirm] = useState(null)
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' })
  const [contactErrors, setContactErrors] = useState({})
  const [contactConfirm, setContactConfirm] = useState(null)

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
        if (detailVehicle) { setDetailVehicle(null); return }
        onClose()
      } else if (!detailVehicle && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) {
        if (e.key === 'ArrowRight') goPage(pageIdx + 1)
        else if (e.key === 'ArrowLeft') goPage(pageIdx - 1)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [detailVehicle, goPage, onClose, pageIdx])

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
    swipeRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }
  }
  const onTouchEnd = e => {
    if (swipeRef.current.x === null || detailVehicle) return
    const dx = e.changedTouches[0].clientX - swipeRef.current.x
    const dy = e.changedTouches[0].clientY - swipeRef.current.y
    swipeRef.current = { x: null, y: null }
    if (Math.abs(dx) > 58 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      goPage(dx < 0 ? pageIdx + 1 : pageIdx - 1)
    }
  }

  const toggleWish = id => {
    setWishlist(prev => {
      const has = prev.includes(id)
      showToast(has ? 'Removed from wishlist' : 'Saved to wishlist (demo)')
      return has ? prev.filter(x => x !== id) : [...prev, id]
    })
  }

  const toggleCompare = id => {
    setCompareIds(prev => {
      if (prev.includes(id)) return prev.filter(x => x !== id)
      if (prev.length >= 3) {
        showToast('Compare supports up to 3 vehicles')
        return prev
      }
      showToast('Added to comparison table')
      return [...prev, id]
    })
  }

  const openDetails = v => {
    setDetailVehicle(v)
    setAngleIdx(0)
    setSelectedColor(v.colors[0]?.name || '')
    setDriveForm(f => ({ ...f, vehicle: v.name }))
  }

  const categories = useMemo(() => ['All', ...new Set(design.vehicles.map(v => v.category))], [design.vehicles])

  const filteredVehicles = useMemo(() => {
    let list = [...design.vehicles]
    if (catFilter !== 'All') list = list.filter(v => v.category === catFilter)
    if (priceCap !== 'all') list = list.filter(v => v.price <= Number(priceCap))
    if (query.trim()) {
      const q = query.trim().toLowerCase()
      list = list.filter(v =>
        v.name.toLowerCase().includes(q) ||
        v.brand.toLowerCase().includes(q) ||
        v.category.toLowerCase().includes(q) ||
        v.fuel.toLowerCase().includes(q)
      )
    }
    if (sortBy === 'price-asc') list.sort((a, b) => a.price - b.price)
    else if (sortBy === 'price-desc') list.sort((a, b) => b.price - a.price)
    else if (sortBy === 'name-asc') list.sort((a, b) => a.name.localeCompare(b.name))
    else list.sort((a, b) => Number(b.featured) - Number(a.featured))
    return list
  }, [catFilter, design.vehicles, priceCap, query, sortBy])

  const emiCalc = useMemo(() => {
    const down = Math.round(emiPrice * (downPct / 100))
    const loan = Math.max(0, emiPrice - down)
    const r = ratePct / 12 / 100
    const n = tenureYears * 12
    const emi = r > 0 ? Math.round((loan * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1)) : Math.round(loan / n)
    const totalPay = emi * n
    return { down, loan, emi, totalInterest: Math.max(0, totalPay - loan), totalPay }
  }, [downPct, emiPrice, ratePct, tenureYears])

  const compareVehicles = useMemo(() => design.vehicles.filter(v => compareIds.includes(v.id)), [compareIds, design.vehicles])
  const wishVehicles = useMemo(() => design.vehicles.filter(v => wishlist.includes(v.id)), [design.vehicles, wishlist])
  const currentPage = design.pages[pageIdx]

  const renderVehicleCard = v => {
    const saved = wishlist.includes(v.id)
    const compared = compareIds.includes(v.id)
    return (
      <article className="amv-card" key={v.id}>
        <div className="amv-card-media" onClick={() => openDetails(v)}>
          <img src={getCafePhotoUrl(v.image, 620, 82)} alt={v.name} loading="lazy" onError={e => handleCafeImageError(e, v.name)} />
          <span className="amv-card-badge">{v.badge}</span>
          <button
            type="button"
            className={`amv-wish-btn ${saved ? 'saved' : ''}`}
            onClick={e => { e.stopPropagation(); toggleWish(v.id) }}
            aria-label={saved ? `Remove ${v.name} from wishlist` : `Save ${v.name}`}
          >
            <Heart size={14} fill={saved ? 'currentColor' : 'none'} />
          </button>
        </div>

        <div className="amv-card-body">
          <span className="amv-card-type">{v.category} · {v.brand}</span>
          <h3>{v.name}</h3>
          <div className="amv-specs">
            <i>{v.fuel}</i>
            <i>{v.transmission}</i>
            <i>{v.mileage}</i>
          </div>
          <div className="amv-swatch-row">
            {v.colors.map(c => <span className="amv-swatch" key={c.name} style={{ background: c.hex }} title={c.name} />)}
          </div>
          <div className="amv-card-foot">
            <div className="amv-price">
              <strong>{formatINR(v.price)}</strong>
              <small>Sample ex-showroom</small>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <button type="button" className={`amv-btn ${compared ? 'primary' : ''}`} style={{ padding: '6px 9px', fontSize: 11 }} onClick={() => toggleCompare(v.id)}>
                {compared ? '✓ Cmp' : 'Compare'}
              </button>
              <button type="button" className="amv-btn primary" style={{ padding: '6px 10px', fontSize: 11 }} onClick={() => openDetails(v)}>Details</button>
            </div>
          </div>
        </div>
      </article>
    )
  }

  const renderHero = () => {
    const v0 = design.vehicles[0]
    if (design.heroStyle === 'cine') {
      return (
        <section className="amv-hero-full">
          <img src={getCafePhotoUrl(v0.image, 1320, 84)} alt={design.brand} onError={e => handleCafeImageError(e, design.brand)} />
          <div className="amv-hero-scrim" />
          <div className="amv-hero-full-copy">
            <span className="amv-eyebrow">{design.hero.eyebrow}</span>
            <h1>{design.hero.headline.replace('\n', ' ')}</h1>
            <p>{design.hero.subcopy}</p>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button type="button" className="amv-btn primary" onClick={() => goToMode('inventory')}>{design.hero.ctaPrimary}</button>
              <button type="button" className="amv-btn light" onClick={() => goToMode('drive')}>{design.hero.ctaSecondary}</button>
            </div>
          </div>
        </section>
      )
    }
    return (
      <section className="amv-hero-split">
        <div>
          <span className="amv-eyebrow">{design.hero.eyebrow}</span>
          <h1>{design.hero.headline.replace('\n', ' ')}</h1>
          <p>{design.hero.subcopy}</p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button type="button" className="amv-btn primary" onClick={() => goToMode('inventory')}>{design.hero.ctaPrimary}</button>
            <button type="button" className="amv-btn" onClick={() => goToMode('finance')}>EMI Calculator</button>
          </div>
        </div>
        <div className="amv-hero-split-img">
          <img src={getCafePhotoUrl(v0.image, 880, 84)} alt={v0.name} onError={e => handleCafeImageError(e, v0.name)} />
          <span>{v0.name} · {formatINR(v0.price)}</span>
        </div>
      </section>
    )
  }

  const renderFilterBar = () => (
    <div className="amv-filter-bar" role="search">
      <div className="amv-input-wrap">
        <Search size={14} />
        <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search model, category, fuel..." />
      </div>
      <select className="amv-select" value={catFilter} onChange={e => setCatFilter(e.target.value)} aria-label="Category filter">
        {categories.map(c => <option key={c} value={c}>{c === 'All' ? 'All Categories' : c}</option>)}
      </select>
      <select className="amv-select" value={priceCap} onChange={e => setPriceCap(e.target.value)} aria-label="Price range filter">
        <option value="all">Any Price (₹)</option>
        <option value="1000000">Up to ₹10 Lakh</option>
        <option value="2500000">Up to ₹25 Lakh</option>
        <option value="5000000">Up to ₹50 Lakh</option>
        <option value="20000000">Up to ₹2 Cr</option>
      </select>
      <select className="amv-select" value={sortBy} onChange={e => setSortBy(e.target.value)} aria-label="Sort vehicles">
        <option value="featured">Featured First</option>
        <option value="price-asc">Price: Low–High</option>
        <option value="price-desc">Price: High–Low</option>
        <option value="name-asc">Name: A–Z</option>
      </select>
      <button type="button" className="amv-btn" onClick={() => { setQuery(''); setCatFilter('All'); setPriceCap('all'); setSortBy('featured') }}>Reset</button>
    </div>
  )

  const renderPageContent = () => {
    const mode = currentPage.mode

    if (mode === 'home') {
      return (
        <>
          {renderHero()}
          {renderFilterBar()}
          <section>
            <div className="amv-section-head" style={{ marginBottom: 14 }}>
              <div>
                <span className="amv-eyebrow">DEMO SHOWROOM INVENTORY</span>
                <h2 className="amv-h2">{design.shelfTitle}</h2>
              </div>
              <button type="button" className="amv-btn" onClick={() => goToMode('inventory')}>View All ({design.vehicles.length})</button>
            </div>
            <div className="amv-grid">{filteredVehicles.slice(0, 6).map(renderVehicleCard)}</div>
          </section>
        </>
      )
    }

    if (mode === 'inventory' || mode === 'featured') {
      const list = mode === 'featured' ? filteredVehicles.filter(v => v.featured) : filteredVehicles
      return (
        <section style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="amv-section-head">
            <div>
              <span className="amv-eyebrow">{design.brand} · DEMO INVENTORY</span>
              <h2 className="amv-h2">{mode === 'featured' ? 'Featured Flagship Lineup' : 'All Vehicles'}</h2>
              <p className="amv-sub">All prices, engines, and mileage figures are fictional demonstration data only.</p>
            </div>
          </div>
          {renderFilterBar()}
          {list.length === 0 ? (
            <div className="amv-panel" style={{ alignItems: 'center', padding: 32 }}>
              <h3>No matching demo vehicles</h3>
              <button type="button" className="amv-btn primary" onClick={() => { setQuery(''); setCatFilter('All'); setPriceCap('all') }}>Clear Filters</button>
            </div>
          ) : (
            <div className="amv-grid">{list.map(renderVehicleCard)}</div>
          )}
        </section>
      )
    }

    if (mode === 'compare') {
      return (
        <section style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="amv-section-head">
            <div>
              <span className="amv-eyebrow">SIDE-BY-SIDE COMPARISON</span>
              <h2 className="amv-h2">Compare Selected Vehicles ({compareVehicles.length}/3)</h2>
              <p className="amv-sub">Toggle Compare on any vehicle card to inspect specs side by side (sample data).</p>
            </div>
          </div>
          {compareVehicles.length === 0 ? (
            <div className="amv-panel"><p>No vehicles selected. Visit the lineup and tap Compare on up to 3 models.</p></div>
          ) : (
            <div className="amv-compare-wrap">
              <table className="amv-compare-tbl">
                <thead>
                  <tr>
                    <th>Specification</th>
                    {compareVehicles.map(v => <th key={v.id}>{v.name}</th>)}
                  </tr>
                </thead>
                <tbody>
                  <tr><td>Sample Price (₹)</td>{compareVehicles.map(v => <td key={v.id}><strong>{formatINR(v.price)}</strong></td>)}</tr>
                  <tr><td>Category</td>{compareVehicles.map(v => <td key={v.id}>{v.category}</td>)}</tr>
                  <tr><td>Engine / Motor</td>{compareVehicles.map(v => <td key={v.id}>{v.engine}</td>)}</tr>
                  <tr><td>Fuel / Power</td>{compareVehicles.map(v => <td key={v.id}>{v.fuel}</td>)}</tr>
                  <tr><td>Transmission</td>{compareVehicles.map(v => <td key={v.id}>{v.transmission}</td>)}</tr>
                  <tr><td>Mileage / Range</td>{compareVehicles.map(v => <td key={v.id}>{v.mileage}</td>)}</tr>
                </tbody>
              </table>
            </div>
          )}
        </section>
      )
    }

    if (mode === 'finance') {
      return (
        <section className="amv-two-col">
          <div className="amv-panel">
            <span className="amv-eyebrow"><Calculator size={12} /> SAMPLE EMI CALCULATOR</span>
            <h2 className="amv-h2">Estimate Monthly Finance</h2>
            <div className="amv-field">
              <label>Vehicle Price (₹): {formatINR(emiPrice)}</label>
              <select className="amv-select" value={emiPrice} onChange={e => setEmiPrice(Number(e.target.value))}>
                {design.vehicles.map(v => <option key={v.id} value={v.price}>{v.name} — {formatINR(v.price)}</option>)}
              </select>
            </div>
            <div className="amv-field">
              <label>Down Payment: {downPct}% ({formatINR(emiCalc.down)})</label>
              <input className="amv-range" type="range" min="10" max="60" step="5" value={downPct} onChange={e => setDownPct(Number(e.target.value))} />
            </div>
            <div className="amv-field">
              <label>Sample Interest Rate: {ratePct}% p.a.</label>
              <input className="amv-range" type="range" min="7" max="15" step="0.2" value={ratePct} onChange={e => setRatePct(Number(e.target.value))} />
            </div>
            <div className="amv-field">
              <label>Tenure: {tenureYears} years</label>
              <input className="amv-range" type="range" min="1" max="7" step="1" value={tenureYears} onChange={e => setTenureYears(Number(e.target.value))} />
            </div>
          </div>

          <div className="amv-panel" style={{ justifyContent: 'center' }}>
            <span className="amv-eyebrow">INDICATIVE MONTHLY EMI (DEMO)</span>
            <div className="amv-emi-big">{formatINR(emiCalc.emi)} / mo</div>
            <div className="amv-sum-row"><span>Principal Loan Amount</span><span>{formatINR(emiCalc.loan)}</span></div>
            <div className="amv-sum-row"><span>Estimated Interest</span><span>{formatINR(emiCalc.totalInterest)}</span></div>
            <div className="amv-sum-row" style={{ fontWeight: 800, color: 'var(--am-ink)', paddingTop: 8, borderTop: '1px solid var(--am-line)' }}>
              <span>Total Payable (Demo)</span><span>{formatINR(emiCalc.totalPay)}</span>
            </div>
            <div className="amv-disclaimer">Sample calculation only — excludes real registration, insurance, and lender fees.</div>
          </div>
        </section>
      )
    }

    if (mode === 'wishlist') {
      return (
        <section style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <span className="amv-eyebrow">SAVED VEHICLES</span>
            <h2 className="amv-h2">Your Wishlist ({wishVehicles.length})</h2>
          </div>
          {wishVehicles.length === 0 ? (
            <div className="amv-panel">
              <p style={{ margin: 0, color: 'var(--am-muted)' }}>No saved vehicles yet. Tap the heart icon on any card to shortlist.</p>
              <button type="button" className="amv-btn primary" style={{ alignSelf: 'flex-start' }} onClick={() => goToMode('inventory')}>Browse Lineup</button>
            </div>
          ) : (
            <div className="amv-grid">{wishVehicles.map(renderVehicleCard)}</div>
          )}
        </section>
      )
    }

    if (mode === 'testimonials') {
      return (
        <section style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <span className="amv-eyebrow">OWNER & RIDER NOTES (DEMO)</span>
            <h2 className="amv-h2">Client Testimonials</h2>
          </div>
          <div className="amv-two-col">
            {design.testimonials.map(t => (
              <div className="amv-panel" key={t.client}>
                <Sparkles size={16} color="var(--am-accent)" />
                <p style={{ margin: 0, fontFamily: 'var(--am-font)', fontSize: 19, lineHeight: 1.45 }}>“{t.quote}”</p>
                <span style={{ fontSize: 12, color: 'var(--am-muted)', fontWeight: 700 }}>{t.client}</span>
              </div>
            ))}
          </div>
        </section>
      )
    }

    if (mode === 'drive') {
      return (
        <section className="amv-two-col">
          <div className="amv-panel">
            <span className="amv-eyebrow"><Calendar size={12} /> TEST DRIVE / RIDE DEMO</span>
            <h2 className="amv-h2">Schedule a Showroom Drive</h2>
            <p className="amv-sub">Select a demo model, preferred date, and slot to preview our confirmation screen.</p>
            <div className="amv-disclaimer">Frontend demo only — no real booking or vehicle reservation occurs.</div>
          </div>
          <div className="amv-panel">
            {driveConfirm ? (
              <div className="amv-confirm">
                <strong><Check size={15} /> Test Drive Requested (Demo · {driveConfirm})</strong>
                <div>Model: {driveForm.vehicle}<br />Date: {driveForm.date} at {driveForm.slot}<br />Name: {driveForm.name}</div>
                <button type="button" className="amv-btn" style={{ marginTop: 10 }} onClick={() => setDriveConfirm(null)}>Book Another Demo</button>
              </div>
            ) : (
              <form className="amv-form" onSubmit={e => { e.preventDefault(); setDriveConfirm(`#TD-${Math.floor(1000 + Math.random() * 8999)}`); showToast('Demo test drive logged') }}>
                <div className="amv-field">
                  <label>Select Vehicle</label>
                  <select value={driveForm.vehicle} onChange={e => setDriveForm(v => ({ ...v, vehicle: e.target.value }))}>
                    {design.vehicles.map(v => <option key={v.id} value={v.name}>{v.name} — {formatINR(v.price)}</option>)}
                  </select>
                </div>
                <div className="amv-form-row">
                  <div className="amv-field"><label>Full Name</label><input required value={driveForm.name} onChange={e => setDriveForm(v => ({ ...v, name: e.target.value }))} placeholder="Your name" /></div>
                  <div className="amv-field"><label>Phone Number</label><input required value={driveForm.phone} onChange={e => setDriveForm(v => ({ ...v, phone: e.target.value }))} placeholder="+91 98XXX XXXXX" /></div>
                </div>
                <div className="amv-form-row">
                  <div className="amv-field"><label>Preferred Date</label><input type="date" value={driveForm.date} onChange={e => setDriveForm(v => ({ ...v, date: e.target.value }))} /></div>
                  <div className="amv-field"><label>Time Slot</label><select value={driveForm.slot} onChange={e => setDriveForm(v => ({ ...v, slot: e.target.value }))}><option>10:30 AM</option><option>11:00 AM</option><option>2:30 PM</option><option>5:00 PM</option></select></div>
                </div>
                <button type="submit" className="amv-btn primary"><Calendar size={13} /> Confirm Demo Request</button>
              </form>
            )}
          </div>
        </section>
      )
    }

    if (mode === 'about') {
      return (
        <section className="amv-two-col">
          <div className="amv-panel">
            <span className="amv-eyebrow">ABOUT {design.brand}</span>
            <h2 className="amv-h2">{design.about.title}</h2>
            <p className="amv-sub">{design.about.body}</p>
            <ul style={{ margin: '6px 0 0', paddingLeft: 18, fontSize: 13.5, lineHeight: 1.9 }}>
              {design.about.highlights.map(h => <li key={h}>{h}</li>)}
            </ul>
          </div>
          <div className="amv-panel" style={{ padding: 0, overflow: 'hidden' }}>
            <img src={getCafePhotoUrl(design.vehicles[0].image, 840, 82)} alt={design.brand} style={{ width: '100%', height: '100%', minHeight: 280, objectFit: 'cover' }} onError={e => handleCafeImageError(e, design.brand)} />
          </div>
        </section>
      )
    }

    // contact
    return (
      <section className="amv-two-col">
        <div className="amv-panel">
          <span className="amv-eyebrow">CONTACT SHOWROOM · DEMO</span>
          <h2 className="amv-h2">Speak With {design.brand}</h2>
          <div style={{ display: 'grid', gap: 8, fontSize: 13, color: 'var(--am-muted)' }}>
            <span><MapPin size={13} style={{ verticalAlign: -2 }} /> {design.contact.address}</span>
            <span><Phone size={13} style={{ verticalAlign: -2 }} /> {design.contact.phone}</span>
            <span><Mail size={13} style={{ verticalAlign: -2 }} /> {design.contact.email}</span>
          </div>
          <div className="amv-disclaimer">{design.contact.hours} · Validated frontend demo form only.</div>
        </div>
        <div className="amv-panel">
          {contactConfirm ? (
            <div className="amv-confirm">
              <strong><Check size={15} /> Enquiry Logged (Demo · {contactConfirm})</strong>
              <div>Thanks, {contactForm.name}. No real email was transmitted.</div>
              <button type="button" className="amv-btn" style={{ marginTop: 10 }} onClick={() => setContactConfirm(null)}>Send Another</button>
            </div>
          ) : (
            <form className="amv-form" onSubmit={e => {
              e.preventDefault()
              const errs = {}
              if (!contactForm.name.trim()) errs.name = 'Enter your name.'
              if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactForm.email.trim())) errs.email = 'Enter a valid email.'
              if (contactForm.message.trim().length < 6) errs.message = 'Add a short enquiry note.'
              setContactErrors(errs)
              if (Object.keys(errs).length > 0) return
              setContactConfirm(`#AM-${Math.floor(1000 + Math.random() * 8999)}`)
              showToast('Demo enquiry submitted')
            }} noValidate>
              <div className="amv-form-row">
                <div className="amv-field"><label>Name</label><input value={contactForm.name} onChange={e => setContactForm(v => ({ ...v, name: e.target.value }))} />{contactErrors.name && <span className="amv-err">{contactErrors.name}</span>}</div>
                <div className="amv-field"><label>Email</label><input type="email" value={contactForm.email} onChange={e => setContactForm(v => ({ ...v, email: e.target.value }))} />{contactErrors.email && <span className="amv-err">{contactErrors.email}</span>}</div>
              </div>
              <div className="amv-field"><label>Message</label><textarea rows={4} value={contactForm.message} onChange={e => setContactForm(v => ({ ...v, message: e.target.value }))} />{contactErrors.message && <span className="amv-err">{contactErrors.message}</span>}</div>
              <button type="submit" className="amv-btn primary"><Send size={13} /> Send Demo Enquiry</button>
            </form>
          )}
        </div>
      </section>
    )
  }

  return (
    <div className={`amv-overlay amv-theme-${design.palette}`} role="dialog" aria-modal="true" aria-label={`${design.name} website presentation`}>
      <div className="amv-shell" ref={shellRef} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
        <header className="amv-bar">
          <div className="amv-bar-left">
            <strong>{design.brand}</strong>
            <span>— {design.name} · {currentPage.name}</span>
            <i className="amv-demo-tag">SAMPLE AUTO DATA</i>
          </div>

          <div className="amv-bar-mid">
            <button type="button" className="amv-icon-btn" onClick={() => goPage(pageIdx - 1)} aria-label="Previous page"><ChevronLeft size={15} /></button>
            <span className="amv-counter">{pageIdx + 1} / {design.pages.length}</span>
            <button type="button" className="amv-icon-btn" onClick={() => goPage(pageIdx + 1)} aria-label="Next page"><ChevronRight size={15} /></button>
          </div>

          <div className="amv-bar-right">
            <button type="button" className="amv-icon-btn" onClick={() => setZoom(z => Math.max(0.75, +(z - 0.1).toFixed(2)))} aria-label="Zoom out"><ZoomOut size={13} /></button>
            <button type="button" className="amv-icon-btn" onClick={() => setZoom(1)} aria-label="Reset zoom"><RotateCcw size={12} /> {Math.round(zoom * 100)}%</button>
            <button type="button" className="amv-icon-btn" onClick={() => setZoom(z => Math.min(1.2, +(z + 0.1).toFixed(2)))} aria-label="Zoom in"><ZoomIn size={13} /></button>
            <button type="button" className="amv-icon-btn" onClick={toggleFullscreen} aria-label="Toggle fullscreen">
              {isFullscreen ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
            </button>
            <button type="button" className="amv-icon-btn amv-close" onClick={onClose} aria-label="Close presentation"><X size={14} /> Close</button>
          </div>
        </header>

        <div className="amv-stage">
          <button type="button" className="amv-side-nav amv-side-prev" onClick={() => goPage(pageIdx - 1)} aria-label="Previous website page"><ChevronLeft size={20} /></button>
          <button type="button" className="amv-side-nav amv-side-next" onClick={() => goPage(pageIdx + 1)} aria-label="Next website page"><ChevronRight size={20} /></button>

          <div className="amv-scroll" ref={scrollRef}>
            <div className="amv-canvas" style={{ transform: zoom === 1 ? undefined : `scale(${zoom})` }}>
              <div className="amv-site-strip">
                <span>{design.promoStrip}</span>
                <span>Sample Prices in ₹ INR</span>
              </div>

              <nav className="amv-site-nav">
                <button type="button" className="amv-site-brand" onClick={() => goPage(0)}>
                  <i /> {design.brand}
                </button>
                <div className={`amv-site-links ${mobileNavOpen ? 'open' : ''}`}>
                  {design.pages.slice(0, 7).map((p, i) => (
                    <button key={p.id} type="button" className={i === pageIdx ? 'on' : ''} onClick={() => goPage(i)}>
                      {p.name}
                    </button>
                  ))}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <button type="button" className="amv-pill-btn" onClick={() => goToMode('wishlist')}>
                    <Heart size={12} fill={wishlist.length ? 'currentColor' : 'none'} /> {wishlist.length}
                  </button>
                  <button type="button" className="amv-pill-btn primary" onClick={() => goToMode('drive')}>Drive</button>
                  <button type="button" className="amv-mob-toggle" onClick={() => setMobileNavOpen(o => !o)} aria-label="Toggle site navigation">
                    <Menu size={16} />
                  </button>
                </div>
              </nav>

              <div className="amv-body">{renderPageContent()}</div>

              <footer className="amv-site-footer">
                <span>© {design.brand} ({design.domain}) — WebStudio Concept {design.number}</span>
                <span>Fictional automobile demo data only · No official offers</span>
              </footer>
            </div>
          </div>
        </div>

        <div className="amv-thumbs" ref={thumbsRef} role="tablist" aria-label="Website page previews">
          {design.pages.map((p, i) => (
            <button
              key={p.id}
              data-slide-idx={i}
              type="button"
              role="tab"
              aria-selected={i === pageIdx}
              className={`amv-thumb ${i === pageIdx ? 'on' : ''}`}
              onClick={() => goPage(i)}
            >
              <b>{String(i + 1).padStart(2, '0')}</b> {p.name}
            </button>
          ))}
        </div>
      </div>

      {/* Vehicle Details Modal */}
      {detailVehicle && (
        <div className="amv-modal-bg" onClick={() => setDetailVehicle(null)}>
          <div className="amv-modal" onClick={e => e.stopPropagation()} role="dialog" aria-label={`${detailVehicle.name} details`}>
            <div className="amv-modal-top">
              <div>
                <span className="amv-eyebrow">{detailVehicle.category} · {detailVehicle.brand}</span>
                <h2 className="amv-h2">{detailVehicle.name}</h2>
              </div>
              <button type="button" className="amv-icon-btn amv-close" onClick={() => setDetailVehicle(null)} aria-label="Close details"><X size={14} /></button>
            </div>

            <div className="amv-modal-grid">
              <div>
                <div className="amv-gallery-main">
                  <img
                    src={getCafePhotoUrl(detailVehicle.image, 1080, 84)}
                    alt={`${detailVehicle.name} — ${VIEW_ANGLES[angleIdx].label}`}
                    style={{ objectPosition: VIEW_ANGLES[angleIdx].pos, transform: `scale(${VIEW_ANGLES[angleIdx].scale})` }}
                    onError={e => handleCafeImageError(e, detailVehicle.name)}
                  />
                  <button type="button" className="amv-gallery-nav prev" onClick={() => setAngleIdx(i => (i - 1 + VIEW_ANGLES.length) % VIEW_ANGLES.length)} aria-label="Previous angle"><ChevronLeft size={16} /></button>
                  <button type="button" className="amv-gallery-nav next" onClick={() => setAngleIdx(i => (i + 1) % VIEW_ANGLES.length)} aria-label="Next angle"><ChevronRight size={16} /></button>
                  <span className="amv-gallery-label">{VIEW_ANGLES[angleIdx].label}</span>
                </div>
                <div className="amv-gallery-thumbs">
                  {VIEW_ANGLES.map((a, i) => (
                    <button key={a.label} type="button" className={i === angleIdx ? 'on' : ''} onClick={() => setAngleIdx(i)}>
                      <img src={getCafePhotoUrl(detailVehicle.image, 260, 72)} alt={a.label} style={{ objectPosition: a.pos, transform: `scale(${a.scale})` }} onError={e => handleCafeImageError(e, a.label)} />
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div className="amv-panel">
                  <strong style={{ fontSize: 22 }}>{formatINR(detailVehicle.price)}</strong>
                  <span style={{ fontSize: 11, color: 'var(--am-muted)' }}>Sample ex-showroom demo price</span>
                  <table className="amv-spec-table">
                    <tbody>
                      <tr><td>Engine / Motor</td><td>{detailVehicle.engine}</td></tr>
                      <tr><td>Fuel Type</td><td>{detailVehicle.fuel}</td></tr>
                      <tr><td>Transmission</td><td>{detailVehicle.transmission}</td></tr>
                      <tr><td>Mileage / Range</td><td>{detailVehicle.mileage}</td></tr>
                    </tbody>
                  </table>
                  <span className="amv-eyebrow" style={{ marginTop: 4 }}>EXTERIOR COLOUR</span>
                  <div className="amv-color-pick">
                    {detailVehicle.colors.map(c => (
                      <button key={c.name} type="button" className={selectedColor === c.name ? 'on' : ''} onClick={() => setSelectedColor(c.name)}>
                        <span className="amv-swatch" style={{ background: c.hex }} /> {c.name}
                      </button>
                    ))}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button type="button" className="amv-btn primary" onClick={() => { setDetailVehicle(null); goToMode('drive') }}><Calendar size={13} /> Book Test Drive</button>
                  <button type="button" className="amv-btn" onClick={() => toggleWish(detailVehicle.id)}><Heart size={13} fill={wishlist.includes(detailVehicle.id) ? '#e11d48' : 'none'} /> Wishlist</button>
                  <button type="button" className="amv-btn" onClick={() => { setEmiPrice(detailVehicle.price); setDetailVehicle(null); goToMode('finance') }}><Calculator size={13} /> Calculate EMI</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {toast && <div className="amv-toast" role="status">{toast}</div>}
    </div>
  )
}

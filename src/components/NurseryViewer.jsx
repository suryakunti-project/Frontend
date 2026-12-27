import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowRight, CheckCircle2, ChevronLeft, ChevronRight, Heart, Info,
  Maximize2, Menu, Minimize2, Search, ShoppingBag, Trash2, X, ZoomIn, ZoomOut,
} from 'lucide-react'
import { getCafePhotoUrl, handleCafeImageError } from '../data/cafeMedia.js'
import { formatINR } from '../utils/currency.js'
import '../styles/NurseryThemes.css'

const ZOOM_STEPS = [75, 90, 100, 110, 120]

export default function NurseryViewer({ concept, initialPage = 0, onClose }) {
  const {
    name, brand, theme, eyebrow, headline, tagline, ctaPrimary, ctaSecondary,
    aboutCopy, products, careGuide, tips, pages,
  } = concept

  const [pageIdx, setPageIdx] = useState(initialPage)
  const [zoomIdx, setZoomIdx] = useState(2)
  const [isFs, setIsFs] = useState(false)
  const [mobMenu, setMobMenu] = useState(false)

  // E-commerce state
  const [searchTerm, setSearchTerm] = useState('')
  const [catFilter, setCatFilter] = useState('all')
  const [wishlist, setWishlist] = useState([])
  const [cart, setCart] = useState([{ id: products[0].id, qty: 1 }])
  const [activeProd, setActiveProd] = useState(null)

  // Checkout / Enquiry demo
  const [orderForm, setOrderForm] = useState({ name: '', phone: '', address: '' })
  const [orderErr, setOrderErr] = useState({})
  const [orderDone, setOrderDone] = useState(null)
  const [enquiryForm, setEnquiryForm] = useState({ name: '', email: '', message: '' })
  const [enquiryDone, setEnquiryDone] = useState(false)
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
        if (activeProd) setActiveProd(null)
        else onClose()
        return
      }
      if (!activeProd && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) {
        if (e.key === 'ArrowLeft') prevPage()
        if (e.key === 'ArrowRight') nextPage()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [activeProd, nextPage, onClose, prevPage])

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
    if (touchStartX.current === null || activeProd) return
    const dx = e.changedTouches[0].clientX - touchStartX.current
    if (Math.abs(dx) > 60) { dx < 0 ? nextPage() : prevPage() }
    touchStartX.current = null
  }

  const categories = useMemo(() => ['all', ...Array.from(new Set(products.map(p => p.cat)))], [products])
  const filteredProducts = useMemo(() => {
    const q = searchTerm.trim().toLowerCase()
    return products.filter(p => {
      const cOk = catFilter === 'all' || p.cat === catFilter
      const qOk = !q || p.name.toLowerCase().includes(q) || p.cat.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q)
      return cOk && qOk
    })
  }, [products, searchTerm, catFilter])

  const toggleWish = (id) => {
    setWishlist(prev => {
      const exists = prev.includes(id)
      flashToast(exists ? 'Removed from Wishlist' : 'Saved to Wishlist')
      return exists ? prev.filter(x => x !== id) : [...prev, id]
    })
  }

  const addToCart = (prod) => {
    setCart(prev => {
      const hit = prev.find(i => i.id === prod.id)
      return hit ? prev.map(i => (i.id === prod.id ? { ...i, qty: i.qty + 1 } : i)) : [...prev, { id: prod.id, qty: 1 }]
    })
    flashToast(`Added ${prod.name} to cart`)
  }

  const updateQty = (id, delta) => {
    setCart(prev => prev.map(i => (i.id === id ? { ...i, qty: i.qty + delta } : i)).filter(i => i.qty > 0))
  }

  const cartItems = useMemo(
    () => cart.map(i => ({ ...i, prod: products.find(p => p.id === i.id) })).filter(x => x.prod),
    [cart, products]
  )
  const cartCount = cartItems.reduce((s, i) => s + i.qty, 0)
  const subtotal = cartItems.reduce((s, i) => s + i.prod.price * i.qty, 0)
  const deliveryFee = subtotal === 0 ? 0 : subtotal >= 1200 ? 0 : 79
  const total = subtotal + deliveryFee

  const handleCheckout = (e) => {
    e.preventDefault()
    const errs = {}
    if (!orderForm.name.trim()) errs.name = 'Enter recipient name.'
    if (!/^[0-9+\-\s]{7,16}$/.test(orderForm.phone.trim())) errs.phone = 'Enter valid phone.'
    if (orderForm.address.trim().length < 8) errs.address = 'Enter delivery address.'
    setOrderErr(errs)
    if (Object.keys(errs).length > 0) return
    const orderId = `NP-${Math.floor(1000 + Math.random() * 9000)}`
    setOrderDone({ orderId, total, count: cartCount, ...orderForm })
    setCart([])
    flashToast(`Demo order ${orderId} placed`)
  }

  const renderProductCard = (p) => {
    const wished = wishlist.includes(p.id)
    return (
      <article key={p.id} className="npv-card">
        <div className="npv-card-media" onClick={() => setActiveProd(p)}>
          <img src={getCafePhotoUrl(p.image, 600, 80)} alt={p.name} loading="lazy" onError={e => handleCafeImageError(e, p.name)} />
          <button
            type="button"
            className={`npv-wish-btn ${wished ? 'on' : ''}`}
            aria-label="Toggle wishlist"
            onClick={e => { e.stopPropagation(); toggleWish(p.id) }}
          >
            <Heart size={14} fill={wished ? 'currentColor' : 'none'} />
          </button>
        </div>
        <div className="npv-card-body">
          <span className="npv-eyebrow">{p.cat} • {p.light}</span>
          <h3>{p.name}</h3>
          <p>{p.desc}</p>
          <div className="npv-card-foot">
            <div className="npv-price"><strong>{formatINR(p.price)}</strong></div>
            <button type="button" className="npv-btn primary" onClick={() => addToCart(p)}>Add</button>
          </div>
        </div>
      </article>
    )
  }

  return (
    <div className="npv-overlay" role="dialog" aria-modal="true" aria-label={`${name} (${brand})`}>
      <div ref={shellRef} className={`npv-shell npv-theme-${theme}`}>
        <div className="npv-bar">
          <div className="npv-bar-left">
            <strong>{brand}</strong>
            <span>{currentPage.label}</span>
            <em className="npv-demo-tag">STORE DEMO</em>
          </div>
          <div className="npv-bar-mid">
            <button type="button" className="npv-icon-btn" onClick={prevPage} disabled={pageIdx === 0}><ChevronLeft size={14} /></button>
            <span className="npv-counter">{pageIdx + 1} / {pages.length}</span>
            <button type="button" className="npv-icon-btn" onClick={nextPage} disabled={pageIdx === pages.length - 1}><ChevronRight size={14} /></button>
          </div>
          <div className="npv-bar-right">
            <button type="button" className="npv-icon-btn" onClick={() => setZoomIdx(i => Math.max(0, i - 1))}><ZoomOut size={13} /></button>
            <button type="button" className="npv-icon-btn" onClick={() => setZoomIdx(2)}>{zoom}%</button>
            <button type="button" className="npv-icon-btn" onClick={() => setZoomIdx(i => Math.min(ZOOM_STEPS.length - 1, i + 1))}><ZoomIn size={13} /></button>
            <button type="button" className="npv-icon-btn" onClick={toggleFs}>{isFs ? <Minimize2 size={13} /> : <Maximize2 size={13} />}</button>
            <button type="button" className="npv-icon-btn npv-close" onClick={onClose}><X size={14} /> Close</button>
          </div>
        </div>

        <div className="npv-stage" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
          {pageIdx > 0 && <button type="button" className="npv-side-nav npv-side-prev" onClick={prevPage}><ChevronLeft size={20} /></button>}
          {pageIdx < pages.length - 1 && <button type="button" className="npv-side-nav npv-side-next" onClick={nextPage}><ChevronRight size={20} /></button>}

          <div ref={scrollRef} className="npv-scroll">
            <div className="npv-canvas" style={{ transform: zoom === 100 ? undefined : `scale(${zoom / 100})` }}>
              <nav className="npv-site-nav">
                <button type="button" className="npv-site-brand" onClick={() => goMode('home')}>
                  <i className="npv-site-leaf" />{brand}
                </button>
                <div className={`npv-site-links ${mobMenu ? 'open' : ''}`}>
                  {pages.slice(0, 7).map((p, idx) => (
                    <button key={p.mode} type="button" className={pageIdx === idx ? 'on' : ''} onClick={() => goPage(idx)}>{p.label}</button>
                  ))}
                  <button type="button" className={currentPage.mode === 'contact' ? 'on' : ''} onClick={() => goMode('contact')}>Enquiry</button>
                </div>
                <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                  <button type="button" className="npv-btn" onClick={() => goMode('wishlist')} aria-label="Wishlist"><Heart size={13} /> {wishlist.length}</button>
                  <button type="button" className="npv-pill-btn" onClick={() => goMode('cart')}><ShoppingBag size={13} /> {cartCount}</button>
                  <button type="button" className="npv-mob-toggle" onClick={() => setMobMenu(v => !v)}>{mobMenu ? <X size={16} /> : <Menu size={16} />}</button>
                </div>
              </nav>

              <main className="npv-body">
                {currentPage.mode === 'home' && (
                  <>
                    <section className="npv-hero-full">
                      <img src={getCafePhotoUrl(products[0].image, 1180, 82)} alt={brand} onError={e => handleCafeImageError(e, brand)} />
                      <div className="npv-hero-scrim" />
                      <div className="npv-hero-full-copy">
                        <span className="npv-eyebrow" style={{ color: '#fff' }}>{eyebrow}</span>
                        <h1>{headline.join(' ')}</h1>
                        <p>{tagline}</p>
                        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                          <button type="button" className="npv-btn primary" onClick={() => goMode('shop')}>{ctaPrimary}</button>
                          <button type="button" className="npv-btn light" onClick={() => goMode('care')}>{ctaSecondary}</button>
                        </div>
                      </div>
                    </section>
                    <section>
                      <div className="npv-section-head" style={{ marginBottom: 14 }}>
                        <div><span className="npv-eyebrow">FEATURED PICKS</span><h2 className="npv-h2">Freshly Potted (₹)</h2></div>
                        <button type="button" className="npv-btn" onClick={() => goMode('shop')}>Shop All {products.length} <ArrowRight size={13} /></button>
                      </div>
                      <div className="npv-grid">{products.slice(0, 3).map(renderProductCard)}</div>
                    </section>
                  </>
                )}

                {currentPage.mode === 'shop' && (
                  <>
                    <div className="npv-section-head"><div><span className="npv-eyebrow">SHOP PLANTS &amp; POTS</span><h2 className="npv-h2">Browse All Products</h2></div></div>
                    <div className="npv-filter-bar">
                      <div className="npv-input-wrap">
                        <Search size={14} />
                        <input value={searchTerm} onChange={e => setSearchTerm(e.target.value)} placeholder="Search plants, flowers, seeds or pots…" />
                      </div>
                      <select className="npv-select" value={catFilter} onChange={e => setCatFilter(e.target.value)}>
                        {categories.map(c => <option key={c} value={c}>{c === 'all' ? 'All Categories' : c}</option>)}
                      </select>
                    </div>
                    <div className="npv-grid">{filteredProducts.map(renderProductCard)}</div>
                  </>
                )}

                {currentPage.mode === 'care' && (
                  <>
                    <div className="npv-section-head"><div><span className="npv-eyebrow">PLANT CARE GUIDE</span><h2 className="npv-h2">Keep Foliage Thriving</h2></div></div>
                    <div className="npv-three-col">
                      {careGuide.map(c => (
                        <div key={c.title} className="npv-panel"><h3>{c.title}</h3><p className="npv-sub" style={{ margin: 0 }}>{c.desc}</p></div>
                      ))}
                    </div>
                  </>
                )}

                {currentPage.mode === 'tips' && (
                  <>
                    <div className="npv-section-head"><div><span className="npv-eyebrow">GARDENING TIPS</span><h2 className="npv-h2">Seasonal Habits</h2></div></div>
                    <div className="npv-panel">
                      <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, lineHeight: 2 }}>
                        {tips.map(t => <li key={t}>{t}</li>)}
                      </ul>
                    </div>
                  </>
                )}

                {currentPage.mode === 'wishlist' && (
                  <>
                    <div className="npv-section-head"><div><span className="npv-eyebrow">WISHLIST</span><h2 className="npv-h2">Saved Items ({wishlist.length})</h2></div></div>
                    {wishlist.length > 0 ? (
                      <div className="npv-grid">{products.filter(p => wishlist.includes(p.id)).map(renderProductCard)}</div>
                    ) : (
                      <div className="npv-panel"><p className="npv-sub" style={{ margin: 0 }}>Tap the heart icon on any plant to save it here.</p></div>
                    )}
                  </>
                )}

                {currentPage.mode === 'cart' && (
                  <div className="npv-two-col">
                    <div className="npv-panel">
                      <h3>Your Cart ({cartCount})</h3>
                      {cartItems.length > 0 ? cartItems.map(({ id, qty, prod }) => (
                        <div key={id} className="npv-cart-row">
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <img src={getCafePhotoUrl(prod.image, 140, 72)} alt={prod.name} style={{ width: 52, height: 52, borderRadius: 7, objectFit: 'cover' }} onError={e => handleCafeImageError(e, prod.name)} />
                            <div><strong>{prod.name}</strong><div style={{ fontSize: 11.5, color: 'var(--np-muted)' }}>{formatINR(prod.price)} each</div></div>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <div className="npv-qty">
                              <button type="button" onClick={() => updateQty(id, -1)}>−</button>
                              <span>{qty}</span>
                              <button type="button" onClick={() => updateQty(id, 1)}>+</button>
                            </div>
                            <button type="button" className="npv-btn" style={{ padding: '5px 7px' }} onClick={() => updateQty(id, -qty)}><Trash2 size={13} /></button>
                          </div>
                        </div>
                      )) : <p className="npv-sub" style={{ margin: 0 }}>Your cart is empty.</p>}
                    </div>
                    <div className="npv-panel">
                      <h3>Order Summary (INR)</h3>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}><span>Subtotal</span><strong>{formatINR(subtotal)}</strong></div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}><span>Delivery {subtotal >= 1200 ? '(Free ≥ ₹1,200)' : ''}</span><strong>{formatINR(deliveryFee)}</strong></div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 16, borderTop: '1px solid var(--np-line)', paddingTop: 10 }}><span>Total</span><strong>{formatINR(total)}</strong></div>
                      <button type="button" className="npv-btn primary" disabled={cartItems.length === 0} onClick={() => goMode('checkout')}>Proceed to Checkout Demo <ArrowRight size={13} /></button>
                    </div>
                  </div>
                )}

                {currentPage.mode === 'checkout' && (
                  <div className="npv-two-col">
                    <div className="npv-panel">
                      <h3>Checkout Demo</h3>
                      {orderDone ? (
                        <div className="npv-confirm">
                          <strong><CheckCircle2 size={15} /> Demo Order Placed — {orderDone.orderId}</strong>
                          <p style={{ margin: '6px 0' }}>Thanks, <b>{orderDone.name}</b>. Simulated order for {orderDone.count} item(s) totalling <b>{formatINR(orderDone.total)}</b>.</p>
                          <p style={{ margin: '4px 0 10px', fontSize: 11.5, opacity: 0.85 }}>Frontend demo confirmation only — no real order or payment occurred.</p>
                          <button type="button" className="npv-btn" onClick={() => setOrderDone(null)}>Start New Demo</button>
                        </div>
                      ) : (
                        <form className="npv-form" onSubmit={handleCheckout} noValidate>
                          <div className="npv-field"><label htmlFor="np-name">Recipient Name</label><input id="np-name" value={orderForm.name} onChange={e => setOrderForm(f => ({ ...f, name: e.target.value }))} />{orderErr.name && <span className="npv-err">{orderErr.name}</span>}</div>
                          <div className="npv-field"><label htmlFor="np-phone">Phone</label><input id="np-phone" value={orderForm.phone} onChange={e => setOrderForm(f => ({ ...f, phone: e.target.value }))} />{orderErr.phone && <span className="npv-err">{orderErr.phone}</span>}</div>
                          <div className="npv-field"><label htmlFor="np-addr">Delivery Address</label><textarea id="np-addr" rows="3" value={orderForm.address} onChange={e => setOrderForm(f => ({ ...f, address: e.target.value }))} />{orderErr.address && <span className="npv-err">{orderErr.address}</span>}</div>
                          <button type="submit" className="npv-btn primary" disabled={cartItems.length === 0}>Place Demo Order ({formatINR(total)})</button>
                        </form>
                      )}
                    </div>
                    <div className="npv-panel">
                      <span className="npv-eyebrow">DEMO NOTICE</span>
                      <h3>Safe Frontend Simulation</h3>
                      <div className="npv-disclaimer"><Info size={12} style={{ verticalAlign: 'middle', marginRight: 5 }} />Generates a local code (<code>#NP-XXXX</code>) with zero backend or payment calls.</div>
                    </div>
                  </div>
                )}

                {currentPage.mode === 'gallery' && (
                  <div className="npv-grid">
                    {products.map(p => (
                      <div key={p.id} className="npv-card" style={{ cursor: 'pointer' }} onClick={() => setActiveProd(p)}>
                        <img src={getCafePhotoUrl(p.image, 620, 80)} alt={p.name} style={{ width: '100%', height: 210, objectFit: 'cover' }} onError={e => handleCafeImageError(e, p.name)} />
                        <div style={{ padding: 10 }}><strong>{p.name}</strong><div style={{ fontSize: 11, color: 'var(--np-muted)' }}>{p.cat} • {formatINR(p.price)}</div></div>
                      </div>
                    ))}
                  </div>
                )}

                {currentPage.mode === 'about' && (
                  <div className="npv-two-col">
                    <div className="npv-panel">
                      <span className="npv-eyebrow">ABOUT {brand.toUpperCase()}</span>
                      <h2 className="npv-h2">{name}</h2>
                      <p className="npv-sub">{aboutCopy}</p>
                      <div className="npv-disclaimer">Fictional nursery storefront concept created for WebStudio.</div>
                    </div>
                    <img src={getCafePhotoUrl(products[1].image, 800, 82)} alt={brand} style={{ width: '100%', height: 260, objectFit: 'cover', borderRadius: 12 }} onError={e => handleCafeImageError(e, brand)} />
                  </div>
                )}

                {currentPage.mode === 'contact' && (
                  <div className="npv-panel" style={{ maxWidth: 640 }}>
                    <h3>Send a Nursery Enquiry (Demo)</h3>
                    {enquiryDone ? (
                      <div className="npv-confirm"><strong><CheckCircle2 size={15} /> Demo Enquiry Received</strong><p style={{ margin: '6px 0 10px' }}>Thank you — frontend confirmation only.</p><button type="button" className="npv-btn" onClick={() => setEnquiryDone(false)}>Reset</button></div>
                    ) : (
                      <form className="npv-form" onSubmit={e => { e.preventDefault(); setEnquiryDone(true) }}>
                        <div className="npv-field"><label>Name</label><input required value={enquiryForm.name} onChange={e => setEnquiryForm(f => ({ ...f, name: e.target.value }))} /></div>
                        <div className="npv-field"><label>Email</label><input required type="email" value={enquiryForm.email} onChange={e => setEnquiryForm(f => ({ ...f, email: e.target.value }))} /></div>
                        <div className="npv-field"><label>Message</label><textarea required rows="3" value={enquiryForm.message} onChange={e => setEnquiryForm(f => ({ ...f, message: e.target.value }))} /></div>
                        <button type="submit" className="npv-btn primary">Send Enquiry <ArrowRight size={13} /></button>
                      </form>
                    )}
                  </div>
                )}
              </main>

              <footer className="npv-site-footer">
                <span>© 2026 {brand} — Fictional Nursery Concept</span>
                <span>Sample INR (₹) pricing • Cart &amp; Wishlist Demo</span>
              </footer>
            </div>
          </div>
        </div>

        <div className="npv-thumbs" role="tablist">
          {pages.map((p, idx) => (
            <button key={p.mode} type="button" role="tab" aria-selected={pageIdx === idx} className={`npv-thumb ${pageIdx === idx ? 'on' : ''}`} onClick={() => goPage(idx)}>
              <b>{String(idx + 1).padStart(2, '0')}</b> {p.label}
            </button>
          ))}
        </div>

        {activeProd && (
          <div className="npv-modal-bg" onClick={() => setActiveProd(null)}>
            <div className="npv-modal" onClick={e => e.stopPropagation()}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2 className="npv-h2">{activeProd.name}</h2>
                <button type="button" className="npv-btn" onClick={() => setActiveProd(null)}><X size={14} /> Close</button>
              </div>
              <div className="npv-modal-grid">
                <img className="npv-modal-img" src={getCafePhotoUrl(activeProd.image, 860, 82)} alt={activeProd.name} onError={e => handleCafeImageError(e, activeProd.name)} />
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <span className="npv-eyebrow">{activeProd.cat}</span>
                  <strong style={{ fontSize: 26 }}>{formatINR(activeProd.price)}</strong>
                  <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.6 }}>{activeProd.desc}</p>
                  <div style={{ fontSize: 12.5 }}><strong>Sunlight:</strong> {activeProd.light}</div>
                  <div style={{ fontSize: 12.5 }}><strong>Watering:</strong> {activeProd.water}</div>
                  <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
                    <button type="button" className="npv-btn primary" onClick={() => { addToCart(activeProd); setActiveProd(null) }}>Add to Cart</button>
                    <button type="button" className="npv-btn" onClick={() => toggleWish(activeProd.id)}><Heart size={13} fill={wishlist.includes(activeProd.id) ? 'currentColor' : 'none'} /> Wishlist</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {toast && <div className="npv-toast">{toast}</div>}
      </div>
    </div>
  )
}

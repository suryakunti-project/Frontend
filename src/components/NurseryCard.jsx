import { ArrowUpRight, Layers, Lock } from 'lucide-react'
import { getCafePhotoUrl, handleCafeImageError } from '../data/cafeMedia.js'
import { formatINR } from '../utils/currency.js'
import '../styles/NurseryCard.css'

export default function NurseryCard({ concept, onOpen }) {
  const {
    number, name, brand, domain, category, theme, heroStyle,
    eyebrow, headline, tagline, ctaPrimary, ctaSecondary,
    tags, summary, products, pages,
  } = concept

  const photoAt = (idx, w = 540) => getCafePhotoUrl(products[idx % products.length].image, w, 80)
  const handleKey = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onOpen(concept, 0)
    }
  }

  return (
    <article className={`npc-card npc-theme-${theme}`}>
      <div
        className="npc-browser"
        role="button"
        tabIndex={0}
        aria-label={`Open ${name} (${brand})`}
        onClick={() => onOpen(concept, 0)}
        onKeyDown={handleKey}
      >
        <div className="npc-chrome">
          <div className="npc-dots"><i /><i /><i /></div>
          <div className="npc-url"><Lock size={8} /> {domain}</div>
          <span className="npc-pg-pill"><Layers size={8} /> {pages.length} Pages</span>
        </div>

        <div className="npc-screen">
          <div className="npc-nav">
            <span className="npc-brand"><i className="npc-leaf" />{brand}</span>
            <div className="npc-links">
              <span>Shop</span>
              <span>Care</span>
              <span>Wishlist</span>
              <span>Cart</span>
            </div>
            <span className="npc-cta-mini">{ctaPrimary}</span>
          </div>

          {heroStyle === 'full' && (
            <div className="npc-h-full">
              <img src={photoAt(0, 680)} alt={brand} loading="lazy" onError={e => handleCafeImageError(e, brand)} />
              <div className="npc-scrim" />
              <div className="npc-h-copy">
                <small>{eyebrow}</small>
                <strong>{headline.map(l => <span key={l}>{l}</span>)}</strong>
                <p>{tagline}</p>
                <div className="npc-h-btns">
                  <em className="npc-b-pri">{ctaPrimary}</em>
                  <em className="npc-b-sec light">{ctaSecondary}</em>
                </div>
              </div>
            </div>
          )}

          {heroStyle === 'split' && (
            <div className="npc-h-split">
              <div className="npc-h-copy">
                <small>{eyebrow}</small>
                <strong>{headline.map(l => <span key={l}>{l}</span>)}</strong>
                <p>{tagline}</p>
                <div className="npc-h-btns">
                  <em className="npc-b-pri">{ctaPrimary}</em>
                  <em className="npc-b-sec">{ctaSecondary}</em>
                </div>
              </div>
              <div className="npc-split-img">
                <img src={photoAt(0)} alt={brand} loading="lazy" onError={e => handleCafeImageError(e, brand)} />
              </div>
            </div>
          )}

          {heroStyle === 'editorial' && (
            <div className="npc-h-editorial">
              <div className="npc-ed-top">
                <div className="npc-h-copy" style={{ maxWidth: '72%' }}>
                  <small>{eyebrow}</small>
                  <strong>{headline.join(' ')}</strong>
                </div>
                <em className="npc-b-pri">{ctaPrimary}</em>
              </div>
              <div className="npc-ed-strip">
                <img src={photoAt(0, 680)} alt={brand} loading="lazy" onError={e => handleCafeImageError(e, brand)} />
              </div>
            </div>
          )}

          {heroStyle === 'grid' && (
            <div className="npc-h-grid">
              <div className="npc-h-copy">
                <small>{eyebrow}</small>
                <strong>{headline.map(l => <span key={l}>{l}</span>)}</strong>
                <p>{tagline}</p>
                <div className="npc-h-btns">
                  <em className="npc-b-pri">{ctaPrimary}</em>
                  <em className="npc-b-sec">{ctaSecondary}</em>
                </div>
              </div>
              <div className="npc-grid-imgs">
                <img src={photoAt(0)} alt={brand} loading="lazy" onError={e => handleCafeImageError(e, brand)} />
                <img src={photoAt(1)} alt={brand} loading="lazy" onError={e => handleCafeImageError(e, brand)} />
                <img src={photoAt(2)} alt={brand} loading="lazy" onError={e => handleCafeImageError(e, brand)} />
              </div>
            </div>
          )}

          {heroStyle === 'mosaic' && (
            <div className="npc-h-mosaic">
              <div className="npc-h-copy">
                <small>{eyebrow}</small>
                <strong>{headline.map(l => <span key={l}>{l}</span>)}</strong>
                <p>{tagline}</p>
                <div className="npc-h-btns">
                  <em className="npc-b-pri">{ctaPrimary}</em>
                  <em className="npc-b-sec">{ctaSecondary}</em>
                </div>
              </div>
              <div className="npc-mosaic-grid">
                <img className="m-a" src={photoAt(0)} alt={brand} loading="lazy" onError={e => handleCafeImageError(e, brand)} />
                <img src={photoAt(1)} alt={brand} loading="lazy" onError={e => handleCafeImageError(e, brand)} />
                <img src={photoAt(2)} alt={brand} loading="lazy" onError={e => handleCafeImageError(e, brand)} />
              </div>
            </div>
          )}

          {heroStyle === 'minimal' && (
            <div className="npc-h-minimal">
              <div className="npc-h-copy">
                <small>{eyebrow}</small>
                <strong style={{ alignItems: 'center' }}>{headline.join(' ')}</strong>
              </div>
              <div className="npc-min-strip">
                <img src={photoAt(0)} alt={brand} loading="lazy" onError={e => handleCafeImageError(e, brand)} />
                <img src={photoAt(1)} alt={brand} loading="lazy" onError={e => handleCafeImageError(e, brand)} />
                <img src={photoAt(2)} alt={brand} loading="lazy" onError={e => handleCafeImageError(e, brand)} />
              </div>
            </div>
          )}

          <div className="npc-shelf">
            <div className="npc-shelf-head">
              <b>Featured Plants &amp; Picks</b>
              <span>All {products.length} <ArrowUpRight size={9} /></span>
            </div>
            <div className="npc-prod-row">
              {products.slice(0, 3).map(p => (
                <div key={p.id} className="npc-prod">
                  <img src={getCafePhotoUrl(p.image, 340, 75)} alt={p.name} loading="lazy" onError={e => handleCafeImageError(e, p.name)} />
                  <div>
                    <strong>{p.name}</strong>
                    <em>{formatINR(p.price)}</em>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="npc-foot">
            <span>{brand} • Demo Nursery Store</span>
            <span>Search, Wishlist, Cart &amp; Checkout</span>
          </div>
        </div>
      </div>

      <div className="npc-meta">
        <div className="npc-meta-top">
          <div>
            <span className="npc-num">CONCEPT {number} • {brand.toUpperCase()}</span>
            <h3>{name}</h3>
          </div>
          <span className="npc-cat-pill">{category}</span>
        </div>
        <p>{summary}</p>
        <div className="npc-tags">
          {tags.map(t => <span key={t}>{t}</span>)}
        </div>
        <div className="npc-meta-foot">
          <span className="npc-pages-count">{pages.length} Interactive Pages • {products.length} Products</span>
          <button type="button" className="npc-open-btn" onClick={() => onOpen(concept, 0)}>
            View Store <ArrowUpRight size={13} />
          </button>
        </div>
      </div>
    </article>
  )
}

import { ArrowUpRight, Layers, Lock } from 'lucide-react'
import { getCafePhotoUrl, handleCafeImageError } from '../data/cafeMedia.js'
import { formatINR } from '../utils/currency.js'
import '../styles/GymCard.css'

export default function GymCard({ concept, onOpen }) {
  const {
    number, name, brand, mark, domain, category, theme, heroStyle,
    eyebrow, headline, tagline, ctaPrimary, ctaSecondary,
    tags, summary, photos, plans, pages,
  } = concept

  const photoAt = (idx, w = 560) => getCafePhotoUrl(photos[idx % photos.length], w, 80)
  const handleKey = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onOpen(concept, 0)
    }
  }

  return (
    <article className={`gyc-card gyc-theme-${theme}`}>
      <div
        className="gyc-browser"
        role="button"
        tabIndex={0}
        aria-label={`Open ${name} (${brand})`}
        onClick={() => onOpen(concept, 0)}
        onKeyDown={handleKey}
      >
        <div className="gyc-chrome">
          <div className="gyc-dots"><i /><i /><i /></div>
          <div className="gyc-url"><Lock size={8} /> {domain}</div>
          <span className="gyc-pg-pill"><Layers size={8} /> {pages.length} Pages</span>
        </div>

        <div className="gyc-screen">
          <div className="gyc-nav">
            <span className="gyc-brand"><i className="gyc-mark">{mark}</i>{brand}</span>
            <div className="gyc-links">
              <span>Programs</span>
              <span>Plans</span>
              <span>Timetable</span>
              <span>Coaches</span>
            </div>
            <span className="gyc-cta-mini">{ctaPrimary}</span>
          </div>

          {heroStyle === 'full' && (
            <div className="gyc-h-full">
              <img src={photoAt(0, 680)} alt={brand} loading="lazy" onError={e => handleCafeImageError(e, brand)} />
              <div className="gyc-scrim" />
              <div className="gyc-h-copy">
                <small>{eyebrow}</small>
                <strong>{headline.map(l => <span key={l}>{l}</span>)}</strong>
                <p>{tagline}</p>
                <div className="gyc-h-btns">
                  <em className="gyc-b-pri">{ctaPrimary}</em>
                  <em className="gyc-b-sec light">{ctaSecondary}</em>
                </div>
              </div>
            </div>
          )}

          {heroStyle === 'split' && (
            <div className="gyc-h-split">
              <div className="gyc-h-copy">
                <small>{eyebrow}</small>
                <strong>{headline.map(l => <span key={l}>{l}</span>)}</strong>
                <p>{tagline}</p>
                <div className="gyc-h-btns">
                  <em className="gyc-b-pri">{ctaPrimary}</em>
                  <em className="gyc-b-sec">{ctaSecondary}</em>
                </div>
              </div>
              <div className="gyc-split-img">
                <img src={photoAt(0)} alt={brand} loading="lazy" onError={e => handleCafeImageError(e, brand)} />
                <span>Demo Club</span>
              </div>
            </div>
          )}

          {heroStyle === 'editorial' && (
            <div className="gyc-h-editorial">
              <div className="gyc-ed-top">
                <div className="gyc-h-copy" style={{ maxWidth: '72%' }}>
                  <small>{eyebrow}</small>
                  <strong>{headline.join(' ')}</strong>
                </div>
                <em className="gyc-b-pri">{ctaPrimary}</em>
              </div>
              <div className="gyc-ed-strip">
                <img src={photoAt(0, 680)} alt={brand} loading="lazy" onError={e => handleCafeImageError(e, brand)} />
              </div>
            </div>
          )}

          {heroStyle === 'grid' && (
            <div className="gyc-h-grid">
              <div className="gyc-h-copy">
                <small>{eyebrow}</small>
                <strong>{headline.map(l => <span key={l}>{l}</span>)}</strong>
                <p>{tagline}</p>
                <div className="gyc-h-btns">
                  <em className="gyc-b-pri">{ctaPrimary}</em>
                  <em className="gyc-b-sec">{ctaSecondary}</em>
                </div>
              </div>
              <div className="gyc-grid-imgs">
                <img src={photoAt(0)} alt={brand} loading="lazy" onError={e => handleCafeImageError(e, brand)} />
                <img src={photoAt(1)} alt={brand} loading="lazy" onError={e => handleCafeImageError(e, brand)} />
                <img src={photoAt(2)} alt={brand} loading="lazy" onError={e => handleCafeImageError(e, brand)} />
              </div>
            </div>
          )}

          {heroStyle === 'mosaic' && (
            <div className="gyc-h-mosaic">
              <div className="gyc-h-copy">
                <small>{eyebrow}</small>
                <strong>{headline.map(l => <span key={l}>{l}</span>)}</strong>
                <p>{tagline}</p>
                <div className="gyc-h-btns">
                  <em className="gyc-b-pri">{ctaPrimary}</em>
                  <em className="gyc-b-sec">{ctaSecondary}</em>
                </div>
              </div>
              <div className="gyc-mosaic-grid">
                <img className="m-a" src={photoAt(0)} alt={brand} loading="lazy" onError={e => handleCafeImageError(e, brand)} />
                <img src={photoAt(1)} alt={brand} loading="lazy" onError={e => handleCafeImageError(e, brand)} />
                <img src={photoAt(2)} alt={brand} loading="lazy" onError={e => handleCafeImageError(e, brand)} />
              </div>
            </div>
          )}

          {heroStyle === 'minimal' && (
            <div className="gyc-h-minimal">
              <div className="gyc-h-copy">
                <small>{eyebrow}</small>
                <strong style={{ alignItems: 'center' }}>{headline.join(' ')}</strong>
              </div>
              <div className="gyc-min-strip">
                <img src={photoAt(0)} alt={brand} loading="lazy" onError={e => handleCafeImageError(e, brand)} />
                <img src={photoAt(1)} alt={brand} loading="lazy" onError={e => handleCafeImageError(e, brand)} />
                <img src={photoAt(2)} alt={brand} loading="lazy" onError={e => handleCafeImageError(e, brand)} />
              </div>
            </div>
          )}

          <div className="gyc-shelf">
            <div className="gyc-shelf-head">
              <b>Memberships (Sample ₹)</b>
              <span>Compare all <ArrowUpRight size={9} /></span>
            </div>
            <div className="gyc-plan-row">
              {plans.map(p => (
                <div key={p.id} className="gyc-plan">
                  <strong>{p.name}</strong>
                  <em>{formatINR(p.price)}</em>
                  <span>{p.cadence}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="gyc-foot">
            <span>{brand} • Demo Fitness Concept</span>
            <span>Interactive Timetable &amp; Enquiry</span>
          </div>
        </div>
      </div>

      <div className="gyc-meta">
        <div className="gyc-meta-top">
          <div>
            <span className="gyc-num">CONCEPT {number} • {brand.toUpperCase()}</span>
            <h3>{name}</h3>
          </div>
          <span className="gyc-cat-pill">{category}</span>
        </div>
        <p>{summary}</p>
        <div className="gyc-tags">
          {tags.map(t => <span key={t}>{t}</span>)}
        </div>
        <div className="gyc-meta-foot">
          <span className="gyc-pages-count">{pages.length} Interactive Pages • {photos.length} Unique Photos</span>
          <button type="button" className="gyc-open-btn" onClick={() => onOpen(concept, 0)}>
            View Website <ArrowUpRight size={13} />
          </button>
        </div>
      </div>
    </article>
  )
}

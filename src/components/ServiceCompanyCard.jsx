import { ArrowUpRight, Layers, Lock, ShieldCheck, Star } from 'lucide-react'
import { getCafePhotoUrl, handleCafeImageError } from '../data/cafeMedia.js'
import { formatINR } from '../utils/currency.js'
import '../styles/ServiceCompanyCard.css'

// Desktop browser-frame homepage preview card for each Service Company website concept.
export default function ServiceCompanyCard({ concept, onOpen }) {
  const {
    number, name, brand, domain, category, theme, heroStyle, stripText, stripBadge,
    navItems, eyebrow, headline, tagline, ctaPrimary, ctaSecondary, heroNote,
    tags, summary, heroPhoto, services, pages,
  } = concept

  const previewSvcs = services.slice(0, 3)
  const heroUrl = getCafePhotoUrl(heroPhoto, 640, 80)
  const photoAt = (idx) => getCafePhotoUrl(services[idx % services.length].image, 440, 78)
  const handleKey = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onOpen(concept, 0)
    }
  }

  return (
    <article className={`scc-card scc-theme-${theme}`}>
      <div
        className="scc-browser"
        role="button"
        tabIndex={0}
        aria-label={`Open ${name} website concept (${brand})`}
        onClick={() => onOpen(concept, 0)}
        onKeyDown={handleKey}
      >
        {/* Browser Chrome */}
        <div className="scc-chrome">
          <div className="scc-dots"><i /><i /><i /></div>
          <div className="scc-url"><Lock size={8} /> {domain}</div>
          <span className="scc-pg-pill"><Layers size={8} /> {pages.length} Pages</span>
        </div>

        {/* Simulated Website Screen */}
        <div className="scc-screen">
          <div className="scc-strip">
            <span><ShieldCheck size={9} /> {stripText}</span>
            <b>{stripBadge}</b>
          </div>

          <div className="scc-nav">
            <span className="scc-brand"><i className="scc-mark" />{brand}</span>
            <div className="scc-links">
              {navItems.slice(0, 4).map(item => <span key={item}>{item}</span>)}
            </div>
            <span className="scc-cta-mini">{ctaPrimary}</span>
          </div>

          {/* 5 Distinct Hero Layouts */}
          {heroStyle === 'full' && (
            <div className="scc-h-full">
              <img src={heroUrl} alt={`${brand} preview`} loading="lazy" onError={e => handleCafeImageError(e, brand)} />
              <div className="scc-scrim" />
              <div className="scc-h-copy">
                <small>{eyebrow}</small>
                <strong>{headline.map(l => <span key={l}>{l}</span>)}</strong>
                <p>{tagline}</p>
                <div className="scc-h-btns">
                  <em className="scc-b-pri">{ctaPrimary}</em>
                  <em className="scc-b-sec light">{ctaSecondary}</em>
                </div>
              </div>
            </div>
          )}

          {heroStyle === 'search' && (
            <div className="scc-h-search">
              <div className="scc-h-copy">
                <small>{eyebrow}</small>
                <strong>{headline.map(l => <span key={l}>{l}</span>)}</strong>
                <p>{tagline}</p>
                <div className="scc-search-box">
                  <span>Search service, room or route…</span>
                  <b>Explore</b>
                </div>
              </div>
              <div className="scc-split-img">
                <img src={heroUrl} alt={`${brand} preview`} loading="lazy" onError={e => handleCafeImageError(e, brand)} />
                <span>{heroNote}</span>
              </div>
            </div>
          )}

          {heroStyle === 'mosaic' && (
            <div className="scc-h-mosaic">
              <div className="scc-h-copy">
                <small>{eyebrow}</small>
                <strong>{headline.map(l => <span key={l}>{l}</span>)}</strong>
                <p>{tagline}</p>
                <div className="scc-h-btns">
                  <em className="scc-b-pri">{ctaPrimary}</em>
                  <em className="scc-b-sec">{ctaSecondary}</em>
                </div>
              </div>
              <div className="scc-mosaic-grid">
                <img className="m-a" src={photoAt(0)} alt={services[0].name} loading="lazy" onError={e => handleCafeImageError(e, services[0].name)} />
                <img src={photoAt(1)} alt={services[1].name} loading="lazy" onError={e => handleCafeImageError(e, services[1].name)} />
                <img src={photoAt(2)} alt={services[2].name} loading="lazy" onError={e => handleCafeImageError(e, services[2].name)} />
              </div>
            </div>
          )}

          {heroStyle === 'grid' && (
            <div className="scc-h-grid">
              <div className="scc-h-copy">
                <small>{eyebrow}</small>
                <strong>{headline.map(l => <span key={l}>{l}</span>)}</strong>
                <p>{tagline}</p>
                <div className="scc-h-btns">
                  <em className="scc-b-pri">{ctaPrimary}</em>
                  <em className="scc-b-sec">{ctaSecondary}</em>
                </div>
              </div>
              <div className="scc-grid-imgs">
                <img src={photoAt(0)} alt={services[0].name} loading="lazy" onError={e => handleCafeImageError(e, services[0].name)} />
                <img src={photoAt(1)} alt={services[1].name} loading="lazy" onError={e => handleCafeImageError(e, services[1].name)} />
                <img src={photoAt(2)} alt={services[2].name} loading="lazy" onError={e => handleCafeImageError(e, services[2].name)} />
              </div>
            </div>
          )}

          {heroStyle === 'split' && (
            <div className="scc-h-split">
              <div className="scc-h-copy">
                <small>{eyebrow}</small>
                <strong>{headline.map(l => <span key={l}>{l}</span>)}</strong>
                <p>{tagline}</p>
                <div className="scc-h-btns">
                  <em className="scc-b-pri">{ctaPrimary}</em>
                  <em className="scc-b-sec">{ctaSecondary}</em>
                </div>
              </div>
              <div className="scc-split-img">
                <img src={heroUrl} alt={`${brand} preview`} loading="lazy" onError={e => handleCafeImageError(e, brand)} />
                <span>{heroNote}</span>
              </div>
            </div>
          )}

          {/* Featured Service Shelf */}
          <div className="scc-shelf">
            <div className="scc-shelf-head">
              <b>Popular Services (Demo ₹)</b>
              <span>View all {services.length} <ArrowUpRight size={9} /></span>
            </div>
            <div className="scc-svc-grid">
              {previewSvcs.map(svc => (
                <div key={svc.id} className="scc-svc">
                  <div className="scc-svc-img">
                    <img src={getCafePhotoUrl(svc.image, 360, 75)} alt={svc.name} loading="lazy" onError={e => handleCafeImageError(e, svc.name)} />
                    <span className="scc-svc-tag">{svc.badge}</span>
                  </div>
                  <div className="scc-svc-body">
                    <strong>{svc.name}</strong>
                    <span className="scc-svc-meta">{svc.category} • {svc.duration}</span>
                    <div className="scc-svc-foot">
                      <em>{formatINR(svc.price)}</em>
                      <i>Demo</i>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="scc-foot">
            <span>{brand} • Frontend Concept Demo</span>
            <span><Star size={7} style={{ verticalAlign: 'middle' }} /> Sample Ratings & ₹ Pricing</span>
          </div>
        </div>
      </div>

      {/* Outer Card Details */}
      <div className="scc-meta">
        <div className="scc-meta-top">
          <div>
            <span className="scc-num">CONCEPT {number} • {brand.toUpperCase()}</span>
            <h3>{name}</h3>
          </div>
          <span className="scc-cat-pill">{category}</span>
        </div>
        <p>{summary}</p>
        <div className="scc-tags">
          {tags.map(t => <span key={t}>{t}</span>)}
        </div>
        <div className="scc-meta-foot">
          <span className="scc-pages-count">{pages.length} Interactive Pages • {services.length} Services</span>
          <button type="button" className="scc-open-btn" onClick={() => onOpen(concept, 0)}>
            View Website <ArrowUpRight size={13} />
          </button>
        </div>
      </div>
    </article>
  )
}

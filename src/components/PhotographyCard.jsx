import { ArrowUpRight, Layers, Lock } from 'lucide-react'
import { getCafePhotoUrl, handleCafeImageError } from '../data/cafeMedia.js'
import '../styles/PhotographyCard.css'

// Desktop browser-frame homepage preview card for each Photography Studio website concept.
export default function PhotographyCard({ concept, onOpen }) {
  const {
    number, name, brand, domain, category, theme, heroStyle,
    eyebrow, headline, tagline, ctaPrimary, ctaSecondary, heroNote,
    tags, summary, gallery, pages,
  } = concept

  const photoAt = (idx, w = 540) => getCafePhotoUrl(gallery[idx % gallery.length].image, w, 80)
  const handleKey = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onOpen(concept, 0)
    }
  }

  return (
    <article className={`phc-card phc-theme-${theme}`}>
      <div
        className="phc-browser"
        role="button"
        tabIndex={0}
        aria-label={`Open ${name} website concept (${brand})`}
        onClick={() => onOpen(concept, 0)}
        onKeyDown={handleKey}
      >
        {/* Browser Chrome */}
        <div className="phc-chrome">
          <div className="phc-dots"><i /><i /><i /></div>
          <div className="phc-url"><Lock size={8} /> {domain}</div>
          <span className="phc-pg-pill"><Layers size={8} /> {pages.length} Pages</span>
        </div>

        {/* Simulated Website Screen */}
        <div className="phc-screen">
          <div className="phc-nav">
            <span className="phc-brand"><i className="phc-aperture" />{brand}</span>
            <div className="phc-links">
              <span>Portfolio</span>
              <span>Stories</span>
              <span>Packages</span>
              <span>Book</span>
            </div>
            <span className="phc-cta-mini">{ctaPrimary}</span>
          </div>

          {/* 6 Distinct Hero Layouts */}
          {heroStyle === 'full' && (
            <div className="phc-h-full">
              <img src={photoAt(0, 680)} alt={gallery[0].title} loading="lazy" onError={e => handleCafeImageError(e, brand)} />
              <div className="phc-scrim" />
              <div className="phc-h-copy">
                <small>{eyebrow}</small>
                <strong>{headline.map(l => <span key={l}>{l}</span>)}</strong>
                <p>{tagline}</p>
                <div className="phc-h-btns">
                  <em className="phc-b-pri">{ctaPrimary}</em>
                  <em className="phc-b-sec light">{ctaSecondary}</em>
                </div>
              </div>
            </div>
          )}

          {heroStyle === 'minimal' && (
            <div className="phc-h-minimal">
              <div className="phc-h-copy">
                <small>{eyebrow}</small>
                <strong>{headline.join(' ')}</strong>
              </div>
              <div className="phc-min-strip">
                <img src={photoAt(0)} alt={gallery[0].title} loading="lazy" onError={e => handleCafeImageError(e, gallery[0].title)} />
                <img src={photoAt(1)} alt={gallery[1].title} loading="lazy" onError={e => handleCafeImageError(e, gallery[1].title)} />
                <img src={photoAt(2)} alt={gallery[2].title} loading="lazy" onError={e => handleCafeImageError(e, gallery[2].title)} />
              </div>
            </div>
          )}

          {heroStyle === 'editorial' && (
            <div className="phc-h-editorial">
              <div className="phc-ed-top">
                <div className="phc-h-copy" style={{ maxWidth: '72%' }}>
                  <small>{eyebrow}</small>
                  <strong>{headline.join(' ')}</strong>
                </div>
                <em className="phc-b-pri">{ctaPrimary}</em>
              </div>
              <div className="phc-ed-strip">
                <img src={photoAt(0, 680)} alt={gallery[0].title} loading="lazy" onError={e => handleCafeImageError(e, gallery[0].title)} />
                <span>{heroNote}</span>
              </div>
            </div>
          )}

          {heroStyle === 'split' && (
            <div className="phc-h-split">
              <div className="phc-h-copy">
                <small>{eyebrow}</small>
                <strong>{headline.map(l => <span key={l}>{l}</span>)}</strong>
                <p>{tagline}</p>
                <div className="phc-h-btns">
                  <em className="phc-b-pri">{ctaPrimary}</em>
                  <em className="phc-b-sec">{ctaSecondary}</em>
                </div>
              </div>
              <div className="phc-split-img">
                <img src={photoAt(0)} alt={gallery[0].title} loading="lazy" onError={e => handleCafeImageError(e, brand)} />
                <span>{heroNote}</span>
              </div>
            </div>
          )}

          {heroStyle === 'grid' && (
            <div className="phc-h-grid">
              <div className="phc-h-copy">
                <small>{eyebrow}</small>
                <strong>{headline.map(l => <span key={l}>{l}</span>)}</strong>
                <p>{tagline}</p>
                <div className="phc-h-btns">
                  <em className="phc-b-pri">{ctaPrimary}</em>
                  <em className="phc-b-sec">{ctaSecondary}</em>
                </div>
              </div>
              <div className="phc-grid-imgs">
                <img src={photoAt(0)} alt={gallery[0].title} loading="lazy" onError={e => handleCafeImageError(e, gallery[0].title)} />
                <img src={photoAt(1)} alt={gallery[1].title} loading="lazy" onError={e => handleCafeImageError(e, gallery[1].title)} />
                <img src={photoAt(2)} alt={gallery[2].title} loading="lazy" onError={e => handleCafeImageError(e, gallery[2].title)} />
              </div>
            </div>
          )}

          {heroStyle === 'mosaic' && (
            <div className="phc-h-mosaic">
              <div className="phc-h-copy">
                <small>{eyebrow}</small>
                <strong>{headline.map(l => <span key={l}>{l}</span>)}</strong>
                <p>{tagline}</p>
                <div className="phc-h-btns">
                  <em className="phc-b-pri">{ctaPrimary}</em>
                  <em className="phc-b-sec">{ctaSecondary}</em>
                </div>
              </div>
              <div className="phc-mosaic-grid">
                <img className="m-a" src={photoAt(0)} alt={gallery[0].title} loading="lazy" onError={e => handleCafeImageError(e, gallery[0].title)} />
                <img src={photoAt(1)} alt={gallery[1].title} loading="lazy" onError={e => handleCafeImageError(e, gallery[1].title)} />
                <img src={photoAt(2)} alt={gallery[2].title} loading="lazy" onError={e => handleCafeImageError(e, gallery[2].title)} />
              </div>
            </div>
          )}

          {/* Portfolio Strip Inside Card */}
          <div className="phc-strip-gal">
            <div className="phc-sg-head">
              <b>Selected Archive ({gallery.length} Frames)</b>
              <span>Open Gallery <ArrowUpRight size={9} /></span>
            </div>
            <div className="phc-sg-row">
              {gallery.slice(4, 8).map(g => (
                <div key={g.image} className="phc-sg-tile">
                  <img src={getCafePhotoUrl(g.image, 320, 76)} alt={g.title} loading="lazy" onError={e => handleCafeImageError(e, g.title)} />
                  <span>{g.cat}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="phc-foot">
            <span>{brand} • Demo Studio Showcase</span>
            <span>Masonry, Lightbox &amp; Before/After Grade</span>
          </div>
        </div>
      </div>

      {/* Outer Card Details */}
      <div className="phc-meta">
        <div className="phc-meta-top">
          <div>
            <span className="phc-num">STUDIO {number} • {brand.toUpperCase()}</span>
            <h3>{name}</h3>
          </div>
          <span className="phc-cat-pill">{category}</span>
        </div>
        <p>{summary}</p>
        <div className="phc-tags">
          {tags.map(t => <span key={t}>{t}</span>)}
        </div>
        <div className="phc-meta-foot">
          <span className="phc-pages-count">{pages.length} Interactive Pages • {gallery.length} Unique Frames</span>
          <button type="button" className="phc-open-btn" onClick={() => onOpen(concept, 0)}>
            View Website <ArrowUpRight size={13} />
          </button>
        </div>
      </div>
    </article>
  )
}

import { ArrowUpRight, GraduationCap, Layers, Lock } from 'lucide-react'
import { getCafePhotoUrl, handleCafeImageError } from '../data/cafeMedia.js'
import '../styles/SchoolCollegeCard.css'

// Desktop browser-frame homepage preview card for each School & College website concept.
export default function SchoolCollegeCard({ concept, onOpen }) {
  const {
    number, name, brand, crest, domain, category, theme, heroStyle, stripText, stripBadge,
    eyebrow, headline, tagline, ctaPrimary, ctaSecondary, heroNote,
    tags, summary, heroPhoto, programmes, pages,
  } = concept

  const previewProgs = programmes.slice(0, 3)
  const heroUrl = getCafePhotoUrl(heroPhoto, 640, 80)
  const photoAt = (idx) => getCafePhotoUrl(programmes[idx % programmes.length].image, 440, 78)
  const handleKey = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onOpen(concept, 0)
    }
  }

  return (
    <article className={`edc-card edc-theme-${theme}`}>
      <div
        className="edc-browser"
        role="button"
        tabIndex={0}
        aria-label={`Open ${name} website concept (${brand})`}
        onClick={() => onOpen(concept, 0)}
        onKeyDown={handleKey}
      >
        {/* Browser Chrome */}
        <div className="edc-chrome">
          <div className="edc-dots"><i /><i /><i /></div>
          <div className="edc-url"><Lock size={8} /> {domain}</div>
          <span className="edc-pg-pill"><Layers size={8} /> {pages.length} Pages</span>
        </div>

        {/* Simulated Homepage Screen */}
        <div className="edc-screen">
          <div className="edc-strip">
            <span><GraduationCap size={9} /> {stripText}</span>
            <b>{stripBadge}</b>
          </div>

          <div className="edc-nav">
            <span className="edc-brand"><i className="edc-crest">{crest}</i>{brand}</span>
            <div className="edc-links">
              <span>Academics</span>
              <span>Campus</span>
              <span>Notices</span>
              <span>Calendar</span>
            </div>
            <span className="edc-cta-mini">{ctaPrimary}</span>
          </div>

          {/* 6 Distinct Hero Layouts */}
          {heroStyle === 'full' && (
            <div className="edc-h-full">
              <img src={heroUrl} alt={`${brand} campus`} loading="lazy" onError={e => handleCafeImageError(e, brand)} />
              <div className="edc-scrim" />
              <div className="edc-h-copy">
                <small>{eyebrow}</small>
                <strong>{headline.map(l => <span key={l}>{l}</span>)}</strong>
                <p>{tagline}</p>
                <div className="edc-h-btns">
                  <em className="edc-b-pri">{ctaPrimary}</em>
                  <em className="edc-b-sec light">{ctaSecondary}</em>
                </div>
              </div>
            </div>
          )}

          {heroStyle === 'split' && (
            <div className="edc-h-split">
              <div className="edc-h-copy">
                <small>{eyebrow}</small>
                <strong>{headline.map(l => <span key={l}>{l}</span>)}</strong>
                <p>{tagline}</p>
                <div className="edc-h-btns">
                  <em className="edc-b-pri">{ctaPrimary}</em>
                  <em className="edc-b-sec">{ctaSecondary}</em>
                </div>
              </div>
              <div className="edc-split-img">
                <img src={heroUrl} alt={`${brand} campus`} loading="lazy" onError={e => handleCafeImageError(e, brand)} />
                <span>{heroNote}</span>
              </div>
            </div>
          )}

          {heroStyle === 'editorial' && (
            <div className="edc-h-editorial">
              <div className="edc-ed-top">
                <div className="edc-h-copy" style={{ maxWidth: '72%' }}>
                  <small>{eyebrow}</small>
                  <strong>{headline.join(' ')}</strong>
                </div>
                <em className="edc-b-pri">{ctaPrimary}</em>
              </div>
              <div className="edc-ed-strip">
                <img src={heroUrl} alt={`${brand} campus`} loading="lazy" onError={e => handleCafeImageError(e, brand)} />
                <span>{heroNote}</span>
              </div>
            </div>
          )}

          {heroStyle === 'grid' && (
            <div className="edc-h-grid">
              <div className="edc-h-copy">
                <small>{eyebrow}</small>
                <strong>{headline.map(l => <span key={l}>{l}</span>)}</strong>
                <p>{tagline}</p>
                <div className="edc-h-btns">
                  <em className="edc-b-pri">{ctaPrimary}</em>
                  <em className="edc-b-sec">{ctaSecondary}</em>
                </div>
              </div>
              <div className="edc-grid-imgs">
                <img src={photoAt(0)} alt={programmes[0].title} loading="lazy" onError={e => handleCafeImageError(e, programmes[0].title)} />
                <img src={photoAt(1)} alt={programmes[1].title} loading="lazy" onError={e => handleCafeImageError(e, programmes[1].title)} />
                <img src={photoAt(2)} alt={programmes[2].title} loading="lazy" onError={e => handleCafeImageError(e, programmes[2].title)} />
              </div>
            </div>
          )}

          {heroStyle === 'mosaic' && (
            <div className="edc-h-mosaic">
              <div className="edc-h-copy">
                <small>{eyebrow}</small>
                <strong>{headline.map(l => <span key={l}>{l}</span>)}</strong>
                <p>{tagline}</p>
                <div className="edc-h-btns">
                  <em className="edc-b-pri">{ctaPrimary}</em>
                  <em className="edc-b-sec">{ctaSecondary}</em>
                </div>
              </div>
              <div className="edc-mosaic-grid">
                <img className="m-a" src={photoAt(0)} alt={programmes[0].title} loading="lazy" onError={e => handleCafeImageError(e, programmes[0].title)} />
                <img src={photoAt(1)} alt={programmes[1].title} loading="lazy" onError={e => handleCafeImageError(e, programmes[1].title)} />
                <img src={photoAt(2)} alt={programmes[2].title} loading="lazy" onError={e => handleCafeImageError(e, programmes[2].title)} />
              </div>
            </div>
          )}

          {heroStyle === 'search' && (
            <div className="edc-h-search">
              <div className="edc-h-copy">
                <small>{eyebrow}</small>
                <strong>{headline.map(l => <span key={l}>{l}</span>)}</strong>
                <p>{tagline}</p>
                <div className="edc-search-box">
                  <span>Search course, batch or department…</span>
                  <b>Find</b>
                </div>
              </div>
              <div className="edc-split-img">
                <img src={heroUrl} alt={`${brand} preview`} loading="lazy" onError={e => handleCafeImageError(e, brand)} />
                <span>{heroNote}</span>
              </div>
            </div>
          )}

          {/* Programmes Preview Shelf */}
          <div className="edc-shelf">
            <div className="edc-shelf-head">
              <b>Featured Academics &amp; Wings</b>
              <span>All {programmes.length} <ArrowUpRight size={9} /></span>
            </div>
            <div className="edc-prog-grid">
              {previewProgs.map(prog => (
                <div key={prog.id} className="edc-prog">
                  <div className="edc-prog-img">
                    <img src={getCafePhotoUrl(prog.image, 360, 75)} alt={prog.title} loading="lazy" onError={e => handleCafeImageError(e, prog.title)} />
                    <span className="edc-prog-tag">{prog.badge}</span>
                  </div>
                  <div className="edc-prog-body">
                    <strong>{prog.title}</strong>
                    <span className="edc-prog-meta">{prog.dept} • {prog.duration}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="edc-foot">
            <span>{brand} • Fictional Demo Institution</span>
            <span>No real accreditation or live admission claimed</span>
          </div>
        </div>
      </div>

      {/* Outer Card Details */}
      <div className="edc-meta">
        <div className="edc-meta-top">
          <div>
            <span className="edc-num">CONCEPT {number} • {brand.toUpperCase()}</span>
            <h3>{name}</h3>
          </div>
          <span className="edc-cat-pill">{category}</span>
        </div>
        <p>{summary}</p>
        <div className="edc-tags">
          {tags.map(t => <span key={t}>{t}</span>)}
        </div>
        <div className="edc-meta-foot">
          <span className="edc-pages-count">{pages.length} Interactive Pages • {programmes.length} Programmes</span>
          <button type="button" className="edc-open-btn" onClick={() => onOpen(concept, 0)}>
            View Website <ArrowUpRight size={13} />
          </button>
        </div>
      </div>
    </article>
  )
}

import { ArrowRight, ArrowUpRight, Layers, Lock, MapPin, Sparkles } from 'lucide-react'
import { motion } from 'framer-motion'
import { getCafePhotoUrl, handleCafeImageError } from '../data/cafeMedia.js'
import '../styles/ConstructionCard.css'

/**
 * Desktop Browser Mockup Card for a complete Construction website concept.
 * Renders browser chrome, company nav, concept-unique hero layout (5 styles),
 * real building/project cards, and footer strip.
 */
export default function ConstructionCard({ design, onOpen, index = 0 }) {
  const p0 = design.projects[0]
  const p1 = design.projects[1]
  const p2 = design.projects[2]
  const preview = design.projects.slice(0, 3)

  return (
    <motion.article
      className={`csc-card csc-theme-${design.palette} csc-hero-${design.heroStyle}`}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.42, delay: (index % 2) * 0.06 }}
    >
      <div
        role="button"
        tabIndex={0}
        className="csc-browser"
        onClick={() => onOpen(design, 0)}
        onKeyDown={e => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onOpen(design, 0)
          }
        }}
        aria-label={`View complete ${design.name} website (${design.pages.length} pages)`}
      >
        <div className="csc-chrome">
          <div className="csc-dots"><i /><i /><i /></div>
          <div className="csc-url"><Lock size={9} /> <span>https://{design.domain}</span></div>
          <div className="csc-pg-pill"><Layers size={9} /> {design.pages.length} pages</div>
        </div>

        <div className="csc-screen">
          <div className="csc-strip">
            <span><Sparkles size={7} /> {design.promoStrip}</span>
            <b>BUILD DEMO</b>
          </div>

          <div className="csc-nav">
            <b className="csc-brand"><i className="csc-mark" />{design.brand}</b>
            <div className="csc-links">
              {design.navLinks.slice(0, 4).map(link => <span key={link}>{link}</span>)}
            </div>
            <span className="csc-cta-mini">Get Quote</span>
          </div>

          {/* 5 Distinct Hero Compositions */}
          {design.heroStyle === 'full' ? (
            <div className="csc-h-full">
              <img src={getCafePhotoUrl(p0.image, 880, 82)} alt={design.brand} loading="lazy" onError={e => handleCafeImageError(e, design.brand)} />
              <div className="csc-scrim" />
              <div className="csc-h-copy">
                <small>{design.hero.eyebrow}</small>
                <strong>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</strong>
                <p>{design.hero.subcopy}</p>
                <div className="csc-h-btns">
                  <i className="csc-b-pri">{design.hero.ctaPrimary}</i>
                  <i className="csc-b-sec light">{design.hero.ctaSecondary}</i>
                </div>
              </div>
            </div>
          ) : design.heroStyle === 'arch' ? (
            <div className="csc-h-arch">
              <div className="csc-h-copy">
                <small>{design.hero.eyebrow}</small>
                <strong>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</strong>
                <p>{design.hero.subcopy}</p>
                <div className="csc-h-btns">
                  <i className="csc-b-pri">{design.hero.ctaPrimary}</i>
                  <i className="csc-b-sec">{design.hero.ctaSecondary}</i>
                </div>
              </div>
              <div className="csc-arch-frame">
                <img src={getCafePhotoUrl(p0.image, 620, 80)} alt={p0.name} loading="lazy" onError={e => handleCafeImageError(e, p0.name)} />
                <span>{p0.buildingType}</span>
              </div>
            </div>
          ) : design.heroStyle === 'grid' ? (
            <div className="csc-h-grid">
              <div className="csc-h-copy">
                <small>{design.hero.eyebrow}</small>
                <strong>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</strong>
                <p>{design.hero.subcopy}</p>
                <div className="csc-h-btns">
                  <i className="csc-b-pri">{design.hero.ctaPrimary}</i>
                  <i className="csc-b-sec">{design.hero.ctaSecondary}</i>
                </div>
              </div>
              <div className="csc-grid-imgs">
                <img src={getCafePhotoUrl(p0.image, 560, 80)} alt={p0.name} loading="lazy" onError={e => handleCafeImageError(e, p0.name)} />
                <img src={getCafePhotoUrl(p1.image, 360, 76)} alt={p1.name} loading="lazy" onError={e => handleCafeImageError(e, p1.name)} />
                <img src={getCafePhotoUrl(p2.image, 360, 76)} alt={p2.name} loading="lazy" onError={e => handleCafeImageError(e, p2.name)} />
              </div>
            </div>
          ) : design.heroStyle === 'mosaic' ? (
            <div className="csc-h-mosaic">
              <div className="csc-h-copy">
                <small>{design.hero.eyebrow}</small>
                <strong>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</strong>
                <p>{design.hero.subcopy}</p>
                <div className="csc-h-btns">
                  <i className="csc-b-pri">{design.hero.ctaPrimary}</i>
                </div>
              </div>
              <div className="csc-mosaic-grid">
                <img className="m-a" src={getCafePhotoUrl(p0.image, 480, 78)} alt={p0.name} loading="lazy" onError={e => handleCafeImageError(e, p0.name)} />
                <img src={getCafePhotoUrl(p1.image, 360, 76)} alt={p1.name} loading="lazy" onError={e => handleCafeImageError(e, p1.name)} />
                <img src={getCafePhotoUrl(p2.image, 360, 76)} alt={p2.name} loading="lazy" onError={e => handleCafeImageError(e, p2.name)} />
              </div>
            </div>
          ) : (
            <div className="csc-h-split">
              <div className="csc-h-copy">
                <small>{design.hero.eyebrow}</small>
                <strong>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</strong>
                <p>{design.hero.subcopy}</p>
                <div className="csc-h-btns">
                  <i className="csc-b-pri">{design.hero.ctaPrimary}</i>
                  <i className="csc-b-sec">{design.hero.ctaSecondary}</i>
                </div>
              </div>
              <div className="csc-split-img">
                <img src={getCafePhotoUrl(p0.image, 620, 80)} alt={p0.name} loading="lazy" onError={e => handleCafeImageError(e, p0.name)} />
                <span>{p0.status}</span>
              </div>
            </div>
          )}

          {/* Project Shelf inside mockup */}
          <div className="csc-shelf">
            <div className="csc-shelf-head">
              <b>{design.shelfTitle}</b>
              <span>All Projects ({design.projects.length}) <ArrowRight size={7} /></span>
            </div>
            <div className="csc-proj-grid">
              {preview.map(item => (
                <div className="csc-proj" key={item.id}>
                  <div className="csc-proj-img">
                    <img src={getCafePhotoUrl(item.image, 360, 75)} alt={item.name} loading="lazy" onError={e => handleCafeImageError(e, item.name)} />
                    <span className="csc-proj-tag">{item.status}</span>
                  </div>
                  <div className="csc-proj-body">
                    <strong>{item.name}</strong>
                    <span className="csc-proj-meta"><MapPin size={5.5} style={{ verticalAlign: -0.5 }} /> {item.location}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="csc-foot">
            <span>{design.brand} · {design.domain}</span>
            <span>Fictional project demo data</span>
          </div>
        </div>
      </div>

      {/* Portfolio Metadata */}
      <div className="csc-meta">
        <div className="csc-meta-top">
          <div>
            <span className="csc-num">CONCEPT {design.number}</span>
            <h3>{design.name}</h3>
          </div>
          <span className="csc-cat-pill">{design.designCategory}</span>
        </div>
        <p>{design.description}</p>
        <div className="csc-tags">
          {design.tags.map(tag => <span key={tag}>{tag}</span>)}
        </div>
        <div className="csc-meta-foot">
          <span className="csc-pages-count">{design.pages.length} interactive website previews</span>
          <button type="button" className="csc-open-btn" onClick={() => onOpen(design, 0)}>
            View Website <ArrowUpRight size={13} />
          </button>
        </div>
      </div>
    </motion.article>
  )
}

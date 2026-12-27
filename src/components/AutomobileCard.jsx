import { ArrowRight, ArrowUpRight, Layers, Lock, Search, Sparkles } from 'lucide-react'
import { motion } from 'framer-motion'
import { getCafePhotoUrl, handleCafeImageError } from '../data/cafeMedia.js'
import { formatINR } from '../utils/currency.js'
import '../styles/AutomobileCard.css'

/**
 * Desktop Browser Mockup Card for a complete Automobile website concept.
 * Renders browser chrome, brand nav, concept-unique hero layout (6 styles),
 * real vehicle cards with INR ex-showroom demo prices, colour dots, and footer strip.
 */
export default function AutomobileCard({ design, onOpen, index = 0 }) {
  const v0 = design.vehicles[0]
  const v1 = design.vehicles[1]
  const v2 = design.vehicles[2]
  const preview = design.vehicles.slice(0, 3)

  return (
    <motion.article
      className={`amc-card amc-theme-${design.palette} amc-hero-${design.heroStyle}`}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.42, delay: (index % 2) * 0.06 }}
    >
      <div
        role="button"
        tabIndex={0}
        className="amc-browser"
        onClick={() => onOpen(design, 0)}
        onKeyDown={e => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onOpen(design, 0)
          }
        }}
        aria-label={`View complete ${design.name} website (${design.pages.length} pages)`}
      >
        <div className="amc-chrome">
          <div className="amc-dots"><i /><i /><i /></div>
          <div className="amc-url"><Lock size={9} /> <span>https://{design.domain}</span></div>
          <div className="amc-pg-pill"><Layers size={9} /> {design.pages.length} pages</div>
        </div>

        <div className="amc-screen">
          <div className="amc-strip">
            <span><Sparkles size={7} /> {design.promoStrip}</span>
            <b>AUTO DEMO</b>
          </div>

          <div className="amc-nav">
            <b className="amc-brand"><i className="amc-mark" />{design.brand}</b>
            {design.navStyle === 'mega-search' ? (
              <div className="amc-nav-search">
                <Search size={7} /> <span>Search cars, bikes, EVs, SUVs...</span>
              </div>
            ) : (
              <div className="amc-links">
                {design.navLinks.slice(0, 4).map(link => <span key={link}>{link}</span>)}
              </div>
            )}
            <span className="amc-cta-mini">Test Drive</span>
          </div>

          {/* 6 Distinct Hero Compositions */}
          {design.heroStyle === 'cine' ? (
            <div className="amc-h-cine">
              <img src={getCafePhotoUrl(v0.image, 880, 82)} alt={design.brand} loading="lazy" onError={e => handleCafeImageError(e, design.brand)} />
              <div className="amc-scrim" />
              <div className="amc-h-copy">
                <small>{design.hero.eyebrow}</small>
                <strong>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</strong>
                <p>{design.hero.subcopy}</p>
                <div className="amc-h-btns">
                  <i className="amc-b-pri">{design.hero.ctaPrimary}</i>
                  <i className="amc-b-sec light">{design.hero.ctaSecondary}</i>
                </div>
              </div>
            </div>
          ) : design.heroStyle === 'ev' ? (
            <div className="amc-h-ev">
              <div className="amc-h-copy">
                <small>{design.hero.eyebrow}</small>
                <strong>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</strong>
                <p>{design.hero.subcopy}</p>
                <div className="amc-ev-stats">
                  <div><b>520 km</b><span>Est. Range</span></div>
                  <div><b>78 kWh</b><span>Pack Demo</span></div>
                  <div><b>DC Fast</b><span>Ready</span></div>
                </div>
              </div>
              <div className="amc-split-img">
                <img src={getCafePhotoUrl(v0.image, 620, 80)} alt={v0.name} loading="lazy" onError={e => handleCafeImageError(e, v0.name)} />
                <span>{v0.mileage}</span>
              </div>
            </div>
          ) : design.heroStyle === 'search' ? (
            <div className="amc-h-search">
              <div className="amc-h-copy">
                <small>{design.hero.eyebrow}</small>
                <strong>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</strong>
                <div className="amc-search-box">
                  <span>Search model, fuel type, budget...</span>
                  <b>Explore</b>
                </div>
              </div>
              <div className="amc-split-img">
                <img src={getCafePhotoUrl(v0.image, 620, 80)} alt={v0.name} loading="lazy" onError={e => handleCafeImageError(e, v0.name)} />
                <span>{v0.badge}</span>
              </div>
            </div>
          ) : design.heroStyle === 'strip' ? (
            <div className="amc-h-strip">
              <div className="amc-strip-top">
                <div className="amc-h-copy">
                  <small>{design.hero.eyebrow}</small>
                  <strong>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</strong>
                </div>
                <i className="amc-b-pri">{design.hero.ctaPrimary}</i>
              </div>
              <div className="amc-strip-grid">
                {preview.map(v => (
                  <img key={v.id} src={getCafePhotoUrl(v.image, 360, 76)} alt={v.name} loading="lazy" onError={e => handleCafeImageError(e, v.name)} />
                ))}
              </div>
            </div>
          ) : design.heroStyle === 'mosaic' ? (
            <div className="amc-h-mosaic">
              <div className="amc-h-copy">
                <small>{design.hero.eyebrow}</small>
                <strong>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</strong>
                <p>{design.hero.subcopy}</p>
                <div className="amc-h-btns">
                  <i className="amc-b-pri">{design.hero.ctaPrimary}</i>
                </div>
              </div>
              <div className="amc-mosaic-grid">
                <img className="m-a" src={getCafePhotoUrl(v0.image, 480, 78)} alt={v0.name} loading="lazy" onError={e => handleCafeImageError(e, v0.name)} />
                <img src={getCafePhotoUrl(v1.image, 360, 76)} alt={v1.name} loading="lazy" onError={e => handleCafeImageError(e, v1.name)} />
                <img src={getCafePhotoUrl(v2.image, 360, 76)} alt={v2.name} loading="lazy" onError={e => handleCafeImageError(e, v2.name)} />
              </div>
            </div>
          ) : (
            <div className="amc-h-split">
              <div className="amc-h-copy">
                <small>{design.hero.eyebrow}</small>
                <strong>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</strong>
                <p>{design.hero.subcopy}</p>
                <div className="amc-h-btns">
                  <i className="amc-b-pri">{design.hero.ctaPrimary}</i>
                  <i className="amc-b-sec">{design.hero.ctaSecondary}</i>
                </div>
              </div>
              <div className="amc-split-img">
                <img src={getCafePhotoUrl(v0.image, 620, 80)} alt={v0.name} loading="lazy" onError={e => handleCafeImageError(e, v0.name)} />
                <span>{v0.category}</span>
              </div>
            </div>
          )}

          {/* Vehicle Shelf inside mockup */}
          <div className="amc-shelf">
            <div className="amc-shelf-head">
              <b>{design.shelfTitle}</b>
              <span>All Models ({design.vehicles.length}) <ArrowRight size={7} /></span>
            </div>
            <div className="amc-veh-grid">
              {preview.map(item => (
                <div className="amc-veh" key={item.id}>
                  <div className="amc-veh-img">
                    <img src={getCafePhotoUrl(item.image, 360, 75)} alt={item.name} loading="lazy" onError={e => handleCafeImageError(e, item.name)} />
                    <span className="amc-veh-tag">{item.badge}</span>
                  </div>
                  <div className="amc-veh-body">
                    <strong>{item.name}</strong>
                    <span className="amc-veh-meta">{item.fuel} · {item.transmission}</span>
                    <div className="amc-veh-foot">
                      <em>{formatINR(item.price)}</em>
                      <div>
                        {item.colors.slice(0, 3).map(c => <i key={c.name} style={{ background: c.hex }} />)}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="amc-foot">
            <span>{design.brand} · {design.domain}</span>
            <span>Sample ex-showroom demo data</span>
          </div>
        </div>
      </div>

      {/* Portfolio Metadata */}
      <div className="amc-meta">
        <div className="amc-meta-top">
          <div>
            <span className="amc-num">CONCEPT {design.number}</span>
            <h3>{design.name}</h3>
          </div>
          <span className="amc-cat-pill">{design.designCategory}</span>
        </div>
        <p>{design.description}</p>
        <div className="amc-tags">
          {design.tags.map(tag => <span key={tag}>{tag}</span>)}
        </div>
        <div className="amc-meta-foot">
          <span className="amc-pages-count">{design.pages.length} interactive website previews</span>
          <button type="button" className="amc-open-btn" onClick={() => onOpen(design, 0)}>
            View Website <ArrowUpRight size={13} />
          </button>
        </div>
      </div>
    </motion.article>
  )
}

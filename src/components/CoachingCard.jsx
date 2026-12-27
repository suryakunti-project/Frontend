import { ArrowUpRight, BookOpen, Layers, Lock } from 'lucide-react'
import { getCafePhotoUrl, handleCafeImageError } from '../data/cafeMedia.js'
import { formatINR } from '../utils/currency.js'
import '../styles/CoachingCard.css'

// Desktop browser-frame homepage preview card for each Coaching Institute website concept.
export default function CoachingCard({ concept, onOpen }) {
  const {
    number, name, brand, logo, domain, category, theme, heroStyle, stripText, stripBadge,
    eyebrow, headline, tagline, ctaPrimary, ctaSecondary, heroNote,
    tags, summary, heroPhoto, courses, pages,
  } = concept

  const previewCourses = courses.slice(0, 3)
  const heroUrl = getCafePhotoUrl(heroPhoto, 640, 80)
  const photoAt = (idx) => getCafePhotoUrl(courses[idx % courses.length].image, 440, 78)
  const handleKey = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onOpen(concept, 0)
    }
  }

  return (
    <article className={`cic-card cic-theme-${theme}`}>
      <div
        className="cic-browser"
        role="button"
        tabIndex={0}
        aria-label={`Open ${name} website concept (${brand})`}
        onClick={() => onOpen(concept, 0)}
        onKeyDown={handleKey}
      >
        {/* Browser Chrome */}
        <div className="cic-chrome">
          <div className="cic-dots"><i /><i /><i /></div>
          <div className="cic-url"><Lock size={8} /> {domain}</div>
          <span className="cic-pg-pill"><Layers size={8} /> {pages.length} Pages</span>
        </div>

        {/* Simulated Homepage Screen */}
        <div className="cic-screen">
          <div className="cic-strip">
            <span><BookOpen size={9} /> {stripText}</span>
            <b>{stripBadge}</b>
          </div>

          <div className="cic-nav">
            <span className="cic-brand"><i className="cic-badge-logo">{logo}</i>{brand}</span>
            <div className="cic-links">
              <span>Courses</span>
              <span>Batches</span>
              <span>Mock Test</span>
              <span>Mentors</span>
            </div>
            <span className="cic-cta-mini">{ctaPrimary}</span>
          </div>

          {/* 6 Distinct Hero Layouts */}
          {heroStyle === 'full' && (
            <div className="cic-h-full">
              <img src={heroUrl} alt={`${brand} preview`} loading="lazy" onError={e => handleCafeImageError(e, brand)} />
              <div className="cic-scrim" />
              <div className="cic-h-copy">
                <small>{eyebrow}</small>
                <strong>{headline.map(l => <span key={l}>{l}</span>)}</strong>
                <p>{tagline}</p>
                <div className="cic-h-btns">
                  <em className="cic-b-pri">{ctaPrimary}</em>
                  <em className="cic-b-sec light">{ctaSecondary}</em>
                </div>
              </div>
            </div>
          )}

          {heroStyle === 'split' && (
            <div className="cic-h-split">
              <div className="cic-h-copy">
                <small>{eyebrow}</small>
                <strong>{headline.map(l => <span key={l}>{l}</span>)}</strong>
                <p>{tagline}</p>
                <div className="cic-h-btns">
                  <em className="cic-b-pri">{ctaPrimary}</em>
                  <em className="cic-b-sec">{ctaSecondary}</em>
                </div>
              </div>
              <div className="cic-split-img">
                <img src={heroUrl} alt={`${brand} preview`} loading="lazy" onError={e => handleCafeImageError(e, brand)} />
                <span>{heroNote}</span>
              </div>
            </div>
          )}

          {heroStyle === 'editorial' && (
            <div className="cic-h-editorial">
              <div className="cic-ed-top">
                <div className="cic-h-copy" style={{ maxWidth: '72%' }}>
                  <small>{eyebrow}</small>
                  <strong>{headline.join(' ')}</strong>
                </div>
                <em className="cic-b-pri">{ctaPrimary}</em>
              </div>
              <div className="cic-ed-strip">
                <img src={heroUrl} alt={`${brand} preview`} loading="lazy" onError={e => handleCafeImageError(e, brand)} />
                <span>{heroNote}</span>
              </div>
            </div>
          )}

          {heroStyle === 'grid' && (
            <div className="cic-h-grid">
              <div className="cic-h-copy">
                <small>{eyebrow}</small>
                <strong>{headline.map(l => <span key={l}>{l}</span>)}</strong>
                <p>{tagline}</p>
                <div className="cic-h-btns">
                  <em className="cic-b-pri">{ctaPrimary}</em>
                  <em className="cic-b-sec">{ctaSecondary}</em>
                </div>
              </div>
              <div className="cic-grid-imgs">
                <img src={photoAt(0)} alt={courses[0].title} loading="lazy" onError={e => handleCafeImageError(e, courses[0].title)} />
                <img src={photoAt(1)} alt={courses[1].title} loading="lazy" onError={e => handleCafeImageError(e, courses[1].title)} />
                <img src={photoAt(2)} alt={courses[2].title} loading="lazy" onError={e => handleCafeImageError(e, courses[2].title)} />
              </div>
            </div>
          )}

          {heroStyle === 'mosaic' && (
            <div className="cic-h-mosaic">
              <div className="cic-h-copy">
                <small>{eyebrow}</small>
                <strong>{headline.map(l => <span key={l}>{l}</span>)}</strong>
                <p>{tagline}</p>
                <div className="cic-h-btns">
                  <em className="cic-b-pri">{ctaPrimary}</em>
                  <em className="cic-b-sec">{ctaSecondary}</em>
                </div>
              </div>
              <div className="cic-mosaic-grid">
                <img className="m-a" src={photoAt(0)} alt={courses[0].title} loading="lazy" onError={e => handleCafeImageError(e, courses[0].title)} />
                <img src={photoAt(1)} alt={courses[1].title} loading="lazy" onError={e => handleCafeImageError(e, courses[1].title)} />
                <img src={photoAt(2)} alt={courses[2].title} loading="lazy" onError={e => handleCafeImageError(e, courses[2].title)} />
              </div>
            </div>
          )}

          {heroStyle === 'search' && (
            <div className="cic-h-search">
              <div className="cic-h-copy">
                <small>{eyebrow}</small>
                <strong>{headline.map(l => <span key={l}>{l}</span>)}</strong>
                <p>{tagline}</p>
                <div className="cic-search-box">
                  <span>Search exam, subject or batch…</span>
                  <b>Find</b>
                </div>
              </div>
              <div className="cic-split-img">
                <img src={heroUrl} alt={`${brand} preview`} loading="lazy" onError={e => handleCafeImageError(e, brand)} />
                <span>{heroNote}</span>
              </div>
            </div>
          )}

          {/* Course Shelf */}
          <div className="cic-shelf">
            <div className="cic-shelf-head">
              <b>Popular Courses (Sample ₹)</b>
              <span>All {courses.length} <ArrowUpRight size={9} /></span>
            </div>
            <div className="cic-course-grid">
              {previewCourses.map(c => (
                <div key={c.id} className="cic-course">
                  <div className="cic-course-img">
                    <img src={getCafePhotoUrl(c.image, 360, 75)} alt={c.title} loading="lazy" onError={e => handleCafeImageError(e, c.title)} />
                    <span className="cic-course-tag">{c.badge}</span>
                  </div>
                  <div className="cic-course-body">
                    <strong>{c.title}</strong>
                    <span className="cic-course-meta">{c.format} • {c.duration}</span>
                    <div className="cic-course-foot">
                      <em>{formatINR(c.fee)}</em>
                      <i>Demo</i>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="cic-foot">
            <span>{brand} • Fictional Coaching Demo</span>
            <span>No real ranks, jobs or admissions guaranteed</span>
          </div>
        </div>
      </div>

      {/* Outer Card Details */}
      <div className="cic-meta">
        <div className="cic-meta-top">
          <div>
            <span className="cic-num">CONCEPT {number} • {brand.toUpperCase()}</span>
            <h3>{name}</h3>
          </div>
          <span className="cic-cat-pill">{category}</span>
        </div>
        <p>{summary}</p>
        <div className="cic-tags">
          {tags.map(t => <span key={t}>{t}</span>)}
        </div>
        <div className="cic-meta-foot">
          <span className="cic-pages-count">{pages.length} Interactive Pages • {courses.length} Courses</span>
          <button type="button" className="cic-open-btn" onClick={() => onOpen(concept, 0)}>
            View Website <ArrowUpRight size={13} />
          </button>
        </div>
      </div>
    </article>
  )
}

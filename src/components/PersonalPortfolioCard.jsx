import { ArrowUpRight, Layers, Lock } from 'lucide-react'
import { getCafePhotoUrl, handleCafeImageError } from '../data/cafeMedia.js'
import '../styles/PersonalPortfolioCard.css'

// Desktop browser-frame homepage preview card for each Personal Portfolio website concept.
export default function PersonalPortfolioCard({ concept, onOpen }) {
  const {
    number, name, person, monogram, role, domain, category, theme, heroStyle,
    eyebrow, headline, tagline, ctaPrimary, ctaSecondary, avatar,
    tags, summary, projects, pages,
  } = concept

  const avatarUrl = getCafePhotoUrl(avatar, 260, 82)
  const projImg = (idx, w = 440) => getCafePhotoUrl(projects[idx % projects.length].image, w, 78)
  const handleKey = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onOpen(concept, 0)
    }
  }

  return (
    <article className={`ppc-card ppc-theme-${theme}`}>
      <div
        className="ppc-browser"
        role="button"
        tabIndex={0}
        aria-label={`Open ${name} (${person})`}
        onClick={() => onOpen(concept, 0)}
        onKeyDown={handleKey}
      >
        {/* Browser Chrome */}
        <div className="ppc-chrome">
          <div className="ppc-dots"><i /><i /><i /></div>
          <div className="ppc-url"><Lock size={8} /> {domain}</div>
          <span className="ppc-pg-pill"><Layers size={8} /> {pages.length} Pages</span>
        </div>

        {/* Simulated Website Screen */}
        <div className="ppc-screen">
          <div className="ppc-nav">
            <span className="ppc-brand"><i className="ppc-mono">{monogram}</i>{person}</span>
            <div className="ppc-links">
              <span>Work</span>
              <span>Skills</span>
              <span>CV</span>
              <span>Contact</span>
            </div>
            <span className="ppc-cta-mini">{ctaPrimary}</span>
          </div>

          {/* 6 Distinct Hero Layouts */}
          {heroStyle === 'terminal' && (
            <div className="ppc-h-terminal">
              <div className="ppc-h-copy">
                <small>{eyebrow}</small>
                <strong>{headline.map(l => <span key={l}>{l}</span>)}</strong>
                <p>{tagline}</p>
                <div className="ppc-h-btns">
                  <em className="ppc-b-pri">{ctaPrimary}</em>
                  <em className="ppc-b-sec">{ctaSecondary}</em>
                </div>
              </div>
              <div className="ppc-term-box">
                <div><b>$</b> whoami</div>
                <div>{person}</div>
                <div><b>$</b> stack --core</div>
                <div>React · Node · SQL</div>
                <div><b>$</b> status</div>
                <div>Demo Portfolio Ready</div>
              </div>
            </div>
          )}

          {heroStyle === 'split' && (
            <div className="ppc-h-split">
              <div className="ppc-h-copy">
                <small>{eyebrow}</small>
                <strong>{headline.map(l => <span key={l}>{l}</span>)}</strong>
                <p>{tagline}</p>
                <div className="ppc-h-btns">
                  <em className="ppc-b-pri">{ctaPrimary}</em>
                  <em className="ppc-b-sec">{ctaSecondary}</em>
                </div>
              </div>
              <div className="ppc-portrait-box">
                <img src={avatarUrl} alt={person} loading="lazy" onError={e => handleCafeImageError(e, person)} />
                <div>
                  <strong>{person}</strong>
                  <span>{role}</span>
                  <span>{concept.location}</span>
                </div>
              </div>
            </div>
          )}

          {heroStyle === 'editorial' && (
            <div className="ppc-h-editorial">
              <div className="ppc-ed-top">
                <div className="ppc-h-copy" style={{ maxWidth: '76%' }}>
                  <small>{eyebrow}</small>
                  <strong>{headline.join(' ')}</strong>
                </div>
                <img className="ppc-ed-avatar" src={avatarUrl} alt={person} loading="lazy" onError={e => handleCafeImageError(e, person)} />
              </div>
              <div className="ppc-ed-strip">
                <img src={projImg(0, 680)} alt={projects[0].title} loading="lazy" onError={e => handleCafeImageError(e, projects[0].title)} />
              </div>
            </div>
          )}

          {heroStyle === 'minimal' && (
            <div className="ppc-h-minimal">
              <img className="ppc-min-avatar" src={avatarUrl} alt={person} loading="lazy" onError={e => handleCafeImageError(e, person)} />
              <div className="ppc-h-copy">
                <small>{eyebrow}</small>
                <strong style={{ alignItems: 'center' }}>{headline.join(' ')}</strong>
                <p style={{ margin: '0 auto' }}>{tagline}</p>
              </div>
            </div>
          )}

          {heroStyle === 'mosaic' && (
            <div className="ppc-h-mosaic">
              <div className="ppc-h-copy">
                <small>{eyebrow}</small>
                <strong>{headline.map(l => <span key={l}>{l}</span>)}</strong>
                <p>{tagline}</p>
                <div className="ppc-h-btns">
                  <em className="ppc-b-pri">{ctaPrimary}</em>
                  <em className="ppc-b-sec">{ctaSecondary}</em>
                </div>
              </div>
              <div className="ppc-mosaic-grid">
                <img className="m-a" src={projImg(0)} alt={projects[0].title} loading="lazy" onError={e => handleCafeImageError(e, projects[0].title)} />
                <img src={projImg(1)} alt={projects[1].title} loading="lazy" onError={e => handleCafeImageError(e, projects[1].title)} />
                <img src={projImg(2)} alt={projects[2].title} loading="lazy" onError={e => handleCafeImageError(e, projects[2].title)} />
              </div>
            </div>
          )}

          {heroStyle === 'full' && (
            <div className="ppc-h-full">
              <img src={projImg(0, 680)} alt={projects[0].title} loading="lazy" onError={e => handleCafeImageError(e, person)} />
              <div className="ppc-scrim" />
              <div className="ppc-h-copy">
                <small>{eyebrow}</small>
                <strong>{headline.map(l => <span key={l}>{l}</span>)}</strong>
                <p>{tagline}</p>
                <div className="ppc-h-btns">
                  <em className="ppc-b-pri">{ctaPrimary}</em>
                  <em className="ppc-b-sec light">{ctaSecondary}</em>
                </div>
              </div>
            </div>
          )}

          {/* Featured projects shelf */}
          <div className="ppc-shelf">
            <div className="ppc-shelf-head">
              <b>Selected Case Studies</b>
              <span>All {projects.length} <ArrowUpRight size={9} /></span>
            </div>
            <div className="ppc-proj-row">
              {projects.slice(0, 3).map(p => (
                <div key={p.title} className="ppc-proj">
                  <img src={getCafePhotoUrl(p.image, 340, 75)} alt={p.title} loading="lazy" onError={e => handleCafeImageError(e, p.title)} />
                  <div>
                    <strong>{p.title}</strong>
                    <span>{p.cat} • {p.year}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="ppc-foot">
            <span>{person} • Fictional Personal Portfolio Demo</span>
            <span>Interactive Case Studies &amp; CV</span>
          </div>
        </div>
      </div>

      {/* Outer Card Details */}
      <div className="ppc-meta">
        <div className="ppc-meta-top">
          <div>
            <span className="ppc-num">CONCEPT {number} • {person.toUpperCase()}</span>
            <h3>{name}</h3>
          </div>
          <span className="ppc-cat-pill">{category}</span>
        </div>
        <p>{summary}</p>
        <div className="ppc-tags">
          {tags.map(t => <span key={t}>{t}</span>)}
        </div>
        <div className="ppc-meta-foot">
          <span className="ppc-pages-count">{pages.length} Interactive Pages • {projects.length} Case Studies</span>
          <button type="button" className="ppc-open-btn" onClick={() => onOpen(concept, 0)}>
            View Portfolio <ArrowUpRight size={13} />
          </button>
        </div>
      </div>
    </article>
  )
}

import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, Camera, Compass, Info, Layers } from 'lucide-react'
import { photographyFilterGroups, photographyPortfolio } from '../data/photographyPortfolio.js'
import PhotographyCard from './PhotographyCard.jsx'
import PhotographyViewer from './PhotographyViewer.jsx'
import '../styles/PhotographyShowcase.css'

export default function PhotographyShowcase() {
  const [activeGroup, setActiveGroup] = useState('all')
  const [activeConcept, setActiveConcept] = useState(null)
  const [initialPage, setInitialPage] = useState(0)
  const savedScrollY = useRef(0)

  const filtered = useMemo(() => {
    if (activeGroup === 'all') return photographyPortfolio
    return photographyPortfolio.filter(c => c.group === activeGroup)
  }, [activeGroup])

  const totalPages = useMemo(
    () => photographyPortfolio.reduce((sum, c) => sum + c.pages.length, 0),
    []
  )
  const totalPhotos = useMemo(
    () => photographyPortfolio.reduce((sum, c) => sum + c.gallery.length, 0),
    []
  )

  const openViewer = (concept, pageIndex = 0) => {
    savedScrollY.current = window.scrollY
    setInitialPage(pageIndex)
    setActiveConcept(concept)
  }

  const closeViewer = () => setActiveConcept(null)

  useEffect(() => {
    if (!activeConcept) {
      document.body.style.overflow = ''
      if (savedScrollY.current > 0) {
        requestAnimationFrame(() => window.scrollTo(0, savedScrollY.current))
      }
      return
    }
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [activeConcept])

  return (
    <div className="php-page">
      <header className="php-nav">
        <a className="php-back" href="/"><ArrowLeft size={14} /> Back to WebStudio</a>
        <a className="php-mark" href="/"><span>W</span> WebStudio</a>
        <span className="php-note"><Info size={13} /> Sample Demo Studios</span>
      </header>

      <section className="php-hero">
        <div className="php-hero-copy">
          <span className="php-eyebrow"><Camera size={13} /> PHOTOGRAPHY SHOWCASE</span>
          <h1>Photography Studio <em>Website Designs</em></h1>
          <p>
            Explore 10 unique photography portfolio websites — weddings, fashion editorials, travel &amp; landscapes,
            product shoots, food styling, corporate events, wildlife, architecture, newborn &amp; family portraits,
            and a flagship multi-service collective. Every studio features its own palette, gallery layout,
            fullscreen lightbox, interactive Before/After editing slider, INR packages, and demo booking flow.
          </p>
        </div>

        <div className="php-hero-stats" aria-label="Photography showcase summary">
          <div><strong>{photographyPortfolio.length}</strong><span>Studios</span></div>
          <i />
          <div><strong>{totalPages}</strong><span>Interactive Pages</span></div>
          <i />
          <div><strong>{totalPhotos}</strong><span>Unique Frames</span></div>
        </div>
      </section>

      <section className="php-collection">
        <div className="php-head">
          <div>
            <span><Layers size={12} /> COMPLETE STUDIO MOCKUPS</span>
            <h2>Select a Photography Studio Concept</h2>
          </div>

          <div className="php-filters" role="tablist" aria-label="Filter photography studios">
            {photographyFilterGroups.map(g => (
              <button
                key={g.id}
                type="button"
                role="tab"
                aria-selected={activeGroup === g.id}
                className={activeGroup === g.id ? 'is-active' : ''}
                onClick={() => setActiveGroup(g.id)}
              >
                {g.label}
              </button>
            ))}
          </div>
        </div>

        <div className="php-grid">
          {filtered.map(concept => (
            <PhotographyCard key={concept.id} concept={concept} onOpen={openViewer} />
          ))}
        </div>
      </section>

      <footer className="php-footer">
        <span><Compass size={13} /> WebStudio • Photography Showcase • Sample ₹ pricing &amp; frontend-only demos</span>
        <a href="/"><ArrowLeft size={12} /> Return to Homepage</a>
      </footer>

      {activeConcept && (
        <PhotographyViewer
          concept={activeConcept}
          initialPage={initialPage}
          onClose={closeViewer}
        />
      )}
    </div>
  )
}

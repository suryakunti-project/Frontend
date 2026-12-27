import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, Compass, Dumbbell, Info, Layers } from 'lucide-react'
import { gymFilterGroups, gymPortfolio } from '../data/gymPortfolio.js'
import GymCard from './GymCard.jsx'
import GymViewer from './GymViewer.jsx'
import '../styles/GymShowcase.css'

export default function GymShowcase() {
  const [activeGroup, setActiveGroup] = useState('all')
  const [activeConcept, setActiveConcept] = useState(null)
  const [initialPage, setInitialPage] = useState(0)
  const savedScrollY = useRef(0)

  const filtered = useMemo(() => {
    if (activeGroup === 'all') return gymPortfolio
    return gymPortfolio.filter(c => c.group === activeGroup)
  }, [activeGroup])

  const totalPages = useMemo(
    () => gymPortfolio.reduce((sum, c) => sum + c.pages.length, 0),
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
    <div className="gyp-page">
      <header className="gyp-nav">
        <a className="gyp-back" href="/"><ArrowLeft size={14} /> Back to WebStudio</a>
        <a className="gyp-mark" href="/"><span>W</span> WebStudio</a>
        <span className="gyp-note"><Info size={13} /> Sample Demo Clubs</span>
      </header>

      <section className="gyp-hero">
        <div className="gyp-hero-copy">
          <span className="gyp-eyebrow"><Dumbbell size={13} /> GYM &amp; FITNESS SHOWCASE</span>
          <h1>Gym &amp; Fitness <em>Website Designs</em></h1>
          <p>
            Explore 10 unique fitness website concepts — commercial gyms, luxury studios, personal trainers,
            CrossFit boxes, yoga sanctuaries, women’s studios, bodybuilding gyms, boxing academies, athletic labs,
            and multi-branch fitness clubs. Every concept includes interactive memberships in ₹, class schedules,
            trainers, gallery lightboxes, and validated demo enquiry forms.
          </p>
        </div>

        <div className="gyp-hero-stats" aria-label="Gym & Fitness showcase summary">
          <div><strong>{gymPortfolio.length}</strong><span>Clubs</span></div>
          <i />
          <div><strong>{totalPages}</strong><span>Interactive Pages</span></div>
          <i />
          <div><strong>50</strong><span>Unique Photos</span></div>
        </div>
      </section>

      <section className="gyp-collection">
        <div className="gyp-head">
          <div>
            <span><Layers size={12} /> COMPLETE FITNESS MOCKUPS</span>
            <h2>Select a Gym &amp; Fitness Concept</h2>
          </div>

          <div className="gyp-filters" role="tablist" aria-label="Filter gym concepts">
            {gymFilterGroups.map(g => (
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

        <div className="gyp-grid">
          {filtered.map(concept => (
            <GymCard key={concept.id} concept={concept} onOpen={openViewer} />
          ))}
        </div>
      </section>

      <footer className="gyp-footer">
        <span><Compass size={13} /> WebStudio • Gym &amp; Fitness Showcase • Sample ₹ pricing &amp; frontend-only demos</span>
        <a href="/"><ArrowLeft size={12} /> Return to Homepage</a>
      </footer>

      {activeConcept && (
        <GymViewer
          concept={activeConcept}
          initialPage={initialPage}
          onClose={closeViewer}
        />
      )}
    </div>
  )
}

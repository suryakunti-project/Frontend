import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, BookOpen, Compass, Info, Layers } from 'lucide-react'
import { coachingFilterGroups, coachingPortfolio } from '../data/coachingPortfolio.js'
import CoachingCard from './CoachingCard.jsx'
import CoachingViewer from './CoachingViewer.jsx'
import '../styles/CoachingShowcase.css'

export default function CoachingShowcase() {
  const [activeGroup, setActiveGroup] = useState('all')
  const [activeConcept, setActiveConcept] = useState(null)
  const [initialPage, setInitialPage] = useState(0)
  const savedScrollY = useRef(0)

  const filtered = useMemo(() => {
    if (activeGroup === 'all') return coachingPortfolio
    return coachingPortfolio.filter(c => c.group === activeGroup)
  }, [activeGroup])

  const totalPages = useMemo(
    () => coachingPortfolio.reduce((sum, c) => sum + c.pages.length, 0),
    []
  )
  const totalCourses = useMemo(
    () => coachingPortfolio.reduce((sum, c) => sum + c.courses.length, 0),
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
    <div className="cip-page">
      <header className="cip-nav">
        <a className="cip-back" href="/"><ArrowLeft size={14} /> Back to WebStudio</a>
        <a className="cip-mark" href="/"><span>W</span> WebStudio</a>
        <span className="cip-note"><Info size={13} /> Sample Demo Data Only</span>
      </header>

      <section className="cip-hero">
        <div className="cip-hero-copy">
          <span className="cip-eyebrow"><BookOpen size={13} /> COACHING INSTITUTE SHOWCASE</span>
          <h1>Coaching &amp; Prep <em>Website Designs</em></h1>
          <p>
            Explore 10 unique coaching academy websites spanning engineering &amp; medical entrance prep, civil
            services, SSC/railway &amp; banking exams, school tuition (Classes 6–12), coding bootcamps, spoken English,
            career skills, and multi-subject institutes. Every name, ₹ fee, batch schedule, mock test, and booking
            confirmation is fictional frontend demo data.
          </p>
        </div>

        <div className="cip-hero-stats" aria-label="Coaching Institute showcase summary">
          <div><strong>{coachingPortfolio.length}</strong><span>Academies</span></div>
          <i />
          <div><strong>{totalPages}</strong><span>Interactive Pages</span></div>
          <i />
          <div><strong>{totalCourses}</strong><span>Demo Courses</span></div>
        </div>
      </section>

      <section className="cip-collection">
        <div className="cip-head">
          <div>
            <span><Layers size={12} /> COMPLETE ACADEMY MOCKUPS</span>
            <h2>Select a Coaching Institute Concept</h2>
          </div>

          <div className="cip-filters" role="tablist" aria-label="Filter coaching concepts">
            {coachingFilterGroups.map(g => (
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

        <div className="cip-grid">
          {filtered.map(concept => (
            <CoachingCard key={concept.id} concept={concept} onOpen={openViewer} />
          ))}
        </div>
      </section>

      <footer className="cip-footer">
        <span><Compass size={13} /> WebStudio • Coaching Institute Showcase • Sample ₹ pricing &amp; frontend-only demos</span>
        <a href="/"><ArrowLeft size={12} /> Return to Homepage</a>
      </footer>

      {activeConcept && (
        <CoachingViewer
          concept={activeConcept}
          initialPage={initialPage}
          onClose={closeViewer}
        />
      )}
    </div>
  )
}

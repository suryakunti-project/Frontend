import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, Compass, GraduationCap, Info, Layers } from 'lucide-react'
import { educationFilterGroups, schoolCollegePortfolio } from '../data/schoolCollegePortfolio.js'
import SchoolCollegeCard from './SchoolCollegeCard.jsx'
import SchoolCollegeViewer from './SchoolCollegeViewer.jsx'
import '../styles/SchoolCollegeShowcase.css'

export default function SchoolCollegeShowcase() {
  const [activeGroup, setActiveGroup] = useState('all')
  const [activeConcept, setActiveConcept] = useState(null)
  const [initialPage, setInitialPage] = useState(0)
  const savedScrollY = useRef(0)

  const filtered = useMemo(() => {
    if (activeGroup === 'all') return schoolCollegePortfolio
    return schoolCollegePortfolio.filter(c => c.group === activeGroup)
  }, [activeGroup])

  const totalPages = useMemo(
    () => schoolCollegePortfolio.reduce((sum, c) => sum + c.pages.length, 0),
    []
  )
  const totalProgrammes = useMemo(
    () => schoolCollegePortfolio.reduce((sum, c) => sum + c.programmes.length, 0),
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
    <div className="edp-page">
      <header className="edp-nav">
        <a className="edp-back" href="/"><ArrowLeft size={14} /> Back to WebStudio</a>
        <a className="edp-mark" href="/"><span>W</span> WebStudio</a>
        <span className="edp-note"><Info size={13} /> Fictional Demo Institutions</span>
      </header>

      <section className="edp-hero">
        <div className="edp-hero-copy">
          <span className="edp-eyebrow"><GraduationCap size={13} /> SCHOOL &amp; COLLEGE SHOWCASE</span>
          <h1>Education &amp; Campus <em>Website Designs</em></h1>
          <p>
            Explore 10 complete, visually distinct educational institution websites — covering international,
            CBSE-style, and Bengali-medium schools, engineering, medical, management, and multi-disciplinary colleges,
            a research university, competitive coaching, and a multi-campus education group. All institutions,
            notices, ₹ fees, and admissions flows are frontend demos with no real accreditation claimed.
          </p>
        </div>

        <div className="edp-hero-stats" aria-label="School & College showcase summary">
          <div><strong>{schoolCollegePortfolio.length}</strong><span>Institutions</span></div>
          <i />
          <div><strong>{totalPages}</strong><span>Interactive Pages</span></div>
          <i />
          <div><strong>{totalProgrammes}</strong><span>Programmes</span></div>
        </div>
      </section>

      <section className="edp-collection">
        <div className="edp-head">
          <div>
            <span><Layers size={12} /> COMPLETE INSTITUTION MOCKUPS</span>
            <h2>Select an Educational Website Concept</h2>
          </div>

          <div className="edp-filters" role="tablist" aria-label="Filter educational concepts">
            {educationFilterGroups.map(g => (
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

        <div className="edp-grid">
          {filtered.map(concept => (
            <SchoolCollegeCard key={concept.id} concept={concept} onOpen={openViewer} />
          ))}
        </div>
      </section>

      <footer className="edp-footer">
        <span><Compass size={13} /> WebStudio • School &amp; College Showcase • Sample data &amp; frontend-only demos</span>
        <a href="/"><ArrowLeft size={12} /> Return to Homepage</a>
      </footer>

      {activeConcept && (
        <SchoolCollegeViewer
          concept={activeConcept}
          initialPage={initialPage}
          onClose={closeViewer}
        />
      )}
    </div>
  )
}

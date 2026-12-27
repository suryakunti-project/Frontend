import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, Compass, Info, Layers, UsersRound } from 'lucide-react'
import { personalFilterGroups, personalPortfolioData } from '../data/personalPortfolioData.js'
import PersonalPortfolioCard from './PersonalPortfolioCard.jsx'
import PersonalPortfolioViewer from './PersonalPortfolioViewer.jsx'
import '../styles/PersonalPortfolioShowcase.css'

export default function PersonalPortfolioShowcase() {
  const [activeGroup, setActiveGroup] = useState('all')
  const [activeConcept, setActiveConcept] = useState(null)
  const [initialPage, setInitialPage] = useState(0)
  const savedScrollY = useRef(0)

  const filtered = useMemo(() => {
    if (activeGroup === 'all') return personalPortfolioData
    return personalPortfolioData.filter(c => c.group === activeGroup)
  }, [activeGroup])

  const totalPages = useMemo(
    () => personalPortfolioData.reduce((sum, c) => sum + c.pages.length, 0),
    []
  )
  const totalProjects = useMemo(
    () => personalPortfolioData.reduce((sum, c) => sum + c.projects.length, 0),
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
    <div className="ppp-page">
      <header className="ppp-nav">
        <a className="ppp-back" href="/"><ArrowLeft size={14} /> Back to WebStudio</a>
        <a className="ppp-mark" href="/"><span>W</span> WebStudio</a>
        <span className="ppp-note"><Info size={13} /> Fictional Demo Personas</span>
      </header>

      <section className="ppp-hero">
        <div className="ppp-hero-copy">
          <span className="ppp-eyebrow"><UsersRound size={13} /> PERSONAL PORTFOLIO SHOWCASE</span>
          <h1>Personal Brand <em>Portfolio Designs</em></h1>
          <p>
            Explore 10 unique personal portfolio websites built for developers, UI/UX &amp; graphic designers,
            photographers, digital marketers, video editors, freelancers, students, architects, and creative directors.
            Every portfolio includes distinct typography, case-study modals, interactive timelines, resume previews,
            a light/dark theme toggle, and validated demo contact forms.
          </p>
        </div>

        <div className="ppp-hero-stats" aria-label="Personal Portfolio showcase summary">
          <div><strong>{personalPortfolioData.length}</strong><span>Portfolios</span></div>
          <i />
          <div><strong>{totalPages}</strong><span>Interactive Pages</span></div>
          <i />
          <div><strong>{totalProjects}</strong><span>Case Studies</span></div>
        </div>
      </section>

      <section className="ppp-collection">
        <div className="ppp-head">
          <div>
            <span><Layers size={12} /> COMPLETE PERSONAL WEBSITES</span>
            <h2>Pick a Personal Portfolio Concept</h2>
          </div>

          <div className="ppp-filters" role="tablist" aria-label="Filter personal portfolios">
            {personalFilterGroups.map(g => (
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

        <div className="ppp-grid">
          {filtered.map(concept => (
            <PersonalPortfolioCard key={concept.id} concept={concept} onOpen={openViewer} />
          ))}
        </div>
      </section>

      <footer className="ppp-footer">
        <span><Compass size={13} /> WebStudio • Personal Portfolio Showcase • Fictional personas &amp; frontend-only demos</span>
        <a href="/"><ArrowLeft size={12} /> Return to Homepage</a>
      </footer>

      {activeConcept && (
        <PersonalPortfolioViewer
          concept={activeConcept}
          initialPage={initialPage}
          onClose={closeViewer}
        />
      )}
    </div>
  )
}

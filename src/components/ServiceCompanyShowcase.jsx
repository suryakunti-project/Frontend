import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, Compass, Info, Layers, Settings } from 'lucide-react'
import { serviceCompanyPortfolio, serviceFilterGroups } from '../data/serviceCompanyPortfolio.js'
import ServiceCompanyCard from './ServiceCompanyCard.jsx'
import ServiceCompanyViewer from './ServiceCompanyViewer.jsx'
import '../styles/ServiceCompanyShowcase.css'

export default function ServiceCompanyShowcase() {
  const [activeGroup, setActiveGroup] = useState('all')
  const [activeConcept, setActiveConcept] = useState(null)
  const [initialPage, setInitialPage] = useState(0)
  const savedScrollY = useRef(0)

  const filtered = useMemo(() => {
    if (activeGroup === 'all') return serviceCompanyPortfolio
    return serviceCompanyPortfolio.filter(c => c.group === activeGroup)
  }, [activeGroup])

  const totalPages = useMemo(
    () => serviceCompanyPortfolio.reduce((sum, c) => sum + c.pages.length, 0),
    []
  )
  const totalServices = useMemo(
    () => serviceCompanyPortfolio.reduce((sum, c) => sum + c.services.length, 0),
    []
  )

  const openViewer = (concept, pageIndex = 0) => {
    savedScrollY.current = window.scrollY
    setInitialPage(pageIndex)
    setActiveConcept(concept)
  }

  const closeViewer = () => {
    setActiveConcept(null)
  }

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
    <div className="scp-page">
      <header className="scp-nav">
        <a className="scp-back" href="/"><ArrowLeft size={14} /> Back to WebStudio</a>
        <a className="scp-mark" href="/"><span>W</span> WebStudio</a>
        <span className="scp-note"><Info size={13} /> Sample Demo Data Only</span>
      </header>

      <section className="scp-hero">
        <div className="scp-hero-copy">
          <span className="scp-eyebrow"><Settings size={13} /> SERVICE COMPANY SHOWCASE</span>
          <h1>Service Business <em>Website Designs</em></h1>
          <p>
            Explore 10 complete, visually distinct service company website concepts — spanning home maintenance,
            cleaning, consulting, IT support, security, events, logistics, pest care, creative studios, and
            integrated multi-service groups. All names, ₹ estimates, FAQs, and booking forms are frontend demos.
          </p>
        </div>

        <div className="scp-hero-stats" aria-label="Service Company showcase summary">
          <div><strong>{serviceCompanyPortfolio.length}</strong><span>Unique Concepts</span></div>
          <i />
          <div><strong>{totalPages}</strong><span>Interactive Pages</span></div>
          <i />
          <div><strong>{totalServices}</strong><span>Demo Services</span></div>
        </div>
      </section>

      <section className="scp-collection">
        <div className="scp-head">
          <div>
            <span><Layers size={12} /> COMPLETE WEBSITE MOCKUPS</span>
            <h2>Pick a Service Business Concept</h2>
          </div>

          <div className="scp-filters" role="tablist" aria-label="Filter service company concepts">
            {serviceFilterGroups.map(g => (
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

        <div className="scp-grid">
          {filtered.map(concept => (
            <ServiceCompanyCard key={concept.id} concept={concept} onOpen={openViewer} />
          ))}
        </div>
      </section>

      <footer className="scp-footer">
        <span><Compass size={13} /> WebStudio • Service Company Showcase • Sample ₹ pricing &amp; frontend-only demos</span>
        <a href="/"><ArrowLeft size={12} /> Return to Homepage</a>
      </footer>

      {activeConcept && (
        <ServiceCompanyViewer
          concept={activeConcept}
          initialPage={initialPage}
          onClose={closeViewer}
        />
      )}
    </div>
  )
}

import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, HardHat, Layers, Monitor, Sparkles } from 'lucide-react'
import { constructionFilterGroups, constructionPortfolio } from '../data/constructionPortfolio.js'
import ConstructionCard from './ConstructionCard.jsx'
import ConstructionViewer from './ConstructionViewer.jsx'
import '../styles/ConstructionShowcase.css'

export default function ConstructionShowcase() {
  const [groupFilter, setGroupFilter] = useState('all')
  const [viewerState, setViewerState] = useState(null) // { design, pageIndex }
  const savedScrollY = useRef(0)

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [])

  useEffect(() => {
    if (!viewerState) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [viewerState])

  const openViewer = (design, pageIndex = 0) => {
    savedScrollY.current = window.scrollY
    setViewerState({ design, pageIndex })
  }

  const closeViewer = () => {
    const y = savedScrollY.current
    setViewerState(null)
    requestAnimationFrame(() => window.scrollTo({ top: y, behavior: 'instant' }))
  }

  const visibleConcepts = useMemo(() => {
    if (groupFilter === 'all') return constructionPortfolio
    return constructionPortfolio.filter(item => item.categoryGroup === groupFilter)
  }, [groupFilter])

  const totalPages = useMemo(() => constructionPortfolio.reduce((sum, d) => sum + d.pages.length, 0), [])
  const totalProjects = useMemo(() => constructionPortfolio.reduce((sum, d) => sum + d.projects.length, 0), [])

  return (
    <main className="csp-page">
      <header className="csp-nav">
        <a className="csp-back" href="/#categories"><ArrowLeft size={16} /> Back to Categories</a>
        <a className="csp-mark" href="/"><span>W</span> WebStudio</a>
        <span className="csp-note"><Sparkles size={13} /> Construction Portfolio</span>
      </header>

      <section className="csp-hero">
        <div className="csp-hero-copy">
          <div className="csp-eyebrow"><Monitor size={13} /> WEBSTUDIO · COMPLETE CONSTRUCTION WEBSITES</div>
          <h1>Ten complete<br /><em>construction firms.</em></h1>
          <p>
            Explore ten distinct construction, architecture, and engineering websites—from luxury residential villas and corporate towers to industrial plants, bridges, home renovations, and multi-service build groups. Includes project search/filters, floor-plan placeholders, Before &amp; After sliders, FAQ accordions, and ₹ quote request demos.
          </p>
        </div>

        <div className="csp-hero-stats">
          <div><strong>10</strong><span>Unique Firms</span></div>
          <i />
          <div><strong>{totalPages}</strong><span>Designed Pages</span></div>
          <i />
          <div><strong>{totalProjects}</strong><span>Demo Projects</span></div>
        </div>
      </section>

      <section className="csp-collection" aria-label="Construction website concepts">
        <div className="csp-head">
          <div>
            <span><Layers size={12} /> BUILDING &amp; INFRASTRUCTURE SHOWCASE</span>
            <h2>Structured to showcase engineering credibility, timelines, and quotes.</h2>
          </div>
          <div className="csp-filters" role="tablist" aria-label="Filter construction concepts">
            {constructionFilterGroups.map(group => (
              <button
                key={group.id}
                type="button"
                role="tab"
                aria-selected={groupFilter === group.id}
                className={groupFilter === group.id ? 'is-active' : ''}
                onClick={() => setGroupFilter(group.id)}
              >
                {group.label}
              </button>
            ))}
          </div>
        </div>

        <div className="csp-grid">
          {visibleConcepts.map((design, idx) => (
            <ConstructionCard
              key={design.id}
              design={design}
              index={idx}
              onOpen={openViewer}
            />
          ))}
        </div>
      </section>

      <footer className="csp-footer">
        <a href="/#categories"><ArrowLeft size={15} /> Explore all WebStudio categories</a>
        <span><HardHat size={12} /> WebStudio · Construction Collection (Fictional Demo Data Only)</span>
        <a href="/">Back to WebStudio <ArrowRight size={15} /></a>
      </footer>

      {viewerState && (
        <ConstructionViewer
          design={viewerState.design}
          initialPageIndex={viewerState.pageIndex}
          onClose={closeViewer}
        />
      )}
    </main>
  )
}

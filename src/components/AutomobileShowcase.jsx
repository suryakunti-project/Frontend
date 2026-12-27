import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, CarFront, Layers, Monitor, Sparkles } from 'lucide-react'
import { autoFilterGroups, automobilePortfolio } from '../data/automobilePortfolio.js'
import AutomobileCard from './AutomobileCard.jsx'
import AutomobileViewer from './AutomobileViewer.jsx'
import '../styles/AutomobileShowcase.css'

export default function AutomobileShowcase() {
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
    if (groupFilter === 'all') return automobilePortfolio
    return automobilePortfolio.filter(item => item.categoryGroup === groupFilter)
  }, [groupFilter])

  const totalPages = useMemo(() => automobilePortfolio.reduce((sum, d) => sum + d.pages.length, 0), [])
  const totalVehicles = useMemo(() => automobilePortfolio.reduce((sum, d) => sum + d.vehicles.length, 0), [])

  return (
    <main className="amp-page">
      <header className="amp-nav">
        <a className="amp-back" href="/#categories"><ArrowLeft size={16} /> Back to Categories</a>
        <a className="amp-mark" href="/"><span>W</span> WebStudio</a>
        <span className="amp-note"><Sparkles size={13} /> Automobile Portfolio</span>
      </header>

      <section className="amp-hero">
        <div className="amp-hero-copy">
          <div className="amp-eyebrow"><Monitor size={13} /> WEBSTUDIO · COMPLETE AUTOMOBILE WEBSITES</div>
          <h1>Ten complete<br /><em>automotive worlds.</em></h1>
          <p>
            Explore ten distinct automobile website demos—from black-and-gold luxury salons, superbike showrooms, and carbon hypercar vaults to futuristic EV labs, 4×4 adventure rigs, used-car portals, white dealerships, wrap garages, commercial fleets, and multi-brand marketplaces. Includes ₹ INR sample pricing, comparison tables, wishlists, EMI calculators, and test-drive demos.
          </p>
        </div>

        <div className="amp-hero-stats">
          <div><strong>10</strong><span>Unique Brands</span></div>
          <i />
          <div><strong>{totalPages}</strong><span>Designed Pages</span></div>
          <i />
          <div><strong>{totalVehicles}</strong><span>Demo Listings</span></div>
        </div>
      </section>

      <section className="amp-collection" aria-label="Automobile website concepts">
        <div className="amp-head">
          <div>
            <span><Layers size={12} /> AUTOMOTIVE SHOWCASE</span>
            <h2>Built to present machines, specs, and ownership journeys.</h2>
          </div>
          <div className="amp-filters" role="tablist" aria-label="Filter automobile concepts">
            {autoFilterGroups.map(group => (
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

        <div className="amp-grid">
          {visibleConcepts.map((design, idx) => (
            <AutomobileCard
              key={design.id}
              design={design}
              index={idx}
              onOpen={openViewer}
            />
          ))}
        </div>
      </section>

      <footer className="amp-footer">
        <a href="/#categories"><ArrowLeft size={15} /> Explore all WebStudio categories</a>
        <span><CarFront size={12} /> WebStudio · Automobile Collection (Sample Demo Data Only)</span>
        <a href="/">Back to WebStudio <ArrowRight size={15} /></a>
      </footer>

      {viewerState && (
        <AutomobileViewer
          design={viewerState.design}
          initialPageIndex={viewerState.pageIndex}
          onClose={closeViewer}
        />
      )}
    </main>
  )
}

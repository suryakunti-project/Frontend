import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, Compass, Info, Layers, Sprout } from 'lucide-react'
import { nurseryFilterGroups, nurseryPortfolio } from '../data/nurseryPortfolio.js'
import NurseryCard from './NurseryCard.jsx'
import NurseryViewer from './NurseryViewer.jsx'
import '../styles/NurseryShowcase.css'

export default function NurseryShowcase() {
  const [activeGroup, setActiveGroup] = useState('all')
  const [activeConcept, setActiveConcept] = useState(null)
  const [initialPage, setInitialPage] = useState(0)
  const savedScrollY = useRef(0)

  const filtered = useMemo(() => {
    if (activeGroup === 'all') return nurseryPortfolio
    return nurseryPortfolio.filter(c => c.group === activeGroup)
  }, [activeGroup])

  const totalPages = useMemo(
    () => nurseryPortfolio.reduce((sum, c) => sum + c.pages.length, 0),
    []
  )
  const totalProducts = useMemo(
    () => nurseryPortfolio.reduce((sum, c) => sum + c.products.length, 0),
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
    <div className="npp-page">
      <header className="npp-nav">
        <a className="npp-back" href="/"><ArrowLeft size={14} /> Back to WebStudio</a>
        <a className="npp-mark" href="/"><span>W</span> WebStudio</a>
        <span className="npp-note"><Info size={13} /> Sample Demo Stores</span>
      </header>

      <section className="npp-hero">
        <div className="npp-hero-copy">
          <span className="npp-eyebrow"><Sprout size={13} /> NURSERY &amp; PLANT STORE SHOWCASE</span>
          <h1>Nursery &amp; Plant <em>Store Designs</em></h1>
          <p>
            Explore 10 unique botanical e-commerce websites — full plant nurseries, indoor foliage boutiques,
            outdoor courtyard suppliers, flower shops, bonsai galleries, organic seed stores, landscape design studios,
            terracotta vessels, edible seedlings, and a multi-category plant marketplace. Every store includes search,
            filters, wishlist, cart management, INR checkout demo, and plant care guides.
          </p>
        </div>

        <div className="npp-hero-stats" aria-label="Nursery & Plant Store showcase summary">
          <div><strong>{nurseryPortfolio.length}</strong><span>Stores</span></div>
          <i />
          <div><strong>{totalPages}</strong><span>Interactive Pages</span></div>
          <i />
          <div><strong>{totalProducts}</strong><span>Unique Products</span></div>
        </div>
      </section>

      <section className="npp-collection">
        <div className="npp-head">
          <div>
            <span><Layers size={12} /> COMPLETE BOTANICAL MOCKUPS</span>
            <h2>Select a Nursery &amp; Plant Store</h2>
          </div>

          <div className="npp-filters" role="tablist" aria-label="Filter nursery stores">
            {nurseryFilterGroups.map(g => (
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

        <div className="npp-grid">
          {filtered.map(concept => (
            <NurseryCard key={concept.id} concept={concept} onOpen={openViewer} />
          ))}
        </div>
      </section>

      <footer className="npp-footer">
        <span><Compass size={13} /> WebStudio • Nursery &amp; Plant Store • Sample ₹ pricing &amp; frontend-only demos</span>
        <a href="/"><ArrowLeft size={12} /> Return to Homepage</a>
      </footer>

      {activeConcept && (
        <NurseryViewer
          concept={activeConcept}
          initialPage={initialPage}
          onClose={closeViewer}
        />
      )}
    </div>
  )
}

import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { motion, MotionConfig } from 'framer-motion'
import {
  ArrowRight, ArrowUpRight, BadgeCheck, Check, ChevronDown, Code2,
  Gem, Lightbulb, Menu, Monitor, Rocket, Send, Sparkles, Video,
  WandSparkles, X, Youtube, Facebook, Instagram, Github, Linkedin
} from 'lucide-react'
import {
  getFeaturedShowcaseCards,
  getHeroPreviewSets,
  liveCategories,
  registeredCategories,
  siteStats,
} from './data/siteRegistry.js'

// Category showcases are loaded only when their route is matched.
// Each becomes a separate JS chunk, keeping the homepage bundle small.
const routeComponents = {
  '/cafe': lazy(() => import('./components/CafeCategory.jsx')),
  '/restaurant': lazy(() => import('./components/RestaurantGallery.jsx')),
  '/bakery': lazy(() => import('./components/BakeryShowcase.jsx')),
  '/hotel': lazy(() => import('./components/HotelShowcase.jsx')),
  '/food-delivery': lazy(() => import('./components/FoodDeliveryShowcase.jsx')),
  '/food-shop': lazy(() => import('./components/FoodShopShowcase.jsx')),
  '/fashion-shop': lazy(() => import('./components/FashionShopShowcase.jsx')),
  '/jewellery-store': lazy(() => import('./components/JewelleryShowcase.jsx')),
  '/electronics-store': lazy(() => import('./components/ElectronicsShowcase.jsx')),
  '/furniture-store': lazy(() => import('./components/FurnitureShowcase.jsx')),
  '/real-estate': lazy(() => import('./components/RealEstateShowcase.jsx')),
  '/interior-design': lazy(() => import('./components/InteriorDesignShowcase.jsx')),
  '/digital-agency': lazy(() => import('./components/DigitalAgencyShowcase.jsx')),
  '/marble-tiles': lazy(() => import('./components/MarbleTilesShowcase.jsx')),
  '/automobile': lazy(() => import('./components/AutomobileShowcase.jsx')),
  '/construction': lazy(() => import('./components/ConstructionShowcase.jsx')),
  '/service-company': lazy(() => import('./components/ServiceCompanyShowcase.jsx')),
  '/school-college': lazy(() => import('./components/SchoolCollegeShowcase.jsx')),
  '/coaching-institute': lazy(() => import('./components/CoachingShowcase.jsx')),
  '/photography': lazy(() => import('./components/PhotographyShowcase.jsx')),
  '/personal-portfolio': lazy(() => import('./components/PersonalPortfolioShowcase.jsx')),
  '/gym-fitness': lazy(() => import('./components/GymShowcase.jsx')),
  '/nursery-plants': lazy(() => import('./components/NurseryShowcase.jsx')),
}

// Minimal loading state shown while a category chunk is fetched.
function CategoryLoader() {
  return (
    <div style={{ minHeight: '100vh', background: '#08090f', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <span style={{ color: '#9238ff', fontSize: 13, fontWeight: 700, letterSpacing: 1 }}>Loading…</span>
    </div>
  )
}

const reveal = { hidden: { opacity: 0, y: 22 }, visible: { opacity: 1, y: 0, transition: { duration: .55, ease: 'easeOut' } } }

function Logo({ small = false }) {
  return <a className={`brand ${small ? 'brand-small' : ''}`} href="#home" aria-label="WebStudio home"><span className="brand-mark">W</span><span>WebStudio{small && <small>Creative Website Design Studio</small>}</span></a>
}

function Navbar() {
  const [open, setOpen] = useState(false)
  const [catOpen, setCatOpen] = useState(false)
  const ddRef = useRef(null)

  useEffect(() => {
    const onDocClick = e => {
      if (ddRef.current && !ddRef.current.contains(e.target)) setCatOpen(false)
    }
    const onKey = e => { if (e.key === 'Escape') setCatOpen(false) }
    document.addEventListener('mousedown', onDocClick)
    window.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDocClick)
      window.removeEventListener('keydown', onKey)
    }
  }, [])

  const links = [['Home', '#home'], ['Categories', '#categories'], ['About', '#about'], ['Our Work', '#work'], ['Contact', '#contact']]

  return (
    <header className="topbar">
      <div className="nav-inner">
        <Logo />
        <button className="menu-toggle" aria-label="Toggle navigation" onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
        <nav className={open ? 'nav-links nav-open' : 'nav-links'}>
          {links.map(([label, href], i) => {
            if (label === 'Categories') {
              return (
                <div
                  key={label}
                  ref={ddRef}
                  className="nav-dropdown-wrap"
                  onMouseEnter={() => setCatOpen(true)}
                  onMouseLeave={() => setCatOpen(false)}
                >
                  <button
                    type="button"
                    className={`nav-dd-trigger ${catOpen ? 'active' : ''}`}
                    aria-expanded={catOpen}
                    onClick={() => setCatOpen(v => !v)}
                  >
                    {label} <ChevronDown size={13} style={{ transform: catOpen ? 'rotate(180deg)' : undefined, transition: 'transform .18s' }} />
                  </button>
                  {catOpen && (
                    <div className="nav-dd-menu" role="menu" aria-label="Live Website Categories">
                      <div className="nav-dd-head">
                        <span>{siteStats.liveCategories} Live Categories</span>
                        <b>{siteStats.totalDesigns} Designs</b>
                      </div>
                      <div className="nav-dd-grid">
                        {liveCategories.map(cat => {
                          const Icon = cat.icon
                          return (
                            <a
                              key={cat.id}
                              href={cat.route}
                              role="menuitem"
                              className="nav-dd-item"
                              onClick={() => { setCatOpen(false); setOpen(false) }}
                            >
                              <Icon className={cat.colorClass} size={15} />
                              <span>{cat.name}</span>
                              <i>{cat.designCount}</i>
                            </a>
                          )
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )
            }
            return (
              <a key={label} className={i === 0 ? 'active' : ''} href={href} onClick={() => setOpen(false)}>
                {label}
              </a>
            )
          })}
        </nav>
        <a className="button nav-cta" href="#contact">Get Started <ArrowRight size={15} /></a>
      </div>
    </header>
  )
}

function Hero() {
  const previewSets = useMemo(() => getHeroPreviewSets(), [])
  const [setIdx, setSetIdx] = useState(0)
  const activeCards = previewSets[setIdx % previewSets.length] || []

  return <section className="hero" id="home"><div className="hero-glow" /><div className="hero-inner">
    <motion.div className="hero-copy" initial="hidden" animate="visible" variants={reveal}>
      <div className="eyebrow"><span>✦</span> Frontend Showcase</div>
      <h1>Creative Website<br />Designs for <span className="gradient-text">Every</span> Business</h1>
      <p>Explore {siteStats.totalDesigns}+ Stunning Frontend Designs across {siteStats.liveCategories} live categories<br className="desktop-break" /> and find the perfect style for your business. Your Vision, Our Design.</p>
      <div className="hero-actions"><a className="button primary" href="#categories">Explore Designs <ArrowRight size={17} /></a><a className="demo-link" href="#work"><span className="play"><Video size={17} fill="currentColor" /></span>Watch Demo</a></div>
      <div className="stats">
        <div><Gem /><span><b>{siteStats.totalCategories}</b><small>{siteStats.liveCategories} Live Categories</small></span></div>
        <div><Monitor /><span><b>{siteStats.totalDesigns}</b><small>Real Designs</small></span></div>
        <div><Rocket /><span><b>100%</b><small>Frontend</small></span></div>
      </div>
    </motion.div>
    <div className="hero-art" aria-label="Live website design previews">
      <div className="orbit orbit-one" /><div className="orbit orbit-two" />
      <span className="spark spark-a">✦</span><span className="spark spark-b">✦</span><span className="spark spark-c">✦</span>
      {activeCards.map((card, i) => (
        <motion.a
          href={card.route}
          key={`${setIdx}-${card.cls}`}
          className={`preview ${card.cls}`}
          title={`Explore ${card.categoryName} (${card.brand})`}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: .08 + i * .09, duration: .48 }}
        >
          {card.img && (
            <img
              src={card.img}
              alt={`${card.categoryName} preview`}
              width="208"
              height="121"
              loading={i < 2 ? 'eager' : 'lazy'}
              decoding="async"
            />
          )}
          <div className="preview-shade" />
          <div className="preview-brand">{card.brand}</div>
          <strong><span>{card.categoryName}</span></strong>
          <div className="preview-pill">Explore <ArrowRight size={9} /></div>
        </motion.a>
      ))}
      <div className="slider-dots" role="tablist" aria-label="Switch preview sets">
        {previewSets.map((_, i) => (
          <button
            key={i}
            type="button"
            role="tab"
            aria-selected={i === setIdx}
            aria-label={`Show preview set ${i + 1}`}
            className={i === setIdx ? 'chosen' : ''}
            onClick={() => setSetIdx(i)}
          />
        ))}
      </div>
    </div>
  </div></section>
}

function SectionTitle({ title, subtitle, action, href }) { return <div className="section-title"><div><h2>{title}</h2><p>{subtitle}</p></div>{action && <a className="outline-button" href={href}>{action}<ArrowRight size={14} /></a>}</div> }

function Categories() {
  return <section className="section categories-section" id="categories"><SectionTitle title={`Our ${siteStats.totalCategories} Website Categories`} subtitle={`${siteStats.liveCategories} categories live now · ${siteStats.totalDesigns} complete website designs`} action="View All Categories" href="#categories" />
    <div className="category-grid">{registeredCategories.map((cat, i) => {
      const Icon = cat.icon
      return cat.isLive
        ? (
          <motion.a href={cat.route} className="category-card" key={cat.id} title={`${cat.name} — ${cat.designCount} complete designs`} initial="hidden" whileInView="visible" viewport={{ once: true, amount: .12 }} variants={{ hidden: { opacity: 0, y: 12 }, visible: { opacity: 1, y: 0, transition: { delay: (i % 6) * .035, duration: .35 } } }} whileHover={{ y: -4 }}>
            <Icon className={cat.colorClass} size={25} strokeWidth={2.2} />
            <span>{cat.name}</span>
            <em className="cat-live-count">{cat.designCount}</em>
          </motion.a>
        )
        : (
          <motion.div className="category-card category-card--soon" key={cat.id} title={`${cat.name} — coming soon`} initial="hidden" whileInView="visible" viewport={{ once: true, amount: .12 }} variants={{ hidden: { opacity: 0, y: 12 }, visible: { opacity: 1, y: 0, transition: { delay: (i % 6) * .035, duration: .35 } } }}>
            <Icon className={cat.colorClass} size={25} strokeWidth={2.2} />
            <span>{cat.name}</span>
            <span className="soon-badge">Soon</span>
          </motion.div>
        )
    })}</div>
  </section>
}

function Featured() {
  const featured = useMemo(() => getFeaturedShowcaseCards(), [])
  return <section className="section featured-section" id="work"><SectionTitle title="Featured Designs" subtitle="Dynamically pulled from live WebStudio categories" action="View All Designs" href="#categories" />
    <div className="featured-grid">{featured.map((item, i) => {
      const Icon = item.icon
      return (
        <motion.a href={item.route} key={item.id} className={`feature-card ${item.tone}`} initial="hidden" whileInView="visible" viewport={{ once: true, amount: .15 }} variants={reveal} transition={{ delay: i * .07 }} whileHover={{ y: -5, scale: 1.01 }}>
          {item.img && <img src={item.img} alt={`${item.category} website design`} width="220" height="122" loading="lazy" decoding="async" />}
          <div className="feature-overlay"/>
          <div className="feature-content">
            <span className="mini-brand">{item.brand} · {item.designCount} designs</span>
            <h3><span>{item.title}</span></h3>
            <span className="tag"><Icon size={14}/>{item.category}</span>
          </div>
          <ArrowUpRight className="feature-arrow" size={18}/>
        </motion.a>
      )
    })}</div>
  </section>
}

function LaptopVisual() {
  return <div className="laptop-visual"><div className="float-icon code-icon"><Code2 /></div><div className="laptop-screen"><div className="screen-top"><i/><i/><i/></div><div className="screen-brand">W</div><div className="screen-line"/><div className="screen-line short"/><div className="screen-button"/><div className="screen-orb"/></div><div className="laptop-base"/><div className="float-icon palette-icon"><Sparkles /></div><div className="float-icon globe-icon"><BadgeCheck /></div></div>
}

function AboutProcess() {
  return <section className="info-row" id="about"><motion.div className="info-panel about-panel" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={reveal}><div><h2>Why Choose WebStudio?</h2><p>We create modern, responsive and visually stunning<br className="desktop-break"/> websites to grow your business.</p><ul>{['Premium & Modern Designs', 'Fully Responsive Layout', 'Clean & Optimized Code', 'Client-Focused Approach'].map(x => <li key={x}><Check size={12}/>{x}</li>)}</ul></div><LaptopVisual /></motion.div>
    <motion.div className="info-panel process-panel" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={reveal}><h2>Our Creative Process</h2><p>From idea to reality — in simple steps</p><div className="process-steps">{[[Lightbulb, 'Discuss', 'Your Idea'], [WandSparkles, 'Choose', 'Design'], [Code2, 'Get Your', 'Website']].map(([Icon, a, b], i) => <div className="process-step" key={a}><span className="step-number">{i + 1}</span><span className="step-icon"><Icon size={22}/></span><b>{a}<br/>{b}</b>{i < 2 && <ArrowRight className="step-arrow"/>}</div>)}</div></motion.div>
  </section>
}

function CTA() { return <section className="cta" id="contact"><div className="cta-decoration decor-left">◖</div><div className="cta-inner"><Send size={34}/><div><h2>Ready to Build Your Dream Website?</h2><p>Let’s turn your idea into a stunning website today!</p></div><a className="button light-button" href="mailto:hello@webstudio.design">Contact Us <ArrowRight size={16}/></a></div><div className="cta-decoration decor-right">◗</div></section> }

function Footer() { return <footer className="footer"><div className="footer-main"><Logo small/><nav>{[['Home','#home'],['Categories','#categories'],['About','#about'],['Our Work','#work'],['Contact','#contact']].map(([t,h])=><a href={h} key={t}>{t}</a>)}</nav><div className="socials"><a aria-label="Facebook" href="#contact"><Facebook/></a><a aria-label="Instagram" href="#contact"><Instagram/></a><a aria-label="YouTube" href="#contact"><Youtube/></a><a aria-label="GitHub" href="#contact"><Github/></a><a aria-label="LinkedIn" href="#contact"><Linkedin/></a></div></div><div className="copyright">© 2025 WebStudio. All rights reserved.</div></footer> }

export default function App() {
  const path = window.location.pathname.replace(/\/$/, '')
  const MatchedShowcase = routeComponents[path]
  if (MatchedShowcase) {
    return (
      <MotionConfig reducedMotion="user">
        <Suspense fallback={<CategoryLoader />}><MatchedShowcase /></Suspense>
      </MotionConfig>
    )
  }
  return (
    <MotionConfig reducedMotion="user">
      <Navbar/><main><Hero/><Categories/><Featured/><AboutProcess/><CTA/></main><Footer/>
    </MotionConfig>
  )
}



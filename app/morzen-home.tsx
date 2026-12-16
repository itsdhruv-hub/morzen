'use client'

import { useMemo, useState } from 'react'

type Spec = { name: string; detail: string; use: string }
type Product = {
  slug: string
  title: string
  description: string
  category: string
  order: number
  label: string
  image: string
  standards: string
  materials: string
  specifications: Spec[]
}

const filters = [
  { id: 'all', label: 'All divisions' },
  { id: 'fasteners', label: 'Fasteners' },
  { id: 'fittings', label: 'Fluid fittings' },
  { id: 'connectors', label: 'Quick-connects' },
  { id: 'frp', label: 'FRP systems' },
]

const sectorCards = [
  { code: '01', title: 'Chemical & petrochemical', note: 'Corrosion-resistant bolting, process fittings and electrically safe cable routing.', tags: 'SS 316L · Duplex · FRP' },
  { code: '02', title: 'Hydraulics & OEMs', note: 'High-impulse hose assemblies, positive-locking couplings and vibration-ready mounts.', tags: 'JIC · BSP · HT 10.9' },
  { code: '03', title: 'Power & energy', note: 'Fire-retardant, non-conductive cable support for substations and generation sites.', tags: 'FRP trays · Alloy steel' },
  { code: '04', title: 'Pharma & clean process', note: 'Austenitic stainless components for utility lines, instrumentation and automation.', tags: 'SS 316 / 316L · Pneumatic' },
  { code: '05', title: 'Infrastructure & EPC', note: 'Standards-aligned bolting, anchor studs and lightweight elevated tray spans.', tags: 'DIN · ISO · Custom fab' },
  { code: '06', title: 'Marine & coastal', note: 'Material choices made for chloride exposure, outdoor racks and demanding plant conditions.', tags: 'Duplex · SS 316 · UV stable' },
]

const quoteLink = (item: string) =>
  `mailto:morzen.industries@gmail.com?subject=${encodeURIComponent(`Enquiry — ${item}`)}&body=${encodeURIComponent(`Hello Morzen Industries,\n\nI would like to enquire about ${item}.\n\nPlease share availability, technical details, and a quotation.\n\nCompany / project:\nRequired quantity:\nDelivery location:\n\nThank you.`)}`

function Arrow({ diagonal = false }: { diagonal?: boolean }) {
  return <span aria-hidden="true" className="arrow-mark">{diagonal ? '↗' : '→'}</span>
}

export function MorzenHome({ products }: { products: Product[] }) {
  const [activeFilter, setActiveFilter] = useState('all')
  const [query, setQuery] = useState('')
  const [expanded, setExpanded] = useState<string | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)

  const visibleProducts = useMemo(() => {
    const term = query.trim().toLowerCase()
    return products.filter((product) => {
      const matchesCategory = activeFilter === 'all' || product.category === activeFilter
      const searchable = [product.title, product.description, product.standards, product.materials, ...product.specifications.map((spec) => `${spec.name} ${spec.detail} ${spec.use}`)].join(' ').toLowerCase()
      return matchesCategory && (!term || searchable.includes(term))
    })
  }, [activeFilter, products, query])

  const closeMenu = () => setMenuOpen(false)

  return (
    <main>
      <header className="site-header">
        <a className="brand" href="#home" aria-label="Morzen Industries home">
          <span className="brand-mark" aria-hidden="true"><span /></span>
          <span className="brand-name">MORZEN<span>INDUSTRIES</span></span>
        </a>
        <button className="menu-toggle" type="button" aria-expanded={menuOpen} aria-controls="main-nav" onClick={() => setMenuOpen(!menuOpen)}>
          <span>{menuOpen ? 'Close' : 'Menu'}</span><span className="menu-bars" aria-hidden="true"><i /><i /></span>
        </button>
        <nav id="main-nav" className={`main-nav${menuOpen ? ' is-open' : ''}`} aria-label="Main navigation">
          <a onClick={closeMenu} href="#products">Products</a>
          <a onClick={closeMenu} href="#approach">Our approach</a>
          <a onClick={closeMenu} href="#sectors">Industries</a>
          <a className="nav-contact" onClick={closeMenu} href="#contact">Talk to Morzen <Arrow diagonal /></a>
        </nav>
      </header>

      <section className="hero" id="home" aria-labelledby="hero-title">
        <div className="hero-copy">
          <p className="eyebrow"><span className="live-dot" /> Engineering supply, made dependable <span className="eyebrow-location">— Vadodara, India</span></p>
          <h1 id="hero-title">The right connection.<br /><span>At every scale.</span></h1>
          <p className="hero-intro">Critical components for the systems that keep industry moving. Thoughtfully sourced, technically matched, and ready for the real world.</p>
          <div className="hero-actions">
            <a className="button button-dark" href="#products">Explore product range <Arrow /></a>
            <a className="text-link" href="#approach">How we work <Arrow /></a>
          </div>
          <div className="hero-footnote"><span className="footnote-rule" /> DIN · ISO · ASTM · BS <span className="footnote-divider">/</span> Custom fabrication</div>
        </div>
        <div className="hero-visual">
          <div className="hero-image-wrap"><img src="/gallery/connectors-hero.jpg" alt="Precision-engineered industrial quick-disconnect coupling" /></div>
          <div className="hero-image-shade" />
          <div className="hero-image-top"><span>FIELD NOTE 01</span><span>FLUID POWER / 2026</span></div>
          <div className="hero-image-caption"><span>Connections built<br />for pressure.</span><span className="caption-circle">↗</span></div>
          <div className="floating-spec"><span className="spec-ring" aria-hidden="true"><span>316</span></span><span>Material<br /><strong>SS 316</strong></span><span className="spec-divider" /><span>Engineered<br /><strong>to perform</strong></span></div>
        </div>
        <div className="hero-index"><span>01</span><span className="index-line" /><span>04</span></div>
      </section>

      <section className="ticker" aria-label="Product categories">
        <div className="ticker-track"><span>FASTENERS</span><b>✳</b><span>FLUID FITTINGS</span><b>✳</b><span>QUICK-CONNECTS</span><b>✳</b><span>FRP SYSTEMS</span><b>✳</b><span>FASTENERS</span><b>✳</b><span>FLUID FITTINGS</span><b>✳</b><span>QUICK-CONNECTS</span><b>✳</b><span>FRP SYSTEMS</span><b>✳</b></div>
      </section>

      <section className="catalog-section section-wrap" id="products">
        <div className="section-heading-row">
          <div><p className="eyebrow section-kicker">01 / THE CATALOGUE</p><h2>Built for the<br /><span>work at hand.</span></h2></div>
          <p className="section-lede">Four specialist divisions. One straightforward way to source parts that fit the spec and the site.</p>
        </div>
        <div className="catalog-tools">
          <div className="filter-list" role="group" aria-label="Filter product divisions">
            {filters.map((filter) => <button key={filter.id} type="button" className={activeFilter === filter.id ? 'filter-pill is-active' : 'filter-pill'} aria-pressed={activeFilter === filter.id} onClick={() => setActiveFilter(filter.id)}>{filter.label}</button>)}
          </div>
          <label className="search-box"><span className="search-icon" aria-hidden="true">⌕</span><span className="sr-only">Search products and standards</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Find a part, grade or standard" /><kbd>/</kbd></label>
        </div>
        <div className="product-list" aria-live="polite">
          {visibleProducts.map((product, index) => {
            const isExpanded = expanded === product.slug
            return <article className={`product-entry${isExpanded ? ' is-expanded' : ''}`} key={product.slug} id={product.slug}>
              <button className="product-main" type="button" aria-expanded={isExpanded} aria-controls={`${product.slug}-details`} onClick={() => setExpanded(isExpanded ? null : product.slug)}>
                <span className="product-visual"><img src={product.image} alt="" loading="lazy" /><span className="product-visual-number">0{product.order}</span><span className="product-visual-label">{product.label}</span><span className="product-open" aria-hidden="true">{isExpanded ? '−' : '+'}</span></span>
                <span className="product-copy"><span className="product-overline">DIVISION 0{product.order} <span>•</span> {product.standards}</span><span className="product-title">{product.title}</span><span className="product-description">{product.description}</span><span className="product-bottom"><span className="material-label">MATERIALS</span><span className="material-copy">{product.materials}</span><span className="product-cta">View specifications <Arrow /></span></span></span>
              </button>
              <div className="product-details" id={`${product.slug}-details`} hidden={!isExpanded}>
                <div className="detail-heading"><span>TECHNICAL OVERVIEW</span><a className="text-link" href={quoteLink(product.title)}>Request a quote <Arrow diagonal /></a></div>
                <div className="spec-grid"><div className="spec-cell spec-cell-head">COMPONENT</div><div className="spec-cell spec-cell-head">STANDARD / DETAIL</div><div className="spec-cell spec-cell-head">TYPICAL APPLICATION</div>
                  {product.specifications.map((spec) => <div className="spec-row" key={spec.name}><strong>{spec.name}</strong><span>{spec.detail}</span><span>{spec.use}</span></div>)}
                </div>
              </div>
            </article>
          })}
          {visibleProducts.length === 0 && <div className="empty-results"><span>Nothing in this search just yet.</span><button type="button" onClick={() => { setQuery(''); setActiveFilter('all') }}>Clear filters <Arrow /></button></div>}
        </div>
        <p className="catalog-footnote"><span className="live-dot" /> Need something outside the catalogue? Drawing-based fabrication and project kitting are welcome.</p>
      </section>

      <section className="approach-section" id="approach">
        <div className="approach-image"><img src="/gallery/fasteners-hero.jpg" alt="Industrial fasteners selected for demanding plant applications" loading="lazy" /><span className="image-stamp">MATERIAL<br />MATTERS</span></div>
        <div className="approach-copy"><p className="eyebrow section-kicker">02 / HOW WE WORK</p><h2>One less thing<br />to worry <span>about.</span></h2><p className="approach-lede">Good supply starts with the right questions. We match each requirement to its operating conditions, material grade, thread form, and standard—before it reaches your site.</p>
          <div className="process-list"><div className="process-item"><span>01</span><div><strong>Understand the application</strong><p>Pressure, corrosion, load, and installation context.</p></div><span className="process-arrow">↗</span></div><div className="process-item"><span>02</span><div><strong>Match the specification</strong><p>Material, dimensions, standards, and finish aligned.</p></div><span className="process-arrow">↗</span></div><div className="process-item"><span>03</span><div><strong>Coordinate with clarity</strong><p>Custom fabrication and project kitting when needed.</p></div><span className="process-arrow">↗</span></div></div>
        </div>
      </section>

      <section className="standards-band" id="quality"><div className="standards-top"><p className="eyebrow section-kicker">03 / SPECIFICATION FIRST</p><span>QUALITY &amp; MATERIALS</span></div><div className="standards-main"><h2>Right grade.<br /><span>Right standard.</span></h2><div className="standards-copy"><p>From stainless and high-tensile steel to pultruded FRP, we help keep requirements legible from enquiry to dispatch.</p><div className="standards-chips"><span>DIN</span><span>ISO</span><span>ASTM</span><span>BS</span><span>BSP</span><span>NPT</span><span>JIC</span></div></div></div><div className="material-marquee"><span>SS 304</span><i>·</i><span>SS 316</span><i>·</i><span>SS 316L</span><i>·</i><span>HIGH-TENSILE 8.8 / 10.9 / 12.9</span><i>·</i><span>DUPLEX</span><i>·</i><span>ALLOY STEEL</span><i>·</i><span>FRP</span></div></section>

      <section className="sectors-section section-wrap" id="sectors"><div className="section-heading-row sectors-heading"><div><p className="eyebrow section-kicker">04 / WHERE WE FIT</p><h2>Made for the<br /><span>environment.</span></h2></div><p className="section-lede">The component is only right when it suits the place it works. We source across the conditions that challenge industrial systems.</p></div><div className="sector-grid">{sectorCards.map((sector) => <article className="sector-card" key={sector.code}><div className="sector-card-top"><span>APPLICATION / {sector.code}</span><span className="sector-arrow">↗</span></div><h3>{sector.title}</h3><p>{sector.note}</p><span className="sector-tags">{sector.tags}</span></article>)}</div></section>

      <section className="contact-section" id="contact"><div className="contact-orbit" aria-hidden="true"><span /><span /><span /></div><div className="contact-content"><p className="eyebrow">YOUR NEXT PROJECT STARTS HERE</p><h2>Have a part<br />in <span>mind?</span></h2><p>Send a drawing, a bill of materials, or even a first question. We’ll take it from there.</p><a className="button button-light" href={quoteLink('Industrial product enquiry')}>Start a conversation <Arrow diagonal /></a><div className="contact-meta"><a href="tel:+919033868727">+91 90338 68727</a><a href="mailto:morzen.industries@gmail.com">morzen.industries@gmail.com</a></div></div><div className="contact-stamp">MORZEN<br />INDUSTRIES<br /><span>VADODARA · INDIA</span></div></section>

      <footer className="site-footer"><a className="brand footer-brand" href="#home"><span className="brand-mark" aria-hidden="true"><span /></span><span className="brand-name">MORZEN<span>INDUSTRIES</span></span></a><p>Stronger connections. Higher performance.</p><div className="footer-address"><span>306 Opal Square, Alkapuri</span><span>Vadodara – 390007, Gujarat</span></div><a className="back-top" href="#home">Back to top ↑</a><small>© {new Date().getFullYear()} Morzen Industries</small></footer>
    </main>
  )
}

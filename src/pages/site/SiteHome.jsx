import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BadgeCheck,
  BookOpenCheck,
  Briefcase,
  Building2,
  CalendarDays,
  Camera,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  FlaskConical,
  GraduationCap,
  Laptop,
  LockKeyhole,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  Plus,
  Quote,
  ShieldCheck,
  Sparkles,
  Star,
  TrendingUp,
  UserCheck,
  Users,
  X,
} from 'lucide-react'
import { useWebsite } from '../../context/WebsiteContext'
import {
  blogPosts,
  curriculum,
  events,
  faqs,
  hiringCompanies,
  jobRoles,
  journeySteps,
  labTools,
  navLinks,
  salaryBands,
  siteAbout,
  siteInfo,
  siteOffer,
  team,
  testimonials,
} from '../../data/siteContent'
import { resolveSiteAsset, scrollToSiteSection } from '../../lib/siteAssets'

const trustIcons = [Award, ShieldCheck, GraduationCap]
const statIcons = [GraduationCap, Users, TrendingUp, ShieldCheck]
const whyIcons = [UserCheck, Laptop, FlaskConical, BadgeCheck, Briefcase]

function SmartLink({ href, className = '', children, onClick, onNavigate, ...rest }) {
  const handleClick = (event) => {
    onClick?.(event)
    if (event.defaultPrevented) return
    if (!href) return
    if (/^(https?:|mailto:|tel:)/i.test(href)) {
      onNavigate?.()
      return
    }
    if (String(href).startsWith('#/')) {
      onNavigate?.()
      return
    }
    event.preventDefault()
    scrollToSiteSection(href)
    onNavigate?.()
  }

  return (
    <a href={href || '#home'} className={className} onClick={handleClick} {...rest}>
      {children}
    </a>
  )
}

function SectionHead({ label, title, copy, align = 'left' }) {
  return (
    <div className={`srx-head ${align === 'center' ? 'is-center' : ''}`} data-reveal>
      <span className="srx-eyebrow">{label}</span>
      <h2>{title}</h2>
      {copy ? <p>{copy}</p> : null}
    </div>
  )
}

function statusTone(status = '') {
  const value = status.toLowerCase()
  if (value.includes('new') || value.includes('launch')) return 'gold'
  if (value.includes('few') || value.includes('closing')) return 'orange'
  if (value.includes('upcoming') || value.includes('soon')) return 'blue'
  return 'green'
}

function ServiceIcon({ index = 0 }) {
  const icons = [GraduationCap, ShieldCheck, Laptop, FlaskConical, BookOpenCheck, Sparkles, BadgeCheck]
  const Icon = icons[index % icons.length]
  return <Icon size={19} strokeWidth={1.7} />
}

export default function SiteHome() {
  const { content } = useWebsite()
  const { hero, services, gallery } = content
  const [navOpen, setNavOpen] = useState(false)
  const [serviceFilter, setServiceFilter] = useState('All')
  const [activeTrack, setActiveTrack] = useState(0)
  const [lightboxIndex, setLightboxIndex] = useState(null)
  const [activeServiceId, setActiveServiceId] = useState(null)
  const [enquiry, setEnquiry] = useState({ name: '', phone: '', email: '', course: '', message: '' })
  const [formError, setFormError] = useState('')
  const [submitted, setSubmitted] = useState(null)
  const [scrolled, setScrolled] = useState(false)
  const [openFaq, setOpenFaq] = useState(null)
  const menuRef = useRef(null)
  const logoStripRef = useRef(null)
  const logoPauseUntilRef = useRef(0)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    let target = ''
    try {
      target = window.sessionStorage.getItem('sunrise-home-anchor') || ''
      window.sessionStorage.removeItem('sunrise-home-anchor')
    } catch {
      /* storage can be unavailable in private browsing */
    }
    if (!target) return undefined
    const timer = window.setTimeout(() => scrollToSiteSection(`#${target}`), 140)
    return () => window.clearTimeout(timer)
  }, [])

  useEffect(() => {
    if (!navOpen) return undefined
    const onKey = (event) => event.key === 'Escape' && setNavOpen(false)
    const onClick = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) setNavOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('mousedown', onClick)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('mousedown', onClick)
    }
  }, [navOpen])

  const categories = useMemo(
    () => ['All', ...new Set(services.map((service) => service.category).filter(Boolean))],
    [services],
  )

  useEffect(() => {
    if (!categories.includes(serviceFilter)) setServiceFilter('All')
  }, [categories, serviceFilter])

  const visibleServices = useMemo(
    () => (serviceFilter === 'All' ? services : services.filter((service) => service.category === serviceFilter)),
    [serviceFilter, services],
  )

  /* Gentle scroll-reveal for editorial sections. */
  useEffect(() => {
    const nodes = Array.from(document.querySelectorAll('.srx-site [data-reveal]:not(.is-visible)'))
    if (!nodes.length) return undefined
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      nodes.forEach((node) => node.classList.add('is-visible'))
      return undefined
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.05, rootMargin: '0px 0px -4% 0px' },
    )
    nodes.forEach((node) => observer.observe(node))
    return () => observer.disconnect()
  }, [visibleServices, gallery.length])

  const activeService = useMemo(
    () => services.find((service) => service.id === activeServiceId) || null,
    [services, activeServiceId],
  )

  /* Slow editorial auto-scroll for the partner wordmarks. */
  useEffect(() => {
    const strip = logoStripRef.current
    if (!strip) return undefined
    let raf = 0
    let last = performance.now()
    const tick = (now) => {
      const delta = Math.min(now - last, 48)
      last = now
      if (now >= logoPauseUntilRef.current) {
        strip.scrollLeft += delta * 0.05
        const half = strip.scrollWidth / 2
        if (half > 0 && strip.scrollLeft >= half) strip.scrollLeft -= half
      }
      raf = window.requestAnimationFrame(tick)
    }
    raf = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(raf)
  }, [])

  useEffect(() => {
    if (lightboxIndex === null && !activeService) return undefined
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (event) => {
      if (event.key === 'Escape') {
        setLightboxIndex(null)
        setActiveServiceId(null)
      }
      if (lightboxIndex !== null) {
        if (event.key === 'ArrowRight') setLightboxIndex((index) => (index + 1) % gallery.length)
        if (event.key === 'ArrowLeft') setLightboxIndex((index) => (index - 1 + gallery.length) % gallery.length)
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previous
      document.removeEventListener('keydown', onKey)
    }
  }, [lightboxIndex, activeService, gallery.length])

  useEffect(() => {
    setLightboxIndex(null)
  }, [gallery.length])

  const courseOptions = useMemo(
    () => ['Not sure yet', ...services.map((service) => service.title)],
    [services],
  )

  const activeLightbox = lightboxIndex === null ? null : gallery[lightboxIndex] || null
  const activeTrackData = curriculum[activeTrack] || curriculum[0]
  const totalModules = useMemo(
    () => curriculum.reduce((total, item) => total + item.items.length, 0),
    [],
  )

  const scrollLogos = (direction) => {
    const strip = logoStripRef.current
    if (!strip) return
    /* Wrap seamlessly at both ends so neither arrow ever hits a dead stop. */
    const half = strip.scrollWidth / 2
    if (half > 0) {
      if (direction < 0 && strip.scrollLeft < 2) strip.scrollLeft += half
      else if (direction > 0 && strip.scrollLeft >= half - 2) strip.scrollLeft -= half
    }
    /* Pause the ambient marquee briefly so it cannot fight the smooth scroll. */
    logoPauseUntilRef.current = performance.now() + 900
    strip.scrollBy({ left: direction * 300, behavior: 'smooth' })
  }

  const enquireAbout = (title) => {
    setEnquiry((current) => ({ ...current, course: title }))
    setActiveServiceId(null)
    window.setTimeout(() => scrollToSiteSection('#contact'), 80)
  }

  const handleEnquiryChange = (field) => (event) => {
    setEnquiry((current) => ({ ...current, [field]: event.target.value }))
    if (formError) setFormError('')
  }

  const handleEnquirySubmit = (event) => {
    event.preventDefault()
    if (!enquiry.name.trim() || !enquiry.phone.trim() || !enquiry.email.trim()) {
      setFormError('Please add your name, phone number and email so our counsellor can reach you.')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(enquiry.email.trim())) {
      setFormError('Enter a valid email address.')
      return
    }
    const course = enquiry.course || courseOptions[0]
    const message = [
      `Hi Sunrise Institute, I would like to know more about ${course}.`,
      `Name: ${enquiry.name.trim()}`,
      `Phone: ${enquiry.phone.trim()}`,
      `Email: ${enquiry.email.trim()}`,
      enquiry.message.trim() ? `Message: ${enquiry.message.trim()}` : '',
    ]
      .filter(Boolean)
      .join('\n')
    const whatsappUrl = `${siteInfo.whatsappHref}?text=${encodeURIComponent(message)}`
    const mailUrl = `${siteInfo.emailHref}?subject=${encodeURIComponent(`Course enquiry · ${course}`)}&body=${encodeURIComponent(message)}`
    setSubmitted({ name: enquiry.name.trim().split(' ')[0], course, whatsappUrl, mailUrl })
    setFormError('')
  }

  const closeMenu = () => setNavOpen(false)

  return (
    <div className="srx-site">
      {/* ---------------------------------------------------------------- */}
      {/* Header                                                           */}
      {/* ---------------------------------------------------------------- */}
      <header className={`srx-header ${scrolled ? 'is-scrolled' : ''}`} ref={menuRef}>
        <div className="srx-wrap srx-header__inner">
          <SmartLink href="#home" className="srx-brand" onNavigate={closeMenu} aria-label="Sunrise Institute home">
            <img src={resolveSiteAsset('brand/sunrise-it-education.png')} alt="Sunrise IT Education" className="srx-brand__img" />
            <span className="srx-brand__copy">
              <strong>Sunrise Institute</strong>
              <small>Cyber security training</small>
            </span>
          </SmartLink>

          <nav className={`srx-nav ${navOpen ? 'is-open' : ''}`} aria-label="Primary navigation">
            {navLinks.map((link) => (
              <SmartLink key={link.href} href={link.href} onNavigate={closeMenu}>
                {link.label}
              </SmartLink>
            ))}
            <a href={siteInfo.phoneHref} className="srx-nav__phone">
              <Phone size={15} /> {siteInfo.phone}
            </a>
            <SmartLink href="#/exams" className="srx-btn srx-btn--primary srx-nav__portal" onNavigate={closeMenu}>
              <LockKeyhole size={15} /> Student Portal <ArrowUpRight size={14} />
            </SmartLink>
          </nav>

          <div className="srx-header__actions">
            <a href={siteInfo.phoneHref} className="srx-header__phone">
              <Phone size={15} /> {siteInfo.phone}
            </a>
            <SmartLink href="#/exams" className="srx-btn srx-btn--primary srx-btn--sm srx-header__portal">
              <LockKeyhole size={15} /> Student Portal <ArrowUpRight size={14} />
            </SmartLink>
            <button
              type="button"
              className="srx-menu-btn"
              aria-label={navOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={navOpen}
              onClick={() => setNavOpen((open) => !open)}
            >
              {navOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </header>

      <main>
        {/* -------------------------------------------------------------- */}
        {/* Hero                                                           */}
        {/* -------------------------------------------------------------- */}
        <section id="home" className="srx-hero">
          <div className="srx-hero__glow" aria-hidden="true" />
          <div className="srx-wrap srx-hero__grid">
            <div className="srx-hero__copy">
              <span className="srx-eyebrow srx-hero__eyebrow">
                <span className="srx-eyebrow__dot" />
                {hero.eyebrow}
              </span>
              <h1>
                {hero.title} <em>{hero.accent}</em>
              </h1>
              <p className="srx-hero__lead">{hero.description}</p>
              <div className="srx-hero__actions">
                <SmartLink href={hero.primaryHref} className="srx-btn srx-btn--primary srx-btn--lg">
                  {hero.primaryLabel} <ArrowRight size={16} />
                </SmartLink>
                <SmartLink href={hero.secondaryHref} className="srx-btn srx-btn--outline srx-btn--lg">
                  <LockKeyhole size={15} /> {hero.secondaryLabel} <ArrowUpRight size={15} />
                </SmartLink>
              </div>
              <ul className="srx-hero__trust" aria-label="Accreditations and partnerships">
                {hero.trust.map((item, index) => {
                  const Icon = trustIcons[index % trustIcons.length]
                  return (
                    <li key={item}>
                      <Icon size={19} strokeWidth={1.6} />
                      <span>{item.replace(/-/g, '\u2011')}</span>
                    </li>
                  )
                })}
              </ul>
            </div>

            <div className="srx-hero__visual">
              <div className="srx-hero__photo">
                <img src={resolveSiteAsset(hero.visualImage)} alt={hero.visualCaption || 'Sunrise Institute classroom'} />
              </div>
              <span className="srx-hero__status"><span className="srx-status-dot"><i /></span> {hero.visualStatus}</span>
              {hero.visualCaption ? (
                <span className="srx-hero__caption"><Camera size={12} /> {hero.visualCaption}</span>
              ) : null}
              <div className="srx-hero__float">
                <span className="srx-hero__float-icon"><CalendarDays size={18} /></span>
                <div>
                  <strong>Next batch starts soon</strong>
                  <span>Limited seats · Online &amp; Thane campus</span>
                  <SmartLink href="#contact" className="srx-hero__float-link">
                    Enroll now <ArrowRight size={13} />
                  </SmartLink>
                </div>
              </div>
            </div>
          </div>

          <div className="srx-wrap">
            <dl className="srx-stats" data-reveal>
              {hero.stats.map((stat, index) => {
                const Icon = statIcons[index % statIcons.length]
                return (
                  <div key={`${stat.label}-${index}`} className="srx-stat">
                    <span className="srx-stat__icon"><Icon size={24} strokeWidth={1.55} /></span>
                    <div>
                      <dt>{stat.value}</dt>
                      <dd>{stat.label}</dd>
                    </div>
                  </div>
                )
              })}
            </dl>
          </div>
        </section>

        {/* -------------------------------------------------------------- */}
        {/* Programmes                                                     */}
        {/* -------------------------------------------------------------- */}
        <section id="services" className="srx-section srx-programmes">
          <div className="srx-wrap">
            <div className="srx-section-top">
              <SectionHead
                label="Our programmes"
                title={<>Industry-focused tracks. <em>Future-ready skills.</em></>}
              />
              <button
                type="button"
                className="srx-link srx-section-top__link"
                onClick={() => {
                  setServiceFilter('All')
                  scrollToSiteSection('#services')
                }}
              >
                View all programmes <ArrowRight size={14} />
              </button>
            </div>

            <div className="srx-filter-row" role="group" aria-label="Filter programmes" data-reveal>
              {categories.map((category) => (
                <button
                  key={category}
                  type="button"
                  className={`srx-filter-chip ${serviceFilter === category ? 'is-active' : ''}`}
                  onClick={() => setServiceFilter(category)}
                >
                  {category}
                </button>
              ))}
            </div>

            {visibleServices.length ? (
              <div className="srx-services-grid">
                {visibleServices.map((service, index) => (
                  <article
                    key={service.id}
                    className="srx-service-card"
                    data-reveal
                    style={{ '--reveal-delay': `${(index % 3) * 70}ms` }}
                  >
                    <div className="srx-service-card__media">
                      <img src={resolveSiteAsset(service.image)} alt={service.title} loading="lazy" />
                      <span className={`srx-pill srx-pill--${statusTone(service.status)}`}>{service.status}</span>
                    </div>
                    <span className="srx-service-card__icon"><ServiceIcon index={index} /></span>
                    <div className="srx-service-card__body">
                      <span className="srx-service-card__cat">{service.category}</span>
                      <h3>{service.title}</h3>
                      <div className="srx-service-meta">
                        {service.duration ? <span><Clock3 size={13} /> {service.duration}</span> : null}
                        {service.level ? <span><GraduationCap size={14} /> {service.level}</span> : null}
                      </div>
                      <p>{service.description}</p>
                      <div className="srx-service-card__foot">
                        <button type="button" className="srx-link" onClick={() => setActiveServiceId(service.id)}>
                          View details <ArrowRight size={14} />
                        </button>
                        <span className="srx-service-price">
                          <strong>{service.price}</strong>
                          <small>{service.priceNote}</small>
                        </span>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="srx-empty-state">
                <BookOpenCheck size={22} />
                <strong>No programmes in this category yet</strong>
                <span>Choose another category or reset the filter.</span>
                <button type="button" className="srx-btn srx-btn--outline srx-btn--sm" onClick={() => setServiceFilter('All')}>Show all programmes</button>
              </div>
            )}

            <div className="srx-services-footnote" data-reveal>
              <ShieldCheck size={15} />
              <span>Fees are shared batch-wise. Talk to a counsellor for the current intake, syllabus PDF and instalment options.</span>
              <SmartLink href="#contact" className="srx-link">Talk to a counsellor <ArrowRight size={14} /></SmartLink>
            </div>
          </div>
        </section>

        {/* -------------------------------------------------------------- */}
        {/* Why students choose Sunrise                                    */}
        {/* -------------------------------------------------------------- */}
        <section className="srx-why" aria-label="Why students choose Sunrise">
          <div className="srx-wrap">
            <div className="srx-why__head" data-reveal>
              <span className="srx-eyebrow">Why students choose Sunrise</span>
              <span className="srx-why__note">The Sunrise advantage</span>
            </div>
            <div className="srx-why__row" data-reveal>
              {siteAbout.reasons.map((reason, index) => {
                const Icon = whyIcons[index % whyIcons.length]
                return (
                  <div key={reason} className="srx-why__item" style={{ '--reveal-delay': `${index * 60}ms` }}>
                    <span className="srx-why__icon"><Icon size={18} strokeWidth={1.6} /></span>
                    <span className="srx-why__copy">{reason}</span>
                  </div>
                )
              })}
            </div>
          </div>
        </section>

        {/* -------------------------------------------------------------- */}
        {/* Trusted by leading organizations                               */}
        {/* -------------------------------------------------------------- */}
        <section className="srx-trusted" aria-label="Trusted by leading organizations">
          <div className="srx-wrap">
            <div className="srx-trusted__head" data-reveal>
              <span className="srx-trusted__rule" aria-hidden="true" />
              <span className="srx-eyebrow srx-trusted__label">Trusted by leading organizations</span>
              <span className="srx-trusted__rule" aria-hidden="true" />
            </div>
            <div className="srx-trusted__row" data-reveal>
              <button type="button" className="srx-trusted__arrow" onClick={() => scrollLogos(-1)} aria-label="Scroll partners left">
                <ChevronLeft size={17} />
              </button>
              <div className="srx-trusted__track" ref={logoStripRef}>
                {[0, 1].map((copy) => (
                  <div className="srx-trusted__set" key={copy} aria-hidden={copy === 1 ? 'true' : undefined}>
                    {hiringCompanies.map((company) => (
                      <span key={`${company.name}-${copy}`} className={`srx-logo srx-logo--${company.slug}`} title={company.name}>
                        <img
                          src={resolveSiteAsset(company.logo)}
                          alt={copy === 0 ? `${company.name} logo` : ''}
                          draggable="false"
                        />
                      </span>
                    ))}
                  </div>
                ))}
              </div>
              <button type="button" className="srx-trusted__arrow" onClick={() => scrollLogos(1)} aria-label="Scroll partners right">
                <ChevronRight size={17} />
              </button>
            </div>
          </div>
        </section>

        {/* -------------------------------------------------------------- */}
        {/* About / Real labs                                              */}
        {/* -------------------------------------------------------------- */}
        <section id="about" className="srx-section srx-about">
          <div className="srx-wrap srx-about__grid">
            <div className="srx-about__body">
              <div data-reveal>
                <span className="srx-eyebrow">{siteAbout.eyebrow}</span>
                <h2 className="srx-display">
                  {siteAbout.title} <em>{siteAbout.titleAccent}</em>
                </h2>
              </div>
              <div data-reveal style={{ '--reveal-delay': '80ms' }}>
                {siteAbout.paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
              <ul className="srx-checklist" data-reveal style={{ '--reveal-delay': '140ms' }}>
                <li><Check size={16} /> Live cyber labs &amp; attack simulations</li>
                <li><Check size={16} /> Guided sessions with expert mentors</li>
                <li><Check size={16} /> Career support from day one</li>
              </ul>
              <div className="srx-about__actions" data-reveal style={{ '--reveal-delay': '200ms' }}>
                <SmartLink href="#services" className="srx-btn srx-btn--primary srx-btn--lg">
                  Explore Programmes <ArrowRight size={16} />
                </SmartLink>
                <a href={siteInfo.whatsappHref} target="_blank" rel="noreferrer" className="srx-btn srx-btn--outline srx-btn--lg">
                  <MessageCircle size={15} /> Talk to a Counsellor
                </a>
              </div>
            </div>

            <div className="srx-about__media" data-reveal style={{ '--reveal-delay': '120ms' }}>
              <img src={resolveSiteAsset('site/gallery/team.jpg')} alt="Learners collaborating inside the Sunrise cyber lab" />
              <div className="srx-about__snapshot">
                {siteAbout.snapshot.map((item) => (
                  <div key={item.label}>
                    <strong>{item.value}</strong>
                    <span>{item.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* -------------------------------------------------------------- */}
        {/* Early enrolment offer                                          */}
        {/* -------------------------------------------------------------- */}
        <section className="srx-offer-wrap" aria-label="Early enrolment offer">
          <div className="srx-wrap">
            <div className="srx-offer" data-reveal>
              <div>
                <span className="srx-eyebrow srx-offer__kicker">{siteOffer.kicker}</span>
                <h2>{siteOffer.title}</h2>
                <p>{siteOffer.text} <code className="srx-offer__code">{siteOffer.code}</code></p>
              </div>
              <SmartLink href={siteOffer.ctaHref} className="srx-btn srx-btn--primary srx-btn--lg">
                {siteOffer.ctaLabel} <ArrowRight size={16} />
              </SmartLink>
            </div>
          </div>
        </section>

        {/* -------------------------------------------------------------- */}
        {/* Curriculum + lab toolkit                                       */}
        {/* -------------------------------------------------------------- */}
        <section id="curriculum" className="srx-section srx-section--white srx-curriculum">
          <div className="srx-wrap">
            <div className="srx-curriculum__head">
              <SectionHead
                label="Curriculum"
                title={<>A practical syllabus mapped to <em>real security roles.</em></>}
                copy={`The Advance Diploma brings ${curriculum.length} specialist tracks into one guided path. Select a track to see every module covered.`}
              />
              <div className="srx-curriculum__meta" data-reveal>
                <strong>{curriculum.length} specialist tracks</strong>
                <span>{totalModules} guided modules · labs included</span>
                <SmartLink href="#contact" className="srx-link">Request the full syllabus <ArrowRight size={14} /></SmartLink>
              </div>
            </div>

            <div className="srx-tracks" data-reveal>
              <div className="srx-tracks__tabs" role="tablist" aria-label="Curriculum tracks">
                {curriculum.map((track, index) => (
                  <button
                    key={track.title}
                    type="button"
                    role="tab"
                    aria-selected={activeTrack === index}
                    aria-controls="srx-track-panel"
                    className={`srx-tracks__tab ${activeTrack === index ? 'is-active' : ''}`}
                    onClick={() => setActiveTrack(index)}
                  >
                    <span className="srx-mono">{String(index + 1).padStart(2, '0')}</span>
                    <span className="srx-tracks__tab-copy">
                      <strong>{track.title}</strong>
                      <small>{track.count}</small>
                    </span>
                    <ChevronRight size={16} />
                  </button>
                ))}
              </div>

              <div className="srx-tracks__panel" id="srx-track-panel" role="tabpanel" key={activeTrack}>
                <div className="srx-tracks__panel-head">
                  <div>
                    <span className="srx-mono">Track {String(activeTrack + 1).padStart(2, '0')}</span>
                    <h3>{activeTrackData.title}</h3>
                  </div>
                  <span className="srx-tracks__count">{activeTrackData.items.length} modules</span>
                </div>
                <ol className="srx-tracks__modules">
                  {activeTrackData.items.map((item, index) => (
                    <li key={item}>
                      <span>{String(index + 1).padStart(2, '0')}</span>
                      {item}
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            <div className="srx-toolkit" data-reveal>
              <div className="srx-toolkit__head">
                <span className="srx-eyebrow">Lab toolkit</span>
                <p>Industry-standard tools practised inside guided lab sessions — not just shown on slides.</p>
              </div>
              <div className="srx-toolkit__grid">
                {labTools.map((tool, index) => (
                  <span key={tool}>
                    <i>{String(index + 1).padStart(2, '0')}</i>
                    {tool}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* -------------------------------------------------------------- */}
        {/* Career journey + placements                                    */}
        {/* -------------------------------------------------------------- */}
        <section id="journey" className="srx-section srx-journey">
          <div className="srx-wrap">
            <SectionHead
              label="Careers & placements"
              title={<>From first class to <em>your first security role.</em></>}
              copy="Four clear steps, working mentors and placement support — with salary bands and hiring partners to show where it can lead."
            />

            <div className="srx-steps">
              {journeySteps.map((step, index) => (
                <article key={step.title} className="srx-step" data-reveal style={{ '--reveal-delay': `${index * 70}ms` }}>
                  <span className="srx-step__num">{String(index + 1).padStart(2, '0')}</span>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </article>
              ))}
            </div>

            <div className="srx-salary" data-reveal>
              <div className="srx-salary__head">
                <span className="srx-eyebrow">Indicative salary bands · India</span>
                <span className="srx-salary__note">Actual outcomes depend on role, location and experience.</span>
              </div>
              <div className="srx-salary__grid">
                {salaryBands.map((band) => (
                  <div key={band.label}>
                    <span>{band.label}</span>
                    <strong>{band.value}</strong>
                  </div>
                ))}
              </div>
            </div>

            <div className="srx-placement">
              <div className="srx-placement__card" data-reveal>
                <div className="srx-placement__head">
                  <span className="srx-icon-box"><Users size={18} /></span>
                  <div>
                    <strong>Roles alumni move into</strong>
                    <small>Where the programme can take you</small>
                  </div>
                </div>
                <div className="srx-chips">
                  {jobRoles.map((role) => <span key={role}>{role}</span>)}
                </div>
              </div>
              <div className="srx-placement__card" data-reveal style={{ '--reveal-delay': '80ms' }}>
                <div className="srx-placement__head">
                  <span className="srx-icon-box"><Building2 size={18} /></span>
                  <div>
                    <strong>Alumni placed at</strong>
                    <small>Hiring and placement partners</small>
                  </div>
                </div>
                <div className="srx-companies">
                  {hiringCompanies.map((company) => <span key={company.name}>{company.name}</span>)}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* -------------------------------------------------------------- */}
        {/* Mentors                                                        */}
        {/* -------------------------------------------------------------- */}
        <section id="team" className="srx-section srx-section--white srx-team-section">
          <div className="srx-wrap">
            <SectionHead
              label="Mentors"
              title={<>Trainers who <em>work in the field.</em></>}
              copy="Learn from practising security professionals who bring real engagement experience into every session."
            />
            <div className="srx-team">
              {team.map((member, index) => (
                <article key={member.name} className="srx-team-card" data-reveal style={{ '--reveal-delay': `${index * 70}ms` }}>
                  <div className="srx-team-card__photo">
                    <img src={resolveSiteAsset(member.image)} alt={member.name} loading="lazy" />
                  </div>
                  <h3>{member.name}</h3>
                  <span className="srx-team-card__role">{member.role}</span>
                  <p>{member.bio}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* -------------------------------------------------------------- */}
        {/* Gallery                                                        */}
        {/* -------------------------------------------------------------- */}
        <section id="gallery" className="srx-section srx-gallery">
          <div className="srx-wrap">
            <div className="srx-section-top">
              <SectionHead
                label="Life at Sunrise"
                title={<>Inside our classrooms, <em>labs and community.</em></>}
                copy="Hands-on sessions, workshops and the people who make Sunrise what it is."
              />
              <span className="srx-gallery-count" data-reveal><Camera size={15} /> {gallery.length} moments</span>
            </div>
            <div className="srx-gallery-grid">
              {gallery.map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  className="srx-gallery-item"
                  onClick={() => setLightboxIndex(index)}
                  aria-label={`Open ${item.title}`}
                  data-reveal
                >
                  <img src={resolveSiteAsset(item.image)} alt={item.alt || item.title} loading="lazy" />
                  <span className="srx-gallery-item__overlay">
                    <span className="srx-gallery-item__title">{item.title}</span>
                    <span className="srx-gallery-item__zoom"><ArrowUpRight size={15} /></span>
                  </span>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* -------------------------------------------------------------- */}
        {/* Testimonials                                                   */}
        {/* -------------------------------------------------------------- */}
        <section id="testimonials" className="srx-section srx-testimonials">
          <div className="srx-wrap">
            <SectionHead
              label="Student voices"
              title={<>What our learners <em>say.</em></>}
              copy="Practical labs, working mentors and placement support — in their own words."
            />
            <div className="srx-testimonial-grid">
              {testimonials.map((item, index) => (
                <figure key={item.name} className="srx-testimonial-card" data-reveal style={{ '--reveal-delay': `${index * 80}ms` }}>
                  <div className="srx-testimonial-card__top">
                    <span className="srx-star-row" aria-label="5 out of 5 stars">
                      {[0, 1, 2, 3, 4].map((star) => <Star key={star} size={13} fill="currentColor" />)}
                    </span>
                    <Quote size={22} />
                  </div>
                  <blockquote>{item.quote}</blockquote>
                  <figcaption>
                    <img src={resolveSiteAsset(item.avatar)} alt="" />
                    <div>
                      <strong>{item.name}</strong>
                      <span>{item.detail}</span>
                    </div>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        {/* -------------------------------------------------------------- */}
        {/* Insights & events                                              */}
        {/* -------------------------------------------------------------- */}
        <section id="blog" className="srx-section srx-section--white srx-insights-section">
          <span id="events" className="srx-anchor" aria-hidden="true" />
          <div className="srx-wrap">
            <SectionHead
              label="Insights & events"
              title={<>Read, learn, <em>show up.</em></>}
              copy="Short practical reads and upcoming workshops for early-career security professionals."
            />
            <div className="srx-insights">
              <div className="srx-insights__block">
                <div className="srx-col-head" data-reveal>
                  <h3>Insights</h3>
                  <span className="srx-mono">Journal</span>
                </div>
                <div className="srx-posts">
                  {blogPosts.map((post, index) => (
                    <article key={post.title} className="srx-post" data-reveal style={{ '--reveal-delay': `${index * 70}ms` }}>
                      <div className="srx-post__thumb">
                        <img src={resolveSiteAsset(post.image)} alt="" loading="lazy" />
                      </div>
                      <div className="srx-post__copy">
                        <span className="srx-post__meta">{post.date} · {post.readTime}</span>
                        <h4>{post.title}</h4>
                        <p>{post.excerpt}</p>
                      </div>
                    </article>
                  ))}
                </div>
              </div>

              <div className="srx-insights__block srx-insights__events">
                <div className="srx-col-head" data-reveal>
                  <h3>Upcoming events</h3>
                  <span className="srx-mono">Workshops</span>
                </div>
                <div className="srx-events">
                  {events.map((event, index) => (
                    <article key={`${event.day}-${event.title}`} className="srx-event" data-reveal style={{ '--reveal-delay': `${index * 70}ms` }}>
                      <div className="srx-event__date">
                        <strong>{event.day}</strong>
                        <span>{event.month}</span>
                      </div>
                      <div className="srx-event__copy">
                        <h4>{event.title}</h4>
                        <p>{event.text}</p>
                        <span className="srx-event__tag">{event.tag}</span>
                      </div>
                      <SmartLink href="#contact" className="srx-event__go" aria-label={`Register for ${event.title}`}>
                        <ArrowUpRight size={16} />
                      </SmartLink>
                    </article>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* -------------------------------------------------------------- */}
        {/* FAQ                                                            */}
        {/* -------------------------------------------------------------- */}
        <section id="faq" className="srx-section srx-faq-section">
          <div className="srx-wrap srx-faq">
            <div className="srx-faq__intro">
              <SectionHead
                label="FAQ"
                title={<>Frequently asked <em>questions.</em></>}
                copy="Admissions, certification and placements — the essentials."
              />
              <div className="srx-faq__help" data-reveal>
                <p>Still have a question? Speak with a counsellor on WhatsApp or call us directly.</p>
                <a href={siteInfo.whatsappHref} target="_blank" rel="noreferrer" className="srx-link">
                  Chat on WhatsApp <ArrowUpRight size={14} />
                </a>
              </div>
            </div>
            <div className="srx-faq__list" data-reveal>
              {faqs.map((faq, index) => {
                const isOpen = openFaq === index
                return (
                  <div key={faq.question} className={`srx-faq-item ${isOpen ? 'is-open' : ''}`}>
                    <button
                      type="button"
                      className="srx-faq-item__trigger"
                      id={`srx-faq-trigger-${index}`}
                      aria-expanded={isOpen}
                      aria-controls={`srx-faq-panel-${index}`}
                      onClick={() => setOpenFaq((current) => (current === index ? null : index))}
                    >
                      <span>{faq.question}</span>
                      <span className="srx-faq-item__icon"><Plus size={15} /></span>
                    </button>
                    <div
                      className="srx-faq-item__panel"
                      id={`srx-faq-panel-${index}`}
                      role="region"
                      aria-labelledby={`srx-faq-trigger-${index}`}
                      hidden={!isOpen}
                    >
                      <p>{faq.answer}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </section>

        {/* -------------------------------------------------------------- */}
        {/* Contact                                                        */}
        {/* -------------------------------------------------------------- */}
        <section id="contact" className="srx-section srx-section--white srx-contact-section">
          <div className="srx-wrap srx-contact">
            <div>
              <SectionHead
                label="Contact"
                title={<>Talk to a <em>counsellor.</em></>}
                copy="Have a question about a course, fees or batch timings? Reach out on any channel below or send an enquiry."
              />
              <ul className="srx-contact-list">
                <li>
                  <a href={siteInfo.phoneHref} className="srx-contact-row">
                    <span className="srx-contact-row__icon"><Phone size={17} /></span>
                    <span className="srx-contact-row__copy">
                      <small>Call / WhatsApp</small>
                      <strong>{siteInfo.phone}</strong>
                    </span>
                  </a>
                </li>
                <li>
                  <a href={siteInfo.emailHref} className="srx-contact-row">
                    <span className="srx-contact-row__icon"><Mail size={17} /></span>
                    <span className="srx-contact-row__copy">
                      <small>Email</small>
                      <strong>{siteInfo.email}</strong>
                    </span>
                  </a>
                </li>
                <li>
                  <div className="srx-contact-row">
                    <span className="srx-contact-row__icon"><MapPin size={17} /></span>
                    <span className="srx-contact-row__copy">
                      <small>Campus</small>
                      <strong>{siteInfo.address}</strong>
                    </span>
                  </div>
                </li>
                <li>
                  <div className="srx-contact-row">
                    <span className="srx-contact-row__icon"><Clock3 size={17} /></span>
                    <span className="srx-contact-row__copy">
                      <small>Office hours</small>
                      <strong>{siteInfo.hours}</strong>
                    </span>
                  </div>
                </li>
              </ul>
              <div className="srx-map">
                <iframe
                  title="Sunrise Institute location map"
                  loading="lazy"
                  src="https://www.google.com/maps?q=Sunrise+Institute+Shreeji+Villa+Lohar+Ali+Rd+Jambli+Naka+Thane+West&output=embed"
                />
              </div>
            </div>

            <div className="srx-enquiry" data-reveal>
              {submitted ? (
                <div className="srx-enquiry-success" role="status">
                  <span className="srx-enquiry-success__icon"><CheckCircle2 size={26} /></span>
                  <span className="srx-mono">Enquiry ready</span>
                  <h3>Thanks, {submitted.name}!</h3>
                  <p>
                    Your enquiry about <strong>{submitted.course}</strong> is ready to send. Choose a channel below and our
                    counsellor will get back to you within one business day.
                  </p>
                  <div className="srx-enquiry-success__actions">
                    <a href={submitted.whatsappUrl} target="_blank" rel="noreferrer" className="srx-btn srx-btn--primary">
                      <MessageCircle size={16} /> Send on WhatsApp
                    </a>
                    <a href={submitted.mailUrl} className="srx-btn srx-btn--outline">
                      <Mail size={16} /> Send by email
                    </a>
                  </div>
                  <button
                    type="button"
                    className="srx-link"
                    onClick={() => {
                      setSubmitted(null)
                      setEnquiry({ name: '', phone: '', email: '', course: '', message: '' })
                    }}
                  >
                    Send another enquiry <ArrowRight size={14} />
                  </button>
                </div>
              ) : (
                <>
                  <div className="srx-enquiry__head">
                    <span className="srx-eyebrow">Send an enquiry</span>
                    <h3>Tell us what you want to learn</h3>
                    <p>Share your details and we will help you choose the right track.</p>
                  </div>
                  <form className="srx-form" onSubmit={handleEnquirySubmit} noValidate>
                    <div className="srx-form__row">
                      <label>
                        <span>Full name <i>*</i></span>
                        <input value={enquiry.name} onChange={handleEnquiryChange('name')} placeholder="e.g. Riya Deshpande" autoComplete="name" />
                      </label>
                      <label>
                        <span>Phone <i>*</i></span>
                        <input value={enquiry.phone} onChange={handleEnquiryChange('phone')} placeholder="+91 98xxx xxxxx" inputMode="tel" autoComplete="tel" />
                      </label>
                    </div>
                    <label>
                      <span>Email <i>*</i></span>
                      <input value={enquiry.email} onChange={handleEnquiryChange('email')} placeholder="you@example.com" type="email" autoComplete="email" />
                    </label>
                    <label>
                      <span>Programme of interest</span>
                      <select value={enquiry.course} onChange={handleEnquiryChange('course')}>
                        {courseOptions.map((option) => (
                          <option key={option} value={option}>{option}</option>
                        ))}
                      </select>
                    </label>
                    <label>
                      <span>Message</span>
                      <textarea value={enquiry.message} onChange={handleEnquiryChange('message')} rows={4} placeholder="Tell us about your background or ask about fees, batches and timings." />
                    </label>
                    {formError ? <p className="srx-form__error" role="alert">{formError}</p> : null}
                    <button type="submit" className="srx-btn srx-btn--primary srx-btn--lg srx-btn--block">
                      Send enquiry <ArrowRight size={16} />
                    </button>
                    <p className="srx-form__note"><ShieldCheck size={13} /> Your details are used only to respond to this enquiry.</p>
                  </form>
                </>
              )}
            </div>
          </div>
        </section>

        {/* -------------------------------------------------------------- */}
        {/* Assessment portal band                                         */}
        {/* -------------------------------------------------------------- */}
        <section className="srx-portal" aria-labelledby="srx-portal-title">
          <div className="srx-wrap">
            <div className="srx-portal__inner" data-reveal>
              <div>
                <span className="srx-mono srx-portal__label"><LockKeyhole size={13} /> Sunrise Assessment Portal</span>
                <h2 id="srx-portal-title">{hero.portalTitle}</h2>
                <p>{hero.portalText}</p>
              </div>
              <div className="srx-portal__actions">
                <SmartLink href={hero.portalHref} className="srx-btn srx-btn--light">
                  {hero.portalLabel} <ArrowUpRight size={15} />
                </SmartLink>
                <span className="srx-portal__meta"><i /> Students · Faculty · Administrators</span>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ---------------------------------------------------------------- */}
      {/* Footer                                                           */}
      {/* ---------------------------------------------------------------- */}
      <footer className="srx-footer">
        <div className="srx-wrap">
          <div className="srx-footer__top">
            <div className="srx-footer__brand">
              <SmartLink href="#home" className="srx-brand" aria-label="Sunrise Institute home">
                <img src={resolveSiteAsset('brand/sunrise-it-education.png')} alt="Sunrise IT Education" className="srx-brand__img" />
                <span className="srx-brand__copy">
                  <strong>Sunrise Institute</strong>
                  <small>Cyber security training</small>
                </span>
              </SmartLink>
              <p>EC-Council &amp; OffSec-aligned cyber security training in Thane, Mumbai. Secure today. Safe tomorrow.</p>
              <div className="srx-footer__tags">
                <span>ISO 9001</span>
                <span>Since 2016</span>
                <span>EC-Council partner</span>
              </div>
            </div>

            <div className="srx-footer__cols">
              <div>
                <h4>Explore</h4>
                <ul>
                  <li><SmartLink href="#services">Programmes</SmartLink></li>
                  <li><SmartLink href="#about">About</SmartLink></li>
                  <li><SmartLink href="#curriculum">Certifications</SmartLink></li>
                  <li><SmartLink href="#journey">Placements</SmartLink></li>
                  <li><SmartLink href="#gallery">Gallery</SmartLink></li>
                  <li><SmartLink href="#contact">Contact</SmartLink></li>
                </ul>
              </div>
              <div>
                <h4>Institute</h4>
                <ul>
                  <li><SmartLink href="#team">Mentors</SmartLink></li>
                  <li><SmartLink href="#blog">Insights</SmartLink></li>
                  <li><SmartLink href="#faq">FAQs</SmartLink></li>
                </ul>
              </div>
              <div>
                <h4>Portals</h4>
                <ul>
                  <li>
                    <SmartLink href="#/exams" className="srx-footer__portal">
                      <LockKeyhole size={14} /> Student Assessment Portal <ArrowUpRight size={13} />
                    </SmartLink>
                  </li>
                </ul>
                <div className="srx-footer__contact">
                  <a href={siteInfo.phoneHref}><Phone size={14} /> {siteInfo.phone}</a>
                  <a href={siteInfo.emailHref}><Mail size={14} /> {siteInfo.email}</a>
                </div>
              </div>
            </div>
          </div>

          <div className="srx-footer__bottom">
            <span>© {new Date().getFullYear()} Sunrise Institute. All rights reserved.</span>
            <span>sunrisecybersec.in · Thane, Maharashtra</span>
          </div>
        </div>
      </footer>

      <a className="srx-wa-float" href={siteInfo.whatsappHref} target="_blank" rel="noreferrer" aria-label="Chat with Sunrise Institute on WhatsApp">
        <MessageCircle size={20} />
        <span>Chat with us</span>
      </a>

      {/* ---------------------------------------------------------------- */}
      {/* Programme details dialog                                         */}
      {/* ---------------------------------------------------------------- */}
      {activeService ? (
        <div
          className="srx-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="srx-service-modal-title"
          onMouseDown={(event) => event.target === event.currentTarget && setActiveServiceId(null)}
        >
          <div className="srx-modal__card">
            <button type="button" className="srx-modal__close" onClick={() => setActiveServiceId(null)} aria-label="Close programme details">
              <X size={18} />
            </button>
            <div className="srx-modal__media">
              <img src={resolveSiteAsset(activeService.image)} alt={activeService.title} />
            </div>
            <div className="srx-modal__body">
              <span className="srx-service-card__cat">{activeService.category}</span>
              <h3 id="srx-service-modal-title">{activeService.title}</h3>
              <div className="srx-service-meta">
                {activeService.duration ? <span><Clock3 size={13} /> {activeService.duration}</span> : null}
                {activeService.level ? <span><GraduationCap size={14} /> {activeService.level}</span> : null}
                {activeService.mode ? <span><Laptop size={13} /> {activeService.mode}</span> : null}
                <span className={`srx-pill srx-pill--${statusTone(activeService.status)}`}>{activeService.status}</span>
              </div>
              <p className="srx-modal__desc">{activeService.description}</p>
              {activeService.highlights?.length ? (
                <ul className="srx-modal__highlights">
                  {activeService.highlights.map((highlight) => (
                    <li key={highlight}><CheckCircle2 size={15} /> <span>{highlight}</span></li>
                  ))}
                </ul>
              ) : null}
              <div className="srx-modal__foot">
                <div className="srx-service-price">
                  <strong>{activeService.price}</strong>
                  <small>{activeService.priceNote}</small>
                </div>
                <button type="button" className="srx-btn srx-btn--primary" onClick={() => enquireAbout(activeService.title)}>
                  Enquire now <ArrowRight size={15} />
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* ---------------------------------------------------------------- */}
      {/* Gallery lightbox                                                 */}
      {/* ---------------------------------------------------------------- */}
      {activeLightbox ? (
        <div
          className="srx-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={activeLightbox.title}
          onMouseDown={(event) => event.target === event.currentTarget && setLightboxIndex(null)}
        >
          <button type="button" className="srx-lightbox__close" onClick={() => setLightboxIndex(null)} aria-label="Close gallery">
            <X size={20} />
          </button>
          <button
            type="button"
            className="srx-lightbox__nav srx-lightbox__nav--prev"
            onClick={() => setLightboxIndex((index) => (index - 1 + gallery.length) % gallery.length)}
            aria-label="Previous image"
          >
            <ChevronLeft size={21} />
          </button>
          <figure className="srx-lightbox__figure">
            <img src={resolveSiteAsset(activeLightbox.image)} alt={activeLightbox.alt || activeLightbox.title} />
            <figcaption>
              <strong>{activeLightbox.title}</strong>
              <span>{lightboxIndex + 1} / {gallery.length}</span>
            </figcaption>
          </figure>
          <button
            type="button"
            className="srx-lightbox__nav srx-lightbox__nav--next"
            onClick={() => setLightboxIndex((index) => (index + 1) % gallery.length)}
            aria-label="Next image"
          >
            <ChevronRight size={21} />
          </button>
        </div>
      ) : null}
    </div>
  )
}

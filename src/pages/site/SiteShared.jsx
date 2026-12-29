import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  BookOpenCheck,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  Clock3,
  FlaskConical,
  GraduationCap,
  Laptop,
  Quote,
  ShieldCheck,
  Sparkles,
  Star,
  UserCheck,
} from 'lucide-react'
import {
  hiringCompanies,
  LEGACY_ANCHOR_ROUTES,
  siteAbout,
  siteOffer,
  testimonials,
} from '../../data/siteContent'
import { resolveSiteAsset } from '../../lib/siteAssets'

const EXTERNAL_RE = /^(https?:|mailto:|tel:)/i

/* --------------------------------------------------------------------------
   Links — routes, legacy anchors, external links and in-page targets
   -------------------------------------------------------------------------- */

export function normalizeHref(href) {
  if (typeof href !== 'string') return ''
  const trimmed = href.trim()
  if (!trimmed) return ''
  if (EXTERNAL_RE.test(trimmed)) return trimmed
  if (trimmed.startsWith('#')) {
    const key = trimmed.slice(1).split(/[?&]/)[0].toLowerCase()
    if (LEGACY_ANCHOR_ROUTES[key]) return LEGACY_ANCHOR_ROUTES[key]
  }
  return trimmed
}

export function isRouteHref(href) {
  if (!href) return false
  if (EXTERNAL_RE.test(href)) return false
  return href.startsWith('/') || href.startsWith('#/') || href.startsWith('?')
}

export function SmartLink({ href, className = '', children, onClick, onNavigate, ...rest }) {
  const resolved = normalizeHref(href) || '#'

  if (isRouteHref(resolved)) {
    const to = resolved.startsWith('#/') ? resolved.slice(1) : resolved
    const handleRouteClick = (event) => {
      onClick?.(event)
      if (!event.defaultPrevented) onNavigate?.()
    }
    return (
      <Link to={to} className={className} onClick={handleRouteClick} {...rest}>
        {children}
      </Link>
    )
  }

  const isHashTarget = resolved.startsWith('#') && resolved.length > 1
  const handleAnchorClick = (event) => {
    onClick?.(event)
    if (event.defaultPrevented) return
    if (isHashTarget) {
      event.preventDefault()
      const target = document.getElementById(resolved.slice(1))
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
    onNavigate?.()
  }

  return (
    <a href={resolved} className={className} onClick={handleAnchorClick} {...rest}>
      {children}
    </a>
  )
}

/* --------------------------------------------------------------------------
   Scroll reveal
   -------------------------------------------------------------------------- */

export function useReveal(deps = []) {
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}

/* --------------------------------------------------------------------------
   Small presentational building blocks
   -------------------------------------------------------------------------- */

export function SectionHead({ label, title, copy, align = 'left' }) {
  return (
    <div className={`srx-head ${align === 'center' ? 'is-center' : ''}`} data-reveal>
      <span className="srx-eyebrow">{label}</span>
      <h2>{title}</h2>
      {copy ? <p>{copy}</p> : null}
    </div>
  )
}

export function PageSpotlight({ eyebrow = 'At a glance', title, image, alt = '', icon: Icon, items = [] }) {
  return (
    <div className="srx-spotlight">
      <div className="srx-spotlight__frame">
        {image ? <img className="srx-spotlight__img" src={resolveSiteAsset(image)} alt={alt} decoding="async" /> : null}
        <div className="srx-spotlight__top">
          <span className="srx-spotlight__eyebrow"><i aria-hidden="true" />{eyebrow}</span>
          {Icon ? <span className="srx-spotlight__icon" aria-hidden="true"><Icon size={16} strokeWidth={1.7} /></span> : null}
        </div>
        {title ? <p className="srx-spotlight__caption">{title}</p> : null}
      </div>
      {items.length ? (
        <dl className="srx-spotlight__stats">
          {items.map((item) => (
            <div key={item.label}>
              <dt>{item.value}</dt>
              <dd>{item.label}</dd>
            </div>
          ))}
        </dl>
      ) : null}
    </div>
  )
}

export function PageIntro({ label, title, copy, crumbs = [], aside, children }) {
  return (
    <section className="srx-page-intro">
      <div className="srx-page-intro__glow" aria-hidden="true" />
      <div className="srx-wrap">
        <nav className="srx-crumbs" aria-label="Breadcrumb">
          <SmartLink href="/">Home</SmartLink>
          {crumbs.map((crumb, index) => (
            <span key={crumb.label} className="srx-crumbs__item">
              <ChevronRight size={12} aria-hidden="true" />
              {crumb.to && index < crumbs.length - 1 ? (
                <SmartLink href={crumb.to}>{crumb.label}</SmartLink>
              ) : (
                <span aria-current={index === crumbs.length - 1 ? 'page' : undefined}>{crumb.label}</span>
              )}
            </span>
          ))}
        </nav>
        <div className={`srx-page-intro__grid ${aside ? '' : 'is-single'}`}>
          <div className="srx-page-intro__copy" data-reveal>
            <span className="srx-eyebrow">{label}</span>
            <h1>{title}</h1>
            {copy ? <p className="srx-page-intro__lead">{copy}</p> : null}
            {children ? <div className="srx-page-intro__actions">{children}</div> : null}
          </div>
          {aside ? (
            <aside className="srx-page-intro__aside" data-reveal style={{ '--reveal-delay': '90ms' }}>
              {aside}
            </aside>
          ) : null}
        </div>
      </div>
    </section>
  )
}

export function NextSteps({ title = 'Keep exploring', links = [] }) {
  if (!links.length) return null
  return (
    <section className="srx-next" aria-label={title}>
      <div className="srx-wrap">
        <div className="srx-next__head" data-reveal>
          <span className="srx-eyebrow">Next step</span>
          <h2>{title}</h2>
        </div>
        <div className="srx-next__grid">
          {links.map((link, index) => {
            const Icon = link.icon || ArrowUpRight
            return (
              <SmartLink
                key={`${link.to}-${link.title}`}
                href={link.to}
                className="srx-next-card"
                data-reveal
                style={{ '--reveal-delay': `${index * 70}ms` }}
              >
                <span className="srx-next-card__icon"><Icon size={19} /></span>
                <span className="srx-next-card__copy">
                  <small>{link.kicker}</small>
                  <strong>{link.title}</strong>
                  <span>{link.copy}</span>
                </span>
                <ArrowRight size={16} className="srx-next-card__arrow" />
              </SmartLink>
            )
          })}
        </div>
      </div>
    </section>
  )
}

/* --------------------------------------------------------------------------
   Programmes
   -------------------------------------------------------------------------- */

export function statusTone(status = '') {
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

export function ServiceCard({ service, index = 0, onOpen, detailHref, delayIndex }) {
  const delay = (delayIndex ?? index % 3) * 70
  return (
    <article className="srx-service-card" data-reveal style={{ '--reveal-delay': `${delay}ms` }}>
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
          {onOpen ? (
            <button type="button" className="srx-link" onClick={() => onOpen(service.id)}>
              View details <ArrowRight size={14} />
            </button>
          ) : (
            <SmartLink
              href={detailHref || `/programmes?programme=${encodeURIComponent(service.id)}`}
              className="srx-link"
            >
              View details <ArrowRight size={14} />
            </SmartLink>
          )}
          <span className="srx-service-price">
            <strong>{service.price}</strong>
            <small>{service.priceNote}</small>
          </span>
        </div>
      </div>
    </article>
  )
}

/* --------------------------------------------------------------------------
   Shared marketing bands
   -------------------------------------------------------------------------- */

const whyIcons = [UserCheck, Laptop, FlaskConical, BadgeCheck, Briefcase]

export function WhyStrip() {
  return (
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
  )
}

export function TrustedLogos({ flush = false }) {
  const stripRef = useRef(null)
  const pauseUntilRef = useRef(0)

  /* Slow editorial auto-scroll for the partner wordmarks. */
  useEffect(() => {
    const strip = stripRef.current
    if (!strip) return undefined
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
    let raf = 0
    let last = performance.now()
    const tick = (now) => {
      const delta = Math.min(now - last, 48)
      last = now
      if (now >= pauseUntilRef.current) {
        strip.scrollLeft += delta * 0.05
        const half = strip.scrollWidth / 2
        if (half > 0 && strip.scrollLeft >= half) strip.scrollLeft -= half
      }
      raf = window.requestAnimationFrame(tick)
    }
    raf = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(raf)
  }, [])

  const scrollLogos = (direction) => {
    const strip = stripRef.current
    if (!strip) return
    /* Wrap seamlessly at both ends so neither arrow ever hits a dead stop. */
    const half = strip.scrollWidth / 2
    if (half > 0) {
      if (direction < 0 && strip.scrollLeft < 2) strip.scrollLeft += half
      else if (direction > 0 && strip.scrollLeft >= half - 2) strip.scrollLeft -= half
    }
    /* Pause the ambient marquee briefly so it cannot fight the smooth scroll. */
    pauseUntilRef.current = performance.now() + 900
    strip.scrollBy({ left: direction * 300, behavior: 'smooth' })
  }

  return (
    <section className={`srx-trusted ${flush ? 'srx-trusted--flush' : ''}`} aria-label="Trusted by leading organizations">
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
          <div className="srx-trusted__track" ref={stripRef}>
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
  )
}

export function OfferBand() {
  return (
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
  )
}

export function TestimonialsSection({
  label = 'Student voices',
  title = <>What our learners <em>say.</em></>,
  copy = 'Practical labs, working mentors and placement support — in their own words.',
}) {
  return (
    <section className="srx-section srx-testimonials">
      <div className="srx-wrap">
        <SectionHead label={label} title={title} copy={copy} />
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
  )
}

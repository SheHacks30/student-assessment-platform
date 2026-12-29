import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  BookOpenCheck,
  CheckCircle2,
  Clock3,
  FlaskConical,
  GraduationCap,
  Laptop,
  ShieldCheck,
  X,
} from 'lucide-react'
import { useWebsite } from '../../context/WebsiteContext'
import { resolveSiteAsset } from '../../lib/siteAssets'
import {
  NextSteps,
  OfferBand,
  PageIntro,
  PageSpotlight,
  ServiceCard,
  SmartLink,
  statusTone,
  useReveal,
} from './SiteShared'

export default function SiteProgrammes() {
  const { content } = useWebsite()
  const { services } = content
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const [serviceFilter, setServiceFilter] = useState('All')

  const activeServiceId = searchParams.get('programme')
  const activeService = useMemo(
    () => services.find((service) => service.id === activeServiceId) || null,
    [services, activeServiceId],
  )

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

  useReveal([visibleServices, activeServiceId])

  const closeService = () => setSearchParams({}, { replace: true })
  const openService = (id) => setSearchParams({ programme: id })

  useEffect(() => {
    if (!activeService) return undefined
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (event) => {
      if (event.key === 'Escape') setSearchParams({}, { replace: true })
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previous
      document.removeEventListener('keydown', onKey)
    }
  }, [activeService, setSearchParams])

  const enquireAbout = (title) => {
    navigate(`/contact?course=${encodeURIComponent(title)}`)
  }

  return (
    <>
      <PageIntro
        label="Programmes"
        title={<>Industry-focused tracks. <em>Future-ready skills.</em></>}
        copy="From the flagship Advance Diploma to specialist certification tracks — every programme is built around live labs, working mentors and placement support."
        crumbs={[{ label: 'Programmes' }]}
        aside={
          <PageSpotlight
            eyebrow="At a glance"
            title="Career-ready cyber security labs"
            image="site/hero-security-ops.webp"
            alt="Students working in a security operations lab"
            icon={GraduationCap}
            items={[
              { value: `${services.length}`, label: 'Career programmes' },
              { value: '6 months', label: 'Flagship duration' },
              { value: '100%', label: 'Practical labs' },
            ]}
          />
        }
      >
        <SmartLink href="/contact" className="srx-btn srx-btn--primary srx-btn--lg">
          Talk to a counsellor <ArrowRight size={16} />
        </SmartLink>
        <SmartLink href="/certifications" className="srx-btn srx-btn--outline srx-btn--lg">
          View curriculum <ArrowUpRight size={15} />
        </SmartLink>
      </PageIntro>

      <section className="srx-section srx-programmes srx-page-section" aria-label="All programmes">
        <div className="srx-wrap">
          <div className="srx-filter-row" role="group" aria-label="Filter programmes" data-reveal>
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                className={`srx-filter-chip ${serviceFilter === category ? 'is-active' : ''}`}
                aria-pressed={serviceFilter === category}
                onClick={() => setServiceFilter(category)}
              >
                {category}
              </button>
            ))}
          </div>

          <p className="srx-result-count" data-reveal aria-live="polite">
            Showing <strong>{visibleServices.length}</strong> of {services.length} programmes
            {serviceFilter !== 'All' ? <> in <strong>{serviceFilter}</strong></> : null}
          </p>

          {visibleServices.length ? (
            <div className="srx-services-grid">
              {visibleServices.map((service, index) => (
                <ServiceCard
                  key={service.id}
                  service={service}
                  index={index}
                  delayIndex={index % 3}
                  onOpen={openService}
                />
              ))}
            </div>
          ) : (
            <div className="srx-empty-state">
              <BookOpenCheck size={22} />
              <strong>No programmes in this category yet</strong>
              <span>Choose another category or reset the filter.</span>
              <button type="button" className="srx-btn srx-btn--outline srx-btn--sm" onClick={() => setServiceFilter('All')}>
                Show all programmes
              </button>
            </div>
          )}

          <div className="srx-services-footnote" data-reveal>
            <ShieldCheck size={15} />
            <span>Fees are shared batch-wise. Talk to a counsellor for the current intake, syllabus PDF and instalment options.</span>
            <SmartLink href="/contact" className="srx-link">
              Talk to a counsellor <ArrowRight size={14} />
            </SmartLink>
          </div>
        </div>
      </section>

      <OfferBand />

      <NextSteps
        title="Plan your next step"
        links={[
          {
            to: '/certifications',
            icon: GraduationCap,
            kicker: 'Curriculum',
            title: 'See every module',
            copy: 'Browse the specialist tracks and the tools practised in our labs.',
          },
          {
            to: '/placements',
            icon: FlaskConical,
            kicker: 'Careers',
            title: 'Where it can lead',
            copy: 'Explore salary bands, job roles and the companies our alumni join.',
          },
          {
            to: '/contact',
            icon: ArrowUpRight,
            kicker: 'Admissions',
            title: 'Talk to a counsellor',
            copy: 'Get batch dates, fee details and instalment options for your intake.',
          },
        ]}
      />

      {activeService ? (
        <div
          className="srx-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="srx-service-modal-title"
          onMouseDown={(event) => event.target === event.currentTarget && closeService()}
        >
          <div className="srx-modal__card">
            <button type="button" className="srx-modal__close" onClick={closeService} aria-label="Close programme details">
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
    </>
  )
}

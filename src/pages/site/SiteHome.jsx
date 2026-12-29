import { useMemo } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  CalendarDays,
  Camera,
  Check,
  GraduationCap,
  LockKeyhole,
  MessageCircle,
  ShieldCheck,
  TrendingUp,
  Users,
} from 'lucide-react'
import { useWebsite } from '../../context/WebsiteContext'
import {
  blogPosts,
  events,
  siteAbout,
  siteInfo,
} from '../../data/siteContent'
import { resolveSiteAsset } from '../../lib/siteAssets'
import {
  OfferBand,
  SectionHead,
  ServiceCard,
  SmartLink,
  TestimonialsSection,
  TrustedLogos,
  WhyStrip,
  useReveal,
} from './SiteShared'

const trustIcons = [Award, ShieldCheck, GraduationCap]
const statIcons = [GraduationCap, Users, TrendingUp, ShieldCheck]

export default function SiteHome() {
  const { content } = useWebsite()
  const { hero, services, gallery } = content
  const featuredServices = useMemo(() => services.slice(0, 3), [services])
  const galleryPreview = useMemo(() => gallery.slice(0, 4), [gallery])

  useReveal([services, gallery])

  return (
    <>
      {/* ---------------------------------------------------------------- */}
      {/* Hero                                                             */}
      {/* ---------------------------------------------------------------- */}
      <section className="srx-hero srx-hero--home" aria-labelledby="srx-home-title">
        <div className="srx-hero__glow" aria-hidden="true" />
        <div className="srx-wrap srx-hero__grid">
          <div className="srx-hero__copy">
            <span className="srx-eyebrow srx-hero__eyebrow">
              <span className="srx-eyebrow__dot" />
              {hero.eyebrow}
            </span>
            <h1 id="srx-home-title">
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
                <SmartLink href="/contact" className="srx-hero__float-link">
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

      <WhyStrip />
      <TrustedLogos />

      {/* ---------------------------------------------------------------- */}
      {/* Featured programmes                                              */}
      {/* ---------------------------------------------------------------- */}
      <section className="srx-section srx-programmes srx-home-programmes">
        <div className="srx-wrap">
          <div className="srx-section-top">
            <SectionHead
              label="Our programmes"
              title={<>Industry-focused tracks. <em>Future-ready skills.</em></>}
              copy="From the flagship Advance Diploma to specialist certification tracks — every programme is built around live labs and working mentors."
            />
            <SmartLink href="/programmes" className="srx-link srx-section-top__link">
              View all programmes <ArrowRight size={14} />
            </SmartLink>
          </div>

          <div className="srx-services-grid">
            {featuredServices.map((service, index) => (
              <ServiceCard key={service.id} service={service} index={index} />
            ))}
          </div>

          <div className="srx-services-footnote" data-reveal>
            <ShieldCheck size={15} />
            <span>Fees are shared batch-wise. Talk to a counsellor for the current intake, syllabus PDF and instalment options.</span>
            <SmartLink href="/contact" className="srx-link">Talk to a counsellor <ArrowRight size={14} /></SmartLink>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- */}
      {/* About preview                                                    */}
      {/* ---------------------------------------------------------------- */}
      <section className="srx-section srx-about srx-home-about">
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
              <SmartLink href="/programmes" className="srx-btn srx-btn--primary srx-btn--lg">
                Explore Programmes <ArrowRight size={16} />
              </SmartLink>
              <SmartLink href="/about" className="srx-btn srx-btn--outline srx-btn--lg">
                More about Sunrise <ArrowUpRight size={15} />
              </SmartLink>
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

      <OfferBand />

      <TestimonialsSection />

      {/* ---------------------------------------------------------------- */}
      {/* Insights & events preview                                        */}
      {/* ---------------------------------------------------------------- */}
      <section className="srx-section srx-section--white srx-insights-section">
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
              <SmartLink href="/insights" className="srx-link srx-block-link">
                Read all insights <ArrowRight size={14} />
              </SmartLink>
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
                    <SmartLink
                      href={`/contact?event=${encodeURIComponent(event.title)}`}
                      className="srx-event__go"
                      aria-label={`Register for ${event.title}`}
                    >
                      <ArrowUpRight size={16} />
                    </SmartLink>
                  </article>
                ))}
              </div>
              <SmartLink href="/events" className="srx-link srx-block-link">
                See all events <ArrowRight size={14} />
              </SmartLink>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- */}
      {/* Gallery preview                                                  */}
      {/* ---------------------------------------------------------------- */}
      <section className="srx-section srx-gallery srx-home-gallery">
        <div className="srx-wrap">
          <div className="srx-section-top">
            <SectionHead
              label="Life at Sunrise"
              title={<>Inside our classrooms, <em>labs and community.</em></>}
              copy="Hands-on sessions, workshops and the people who make Sunrise what it is."
            />
            <SmartLink href="/gallery" className="srx-link srx-section-top__link">
              Open full gallery <ArrowRight size={14} />
            </SmartLink>
          </div>
          <div className="srx-gallery-grid">
            {galleryPreview.map((item, index) => (
              <SmartLink
                key={item.id}
                href="/gallery"
                className="srx-gallery-item"
                aria-label={`View ${item.title} in the gallery`}
                data-reveal
                style={{ '--reveal-delay': `${(index % 4) * 60}ms` }}
              >
                <img src={resolveSiteAsset(item.image)} alt={item.alt || item.title} loading="lazy" />
                <span className="srx-gallery-item__overlay">
                  <span className="srx-gallery-item__title">{item.title}</span>
                  <span className="srx-gallery-item__zoom"><ArrowUpRight size={15} /></span>
                </span>
              </SmartLink>
            ))}
          </div>
          <p className="srx-home-gallery__note">
            <Camera size={15} /> {gallery.length} moments from classes, labs and workshops.{' '}
            <SmartLink href="/gallery" className="srx-link">Explore the gallery <ArrowRight size={13} /></SmartLink>
          </p>
        </div>
      </section>
    </>
  )
}

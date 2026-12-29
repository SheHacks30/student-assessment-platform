import { useEffect, useState } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Camera,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  X,
} from 'lucide-react'
import { useWebsite } from '../../context/WebsiteContext'
import { resolveSiteAsset } from '../../lib/siteAssets'
import {
  NextSteps,
  PageIntro,
  PageSpotlight,
  SmartLink,
  useReveal,
} from './SiteShared'

export default function SiteGallery() {
  const { content } = useWebsite()
  const { gallery } = content
  const [lightboxIndex, setLightboxIndex] = useState(null)
  const activeLightbox = lightboxIndex === null ? null : gallery[lightboxIndex] || null

  useReveal([gallery.length])

  useEffect(() => {
    if (lightboxIndex === null) return undefined
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (event) => {
      if (event.key === 'Escape') setLightboxIndex(null)
      if (event.key === 'ArrowRight') setLightboxIndex((index) => (index + 1) % gallery.length)
      if (event.key === 'ArrowLeft') setLightboxIndex((index) => (index - 1 + gallery.length) % gallery.length)
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previous
      document.removeEventListener('keydown', onKey)
    }
  }, [lightboxIndex, gallery.length])

  useEffect(() => {
    setLightboxIndex(null)
  }, [gallery.length])

  return (
    <>
      <PageIntro
        label="Life at Sunrise"
        title={<>Inside our classrooms, <em>labs and community.</em></>}
        copy="Hands-on sessions, workshops and the people who make Sunrise what it is. Select any photo to open it full size."
        crumbs={[{ label: 'Gallery' }]}
        aside={
          <PageSpotlight
            eyebrow="Photo gallery"
            title="Inside our classrooms and labs"
            image="site/blog/ceh-vs-oscp.jpg"
            alt="A computer lab prepared for a cyber security training session"
            icon={Camera}
            items={[
              { value: `${gallery.length}`, label: 'Moments captured' },
              { value: 'Thane', label: 'Campus & labs' },
              { value: '2016', label: 'Teaching since' },
            ]}
          />
        }
      >
        <SmartLink href="/contact" className="srx-btn srx-btn--primary srx-btn--lg">
          Book a campus visit <ArrowRight size={16} />
        </SmartLink>
        <SmartLink href="/about" className="srx-btn srx-btn--outline srx-btn--lg">
          Meet the mentors <ArrowUpRight size={15} />
        </SmartLink>
      </PageIntro>

      <section className="srx-section srx-gallery srx-page-section" aria-label="Photo gallery">
        <div className="srx-wrap">
          <div className="srx-section-top">
            <span className="srx-gallery-count" data-reveal>
              <Camera size={15} /> {gallery.length} moments from classes, labs and workshops
            </span>
          </div>
          <div className="srx-gallery-grid srx-gallery-grid--full">
            {gallery.map((item, index) => (
              <button
                key={item.id}
                type="button"
                className="srx-gallery-item"
                onClick={() => setLightboxIndex(index)}
                aria-label={`Open ${item.title}`}
                data-reveal
                style={{ '--reveal-delay': `${(index % 4) * 60}ms` }}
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

      <NextSteps
        title="Come see it for yourself"
        links={[
          {
            to: '/programmes',
            icon: GraduationCap,
            kicker: 'Programmes',
            title: 'Explore our tracks',
            copy: 'Find the programme that matches your background and goals.',
          },
          {
            to: '/events',
            icon: CalendarDays,
            kicker: 'Events',
            title: 'Join a free workshop',
            copy: 'Attend a bootcamp or live walkthrough before you enrol.',
          },
          {
            to: '/contact',
            icon: ArrowUpRight,
            kicker: 'Visit us',
            title: 'Plan a campus visit',
            copy: 'Meet the mentors and tour the labs at our Thane campus.',
          },
        ]}
      />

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
    </>
  )
}

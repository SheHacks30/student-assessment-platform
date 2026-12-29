import {
  ArrowRight,
  ArrowUpRight,
  BookOpenCheck,
  CalendarDays,
  GraduationCap,
  MapPin,
} from 'lucide-react'
import { events } from '../../data/siteContent'
import {
  NextSteps,
  PageIntro,
  PageSpotlight,
  SmartLink,
  useReveal,
} from './SiteShared'

export default function SiteEvents() {
  useReveal([events])

  return (
    <>
      <PageIntro
        label="Events & workshops"
        title={<>Learn with us, <em>live and hands-on.</em></>}
        copy="Free bootcamps, live bug bounty walkthroughs and specialist masterclasses — on campus in Thane and online. Pick a session and reserve your seat."
        crumbs={[{ label: 'Events' }]}
        aside={
          <PageSpotlight
            eyebrow="What's coming up"
            title="Workshops, bootcamps and live labs"
            image="site/gallery/lab.jpg"
            alt="Machine learning workshop station in the Sunrise lab"
            icon={CalendarDays}
            items={[
              { value: `${events.length}`, label: 'Upcoming sessions' },
              { value: 'Free', label: 'Entry for all' },
              { value: 'Hybrid', label: 'Online + Thane' },
            ]}
          />
        }
      >
        <SmartLink href="/contact" className="srx-btn srx-btn--primary srx-btn--lg">
          Ask about events <ArrowRight size={16} />
        </SmartLink>
        <SmartLink href="/insights" className="srx-btn srx-btn--outline srx-btn--lg">
          Read insights <ArrowUpRight size={15} />
        </SmartLink>
      </PageIntro>

      <section className="srx-section srx-section--white srx-events-section" aria-label="Upcoming events">
        <div className="srx-wrap">
          <div className="srx-events-grid">
            {events.map((event, index) => (
              <article key={`${event.day}-${event.title}`} className="srx-event-card" data-reveal style={{ '--reveal-delay': `${index * 80}ms` }}>
                <div className="srx-event-card__top">
                  <div className="srx-event__date">
                    <strong>{event.day}</strong>
                    <span>{event.month}</span>
                  </div>
                  <span className="srx-event__tag">{event.tag}</span>
                </div>
                <h2>{event.title}</h2>
                <p>{event.text}</p>
                <div className="srx-event-card__foot">
                  <span className="srx-event-card__format">
                    {event.tag === 'Online' ? <BookOpenCheck size={14} /> : <MapPin size={14} />}
                    {event.tag === 'Online' ? 'Live online session' : 'Thane campus'}
                  </span>
                  <SmartLink
                    href={`/contact?event=${encodeURIComponent(event.title)}`}
                    className="srx-btn srx-btn--primary srx-btn--sm"
                  >
                    Register <ArrowRight size={14} />
                  </SmartLink>
                </div>
              </article>
            ))}
          </div>

          <p className="srx-events-note" data-reveal>
            <CalendarDays size={15} /> All sessions are free, but seats are limited. Registration takes less than a minute.
          </p>
        </div>
      </section>

      <NextSteps
        title="Before the next session"
        links={[
          {
            to: '/programmes',
            icon: GraduationCap,
            kicker: 'Programmes',
            title: 'Explore full programmes',
            copy: 'Go beyond the workshop with a guided, lab-first career track.',
          },
          {
            to: '/certifications',
            icon: BookOpenCheck,
            kicker: 'Curriculum',
            title: 'Preview the syllabus',
            copy: 'See the specialist tracks and tools covered in our flagship diploma.',
          },
          {
            to: '/insights',
            icon: ArrowUpRight,
            kicker: 'Journal',
            title: 'Read before you attend',
            copy: 'Practical notes on ethical hacking, certifications and AI security.',
          },
        ]}
      />
    </>
  )
}

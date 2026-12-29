import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BadgeCheck,
  Check,
  GraduationCap,
  MessageCircle,
  ShieldCheck,
} from 'lucide-react'
import { resolveSiteAsset } from '../../lib/siteAssets'
import { siteAbout, siteInfo, team } from '../../data/siteContent'
import {
  NextSteps,
  PageIntro,
  PageSpotlight,
  SectionHead,
  SmartLink,
  WhyStrip,
  useReveal,
} from './SiteShared'

export default function SiteAbout() {
  useReveal([team])

  return (
    <>
      <PageIntro
        label="About Sunrise"
        title={<>Sunrise Institute <em>of Cyber Security</em></>}
        copy="An EC-Council & OffSec-aligned cyber security institute in Thane, Mumbai — training students since 2016 under practising security professionals."
        crumbs={[{ label: 'About' }]}
        aside={
          <PageSpotlight
            eyebrow="Since 2016 in Thane"
            title="Learn. Practice. Protect."
            image="site/gallery/classroom.jpg"
            alt="Students working together during a Sunrise classroom session"
            icon={BadgeCheck}
            items={[
              { value: '2016', label: 'Training since' },
              { value: '500+', label: 'Students trained' },
              { value: 'ISO 9001', label: 'Certified institute' },
            ]}
          />
        }
      >
        <SmartLink href="/programmes" className="srx-btn srx-btn--primary srx-btn--lg">
          Explore programmes <ArrowRight size={16} />
        </SmartLink>
        <SmartLink href="/contact" className="srx-btn srx-btn--outline srx-btn--lg">
          Visit the campus <ArrowUpRight size={15} />
        </SmartLink>
      </PageIntro>

      <WhyStrip />

      <section className="srx-section srx-about srx-page-section" aria-labelledby="srx-about-story-title">
        <div className="srx-wrap srx-about__grid">
          <div className="srx-about__body">
            <div data-reveal>
              <span className="srx-eyebrow">{siteAbout.eyebrow}</span>
              <h2 id="srx-about-story-title" className="srx-display">
                {siteAbout.title} <em>{siteAbout.titleAccent}</em>
              </h2>
            </div>
            <div data-reveal style={{ '--reveal-delay': '80ms' }}>
              {siteAbout.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
              <p>
                From your first lab session to your first security role, our mentors stay close — reviewing your work,
                pushing you through real-world scenarios and helping you present what you can do.
              </p>
            </div>
            <ul className="srx-checklist" data-reveal style={{ '--reveal-delay': '140ms' }}>
              <li><Check size={16} /> Live cyber labs &amp; attack simulations</li>
              <li><Check size={16} /> Guided sessions with expert mentors</li>
              <li><Check size={16} /> Career support from day one</li>
            </ul>
            <div className="srx-credential-row" data-reveal style={{ '--reveal-delay': '180ms' }}>
              {siteAbout.badges.map((badge, index) => {
                const Icon = [Award, ShieldCheck, BadgeCheck][index % 3]
                return (
                  <span key={badge}>
                    <Icon size={15} /> {badge}
                  </span>
                )
              })}
            </div>
            <div className="srx-about__actions" data-reveal style={{ '--reveal-delay': '220ms' }}>
              <SmartLink href="/programmes" className="srx-btn srx-btn--primary srx-btn--lg">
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

      <section className="srx-section srx-section--white srx-team-section" aria-labelledby="srx-team-title">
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

      <NextSteps
        title="Explore Sunrise"
        links={[
          {
            to: '/programmes',
            icon: GraduationCap,
            kicker: 'Programmes',
            title: 'Find your track',
            copy: 'Compare the Advance Diploma with specialist certification programmes.',
          },
          {
            to: '/placements',
            icon: ArrowUpRight,
            kicker: 'Careers',
            title: 'See placement outcomes',
            copy: 'Salary bands, alumni roles and the companies that hire our graduates.',
          },
          {
            to: '/gallery',
            icon: ArrowUpRight,
            kicker: 'Campus life',
            title: 'Step inside the labs',
            copy: 'Photos from classrooms, workshops and the Sunrise community.',
          },
        ]}
      />
    </>
  )
}

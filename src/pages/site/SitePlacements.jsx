import {
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  Building2,
  GraduationCap,
  Users,
} from 'lucide-react'
import {
  hiringCompanies,
  jobRoles,
  journeySteps,
  salaryBands,
} from '../../data/siteContent'
import {
  NextSteps,
  PageIntro,
  PageSpotlight,
  SectionHead,
  SmartLink,
  TestimonialsSection,
  TrustedLogos,
  useReveal,
} from './SiteShared'

export default function SitePlacements() {
  useReveal([journeySteps])

  return (
    <>
      <PageIntro
        label="Careers & placements"
        title={<>From first class to <em>your first security role.</em></>}
        copy="Four clear steps, working mentors and placement support — with salary bands and hiring partners to show where it can lead."
        crumbs={[{ label: 'Placements' }]}
        aside={
          <PageSpotlight
            eyebrow="Outcomes snapshot"
            title="From first class to first security role"
            image="site/gallery/team.jpg"
            alt="Sunrise learners collaborating around laptops"
            icon={Briefcase}
            items={[
              { value: '₹3–21', label: 'LPA alumni range' },
              { value: '500+', label: 'Students trained' },
              { value: `${hiringCompanies.length}+`, label: 'Hiring partners' },
            ]}
          />
        }
      >
        <SmartLink href="/contact" className="srx-btn srx-btn--primary srx-btn--lg">
          Talk to a counsellor <ArrowRight size={16} />
        </SmartLink>
        <SmartLink href="/programmes" className="srx-btn srx-btn--outline srx-btn--lg">
          Explore programmes <ArrowUpRight size={15} />
        </SmartLink>
      </PageIntro>

      <section className="srx-section srx-journey srx-page-section" aria-labelledby="srx-journey-title">
        <div className="srx-wrap">
          <SectionHead
            label="Career journey"
            title={<>Four steps from <em>learning to earning.</em></>}
            copy="Enrollment, academic training, certification and placement support — one structured path with mentors beside you throughout."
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

      <TrustedLogos flush />

      <TestimonialsSection
        label="Placement stories"
        title={<>What our learners <em>say.</em></>}
        copy="Practical labs, working mentors and placement support — in their own words."
      />

      <NextSteps
        title="Make your move"
        links={[
          {
            to: '/programmes',
            icon: Briefcase,
            kicker: 'Programmes',
            title: 'Pick your programme',
            copy: 'Compare the flagship Advance Diploma with specialist certification tracks.',
          },
          {
            to: '/certifications',
            icon: GraduationCap,
            kicker: 'Curriculum',
            title: 'Inspect the syllabus',
            copy: 'See all seven tracks, the modules and the tools practised in labs.',
          },
          {
            to: '/contact',
            icon: ArrowUpRight,
            kicker: 'Admissions',
            title: 'Book a counselling call',
            copy: 'Ask about eligibility, batch timings, fees and placement support.',
          },
        ]}
      />
    </>
  )
}

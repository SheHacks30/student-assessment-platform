import { useMemo, useState } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  BookOpenCheck,
  ChevronRight,
  FlaskConical,
  GraduationCap,
} from 'lucide-react'
import { curriculum, labTools } from '../../data/siteContent'
import {
  NextSteps,
  PageIntro,
  PageSpotlight,
  SectionHead,
  SmartLink,
  useReveal,
} from './SiteShared'

export default function SiteCertifications() {
  const [activeTrack, setActiveTrack] = useState(0)
  const activeTrackData = curriculum[activeTrack] || curriculum[0]
  const totalModules = useMemo(
    () => curriculum.reduce((total, item) => total + item.items.length, 0),
    [],
  )

  useReveal([activeTrack])

  return (
    <>
      <PageIntro
        label="Curriculum & certifications"
        title={<>A practical syllabus mapped to <em>real security roles.</em></>}
        copy="The Advance Diploma brings seven specialist tracks into one guided path. Every track pairs structured theory with live labs and the tools used by working security teams."
        crumbs={[{ label: 'Certifications' }]}
        aside={
          <PageSpotlight
            eyebrow="Curriculum map"
            title="Hands-on labs. Real tools."
            image="site/gallery/workshop.jpg"
            alt="A learner working inside a server and networking lab"
            icon={FlaskConical}
            items={[
              { value: `${curriculum.length}`, label: 'Specialist tracks' },
              { value: `${totalModules}`, label: 'Guided modules' },
              { value: `${labTools.length}`, label: 'Lab tools' },
            ]}
          />
        }
      >
        <SmartLink href="/contact" className="srx-btn srx-btn--primary srx-btn--lg">
          Request the full syllabus <ArrowRight size={16} />
        </SmartLink>
        <SmartLink href="/programmes" className="srx-btn srx-btn--outline srx-btn--lg">
          Compare programmes <ArrowUpRight size={15} />
        </SmartLink>
      </PageIntro>

      <section className="srx-section srx-section--white srx-curriculum srx-page-section" aria-label="Curriculum tracks">
        <div className="srx-wrap">
          <div className="srx-curriculum__head">
            <SectionHead
              label="Specialist tracks"
              title={<>Select a track to see <em>every module covered.</em></>}
              copy={`The flagship programme combines ${curriculum.length} specialist tracks into one guided, lab-first path with certification alignment.`}
            />
            <div className="srx-curriculum__meta" data-reveal>
              <strong>{curriculum.length} specialist tracks</strong>
              <span>{totalModules} guided modules · labs included</span>
              <SmartLink href="/contact" className="srx-link">
                Request the full syllabus <ArrowRight size={14} />
              </SmartLink>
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

      <NextSteps
        title="Turn the syllabus into a career"
        links={[
          {
            to: '/programmes',
            icon: BookOpenCheck,
            kicker: 'Programmes',
            title: 'Choose your programme',
            copy: 'See duration, level, mode and batch fees for every track.',
          },
          {
            to: '/placements',
            icon: GraduationCap,
            kicker: 'Placements',
            title: 'Map modules to roles',
            copy: 'Understand the job roles and salary bands this curriculum unlocks.',
          },
          {
            to: '/contact',
            icon: FlaskConical,
            kicker: 'Admissions',
            title: 'Get the syllabus PDF',
            copy: 'Share your details and our counsellor will send the full breakdown.',
          },
        ]}
      />
    </>
  )
}

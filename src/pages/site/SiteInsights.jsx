import {
  ArrowRight,
  ArrowUpRight,
  BookOpenCheck,
  CalendarDays,
  GraduationCap,
} from 'lucide-react'
import { blogPosts } from '../../data/siteContent'
import { resolveSiteAsset } from '../../lib/siteAssets'
import {
  NextSteps,
  PageIntro,
  PageSpotlight,
  SmartLink,
  useReveal,
} from './SiteShared'

const topics = ['Ethical hacking', 'Certifications', 'AI security', 'Career growth', 'Lab practice']

export default function SiteInsights() {
  useReveal([blogPosts])

  return (
    <>
      <PageIntro
        label="Insights"
        title={<>Practical reads for <em>security professionals.</em></>}
        copy="Short, field-tested notes on tools, certifications and the skills that move careers forward — written for early-career security learners."
        crumbs={[{ label: 'Insights' }]}
        aside={
          <PageSpotlight
            eyebrow="Sunrise journal"
            title="Practical reads for security professionals"
            image="site/gallery/group.jpg"
            alt="Students collaborating around a laptop during a hands-on lab"
            icon={BookOpenCheck}
            items={[
              { value: `${blogPosts.length}`, label: 'Latest articles' },
              { value: '5 min', label: 'Average read' },
              { value: '2026', label: 'Edition' },
            ]}
          />
        }
      >
        <SmartLink href="/events" className="srx-btn srx-btn--primary srx-btn--lg">
          <CalendarDays size={15} /> See upcoming events
        </SmartLink>
        <SmartLink href="/programmes" className="srx-btn srx-btn--outline srx-btn--lg">
          Explore programmes <ArrowUpRight size={15} />
        </SmartLink>
      </PageIntro>

      <section className="srx-section srx-section--white srx-journal-section" aria-label="Journal articles">
        <div className="srx-wrap">
          <div className="srx-topic-row" data-reveal aria-label="Topics we cover">
            <span className="srx-mono">Topics</span>
            {topics.map((topic) => (
              <span key={topic} className="srx-topic-chip">{topic}</span>
            ))}
          </div>

          <div className="srx-journal-grid">
            {blogPosts.map((post, index) => (
              <article key={post.title} className="srx-journal-card" data-reveal style={{ '--reveal-delay': `${index * 80}ms` }}>
                <div className="srx-journal-card__media">
                  <img src={resolveSiteAsset(post.image)} alt="" loading="lazy" />
                  <span className="srx-journal-card__tag">{topics[index % topics.length]}</span>
                </div>
                <div className="srx-journal-card__body">
                  <span className="srx-post__meta">{post.date} · {post.readTime}</span>
                  <h2>{post.title}</h2>
                  <p>{post.excerpt}</p>
                  <div className="srx-journal-card__foot">
                    <span><BookOpenCheck size={14} /> Sunrise journal</span>
                    <SmartLink href="/contact" className="srx-link">
                      Ask a mentor <ArrowRight size={14} />
                    </SmartLink>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <NextSteps
        title="Keep learning"
        links={[
          {
            to: '/events',
            icon: CalendarDays,
            kicker: 'Events',
            title: 'Attend a live session',
            copy: 'Free bootcamps, bug bounty walkthroughs and AI security masterclasses.',
          },
          {
            to: '/certifications',
            icon: GraduationCap,
            kicker: 'Curriculum',
            title: 'See the full syllabus',
            copy: 'Seven specialist tracks mapped to the tools and roles employers hire for.',
          },
          {
            to: '/programmes',
            icon: ArrowUpRight,
            kicker: 'Programmes',
            title: 'Find your programme',
            copy: 'Compare formats, duration and fees to pick the right starting point.',
          },
        ]}
      />
    </>
  )
}

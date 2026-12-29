import { useState } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  BookOpenCheck,
  MessageCircle,
  Plus,
} from 'lucide-react'
import { faqs, siteInfo } from '../../data/siteContent'
import {
  NextSteps,
  PageIntro,
  SmartLink,
  useReveal,
} from './SiteShared'

export default function SiteFaq() {
  const [openFaq, setOpenFaq] = useState(null)

  useReveal([openFaq])

  return (
    <>
      <PageIntro
        label="FAQ"
        title={<>Frequently asked <em>questions.</em></>}
        copy="Admissions, certification, fees and placements — the essentials answered. If something is still unclear, a counsellor is one message away."
        crumbs={[{ label: 'FAQ' }]}
      >
        <SmartLink href="/contact" className="srx-btn srx-btn--primary srx-btn--lg">
          Contact admissions <ArrowRight size={16} />
        </SmartLink>
        <a href={siteInfo.whatsappHref} target="_blank" rel="noreferrer" className="srx-btn srx-btn--outline srx-btn--lg">
          <MessageCircle size={15} /> Chat on WhatsApp
        </a>
      </PageIntro>

      <section className="srx-section srx-faq-section srx-page-section" aria-label="Frequently asked questions">
        <div className="srx-wrap srx-faq srx-faq--page">
          <aside className="srx-faq__help srx-faq__help--page" data-reveal>
            <span className="srx-icon-box"><MessageCircle size={18} /></span>
            <span className="srx-mono">Still have a question?</span>
            <h2>Talk to a counsellor.</h2>
            <p>Speak with our admissions team on WhatsApp or call us directly — we will help you pick the right track.</p>
            <a href={siteInfo.whatsappHref} target="_blank" rel="noreferrer" className="srx-btn srx-btn--primary">
              Chat on WhatsApp <ArrowUpRight size={15} />
            </a>
            <a href={siteInfo.phoneHref} className="srx-link">
              {siteInfo.phone} <ArrowRight size={14} />
            </a>
          </aside>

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

      <NextSteps
        title="Ready to take the next step?"
        links={[
          {
            to: '/programmes',
            icon: BookOpenCheck,
            kicker: 'Programmes',
            title: 'Compare programmes',
            copy: 'See duration, level, mode and fees for every programme.',
          },
          {
            to: '/placements',
            icon: ArrowUpRight,
            kicker: 'Placements',
            title: 'Review career outcomes',
            copy: 'Salary bands, job roles and hiring partners in one view.',
          },
          {
            to: '/contact',
            icon: MessageCircle,
            kicker: 'Admissions',
            title: 'Send an enquiry',
            copy: 'Share your details and get a response within one business day.',
          },
        ]}
      />
    </>
  )
}

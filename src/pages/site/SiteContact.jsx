import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
} from 'lucide-react'
import { useWebsite } from '../../context/WebsiteContext'
import { siteInfo } from '../../data/siteContent'
import {
  PageIntro,
  PageSpotlight,
  SectionHead,
  SmartLink,
  useReveal,
} from './SiteShared'

export default function SiteContact() {
  const { content } = useWebsite()
  const { services } = content
  const [searchParams] = useSearchParams()
  const paramCourse = searchParams.get('course') || ''
  const paramEvent = searchParams.get('event') || ''

  const baseCourseOptions = useMemo(
    () => ['Not sure yet', ...services.map((service) => service.title)],
    [services],
  )

  const courseOptions = useMemo(
    () => (paramCourse && !baseCourseOptions.includes(paramCourse) ? [...baseCourseOptions, paramCourse] : baseCourseOptions),
    [baseCourseOptions, paramCourse],
  )

  const buildEnquiry = () => ({
    name: '',
    phone: '',
    email: '',
    course: paramCourse || 'Not sure yet',
    message: paramEvent ? `I'd like to register for "${paramEvent}".` : '',
    event: paramEvent,
  })

  const [enquiry, setEnquiry] = useState(buildEnquiry)
  const [formError, setFormError] = useState('')
  const [submitted, setSubmitted] = useState(null)

  useReveal([submitted, paramEvent, paramCourse])

  useEffect(() => {
    if (!paramCourse && !paramEvent) return
    setSubmitted(null)
    setEnquiry((current) => ({
      ...current,
      course: paramCourse || current.course || 'Not sure yet',
      message: paramEvent ? `I'd like to register for "${paramEvent}".` : current.message,
      event: paramEvent,
    }))
  }, [paramCourse, paramEvent])

  const handleEnquiryChange = (field) => (event) => {
    setEnquiry((current) => ({ ...current, [field]: event.target.value }))
    if (formError) setFormError('')
  }

  const handleEnquirySubmit = (event) => {
    event.preventDefault()
    if (!enquiry.name.trim() || !enquiry.phone.trim() || !enquiry.email.trim()) {
      setFormError('Please add your name, phone number and email so our counsellor can reach you.')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(enquiry.email.trim())) {
      setFormError('Enter a valid email address.')
      return
    }
    const eventName = enquiry.event || paramEvent
    const course = enquiry.course || courseOptions[0]
    const message = [
      eventName
        ? `Hi Sunrise Institute, I would like to register for the "${eventName}" event.`
        : `Hi Sunrise Institute, I would like to know more about ${course}.`,
      `Name: ${enquiry.name.trim()}`,
      `Phone: ${enquiry.phone.trim()}`,
      `Email: ${enquiry.email.trim()}`,
      enquiry.message.trim() ? `Message: ${enquiry.message.trim()}` : '',
    ]
      .filter(Boolean)
      .join('\n')
    const subject = eventName ? `Event registration · ${eventName}` : `Course enquiry · ${course}`
    const whatsappUrl = `${siteInfo.whatsappHref}?text=${encodeURIComponent(message)}`
    const mailUrl = `${siteInfo.emailHref}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`
    setSubmitted({
      name: enquiry.name.trim().split(' ')[0],
      course: eventName ? `Event · ${eventName}` : course,
      whatsappUrl,
      mailUrl,
    })
    setFormError('')
  }

  const resetEnquiry = () => {
    setSubmitted(null)
    setEnquiry(buildEnquiry())
    setFormError('')
  }

  return (
    <>
      <PageIntro
        label="Contact"
        title={<>Talk to a <em>counsellor.</em></>}
        copy="Have a question about a course, fees or batch timings? Reach out on any channel below or send an enquiry and we will get back within one business day."
        crumbs={[{ label: 'Contact' }]}
        aside={
          <PageSpotlight
            eyebrow="Visit or call"
            title="Your next batch starts in Thane"
            image="site/services/ceh.jpg"
            alt="A student practising on a laptop during a cyber security lab"
            icon={MapPin}
            items={[
              { value: 'Thane West', label: 'Campus location' },
              { value: 'Mon-Sat', label: '10 AM - 7 PM' },
              { value: '< 1 day', label: 'Enquiry response' },
            ]}
          />
        }
      >
        <SmartLink href={siteInfo.phoneHref} className="srx-btn srx-btn--primary srx-btn--lg">
          <Phone size={15} /> Call {siteInfo.phone}
        </SmartLink>
        <SmartLink href={siteInfo.whatsappHref} className="srx-btn srx-btn--outline srx-btn--lg" target="_blank" rel="noreferrer">
          <MessageCircle size={15} /> Message on WhatsApp
        </SmartLink>
      </PageIntro>

      <section className="srx-section srx-section--white srx-contact-section srx-page-section" aria-label="Contact details and enquiry form">
        <div className="srx-wrap srx-contact">
          <div>
            <SectionHead
              label="Reach us directly"
              title={<>We are here to <em>help.</em></>}
              copy="Call, message on WhatsApp, email or visit our Thane campus near the railway station."
            />
            <ul className="srx-contact-list">
              <li>
                <a href={siteInfo.phoneHref} className="srx-contact-row">
                  <span className="srx-contact-row__icon"><Phone size={17} /></span>
                  <span className="srx-contact-row__copy">
                    <small>Call / WhatsApp</small>
                    <strong>{siteInfo.phone}</strong>
                  </span>
                </a>
              </li>
              <li>
                <a href={siteInfo.emailHref} className="srx-contact-row">
                  <span className="srx-contact-row__icon"><Mail size={17} /></span>
                  <span className="srx-contact-row__copy">
                    <small>Email</small>
                    <strong>{siteInfo.email}</strong>
                  </span>
                </a>
              </li>
              <li>
                <div className="srx-contact-row">
                  <span className="srx-contact-row__icon"><MapPin size={17} /></span>
                  <span className="srx-contact-row__copy">
                    <small>Campus</small>
                    <strong>{siteInfo.address}</strong>
                  </span>
                </div>
              </li>
              <li>
                <div className="srx-contact-row">
                  <span className="srx-contact-row__icon"><Clock3 size={17} /></span>
                  <span className="srx-contact-row__copy">
                    <small>Office hours</small>
                    <strong>{siteInfo.hours}</strong>
                  </span>
                </div>
              </li>
            </ul>
            <div className="srx-map">
              <iframe
                title="Sunrise Institute location map"
                loading="lazy"
                src="https://www.google.com/maps?q=Sunrise+Institute+Shreeji+Villa+Lohar+Ali+Rd+Jambli+Naka+Thane+West&output=embed"
              />
            </div>
          </div>

          <div className="srx-enquiry" data-reveal>
            {submitted ? (
              <div className="srx-enquiry-success" role="status">
                <span className="srx-enquiry-success__icon"><CheckCircle2 size={26} /></span>
                <span className="srx-mono">Enquiry ready</span>
                <h3>Thanks, {submitted.name}!</h3>
                <p>
                  Your enquiry about <strong>{submitted.course}</strong> is ready to send. Choose a channel below and our
                  counsellor will get back to you within one business day.
                </p>
                <div className="srx-enquiry-success__actions">
                  <a href={submitted.whatsappUrl} target="_blank" rel="noreferrer" className="srx-btn srx-btn--primary">
                    <MessageCircle size={16} /> Send on WhatsApp
                  </a>
                  <a href={submitted.mailUrl} className="srx-btn srx-btn--outline">
                    <Mail size={16} /> Send by email
                  </a>
                </div>
                <button type="button" className="srx-link" onClick={resetEnquiry}>
                  Send another enquiry <ArrowRight size={14} />
                </button>
              </div>
            ) : (
              <>
                <div className="srx-enquiry__head">
                  <span className="srx-eyebrow">Send an enquiry</span>
                  <h3>Tell us what you want to learn</h3>
                  <p>Share your details and we will help you choose the right track.</p>
                </div>
                {paramEvent ? (
                  <p className="srx-form__context">
                    <CalendarDays size={15} /> Registering for <strong>{paramEvent}</strong>
                  </p>
                ) : null}
                <form className="srx-form" onSubmit={handleEnquirySubmit} noValidate>
                  <div className="srx-form__row">
                    <label>
                      <span>Full name <i>*</i></span>
                      <input value={enquiry.name} onChange={handleEnquiryChange('name')} placeholder="e.g. Riya Deshpande" autoComplete="name" />
                    </label>
                    <label>
                      <span>Phone <i>*</i></span>
                      <input value={enquiry.phone} onChange={handleEnquiryChange('phone')} placeholder="+91 98xxx xxxxx" inputMode="tel" autoComplete="tel" />
                    </label>
                  </div>
                  <label>
                    <span>Email <i>*</i></span>
                    <input value={enquiry.email} onChange={handleEnquiryChange('email')} placeholder="you@example.com" type="email" autoComplete="email" />
                  </label>
                  <label>
                    <span>Programme of interest</span>
                    <select value={enquiry.course} onChange={handleEnquiryChange('course')}>
                      {courseOptions.map((option) => (
                        <option key={option} value={option}>{option}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    <span>Message</span>
                    <textarea value={enquiry.message} onChange={handleEnquiryChange('message')} rows={4} placeholder="Tell us about your background or ask about fees, batches and timings." />
                  </label>
                  {formError ? <p className="srx-form__error" role="alert">{formError}</p> : null}
                  <button type="submit" className="srx-btn srx-btn--primary srx-btn--lg srx-btn--block">
                    Send enquiry <ArrowRight size={16} />
                  </button>
                  <p className="srx-form__note"><ShieldCheck size={13} /> Your details are used only to respond to this enquiry.</p>
                </form>
              </>
            )}
          </div>
        </div>
      </section>
    </>
  )
}

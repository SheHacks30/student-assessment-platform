import { useEffect, useRef, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import {
  ArrowUpRight,
  LockKeyhole,
  Mail,
  Menu,
  MessageCircle,
  Phone,
  X,
} from 'lucide-react'
import { useWebsite } from '../../context/WebsiteContext'
import { navLinks, siteInfo } from '../../data/siteContent'
import { resolveSiteAsset } from '../../lib/siteAssets'
import { SmartLink, useReveal } from './SiteShared'

const BRAND_NAME = 'Sunrise Institute of Cyber Security'

function PortalBand({ hero }) {
  return (
    <section className="srx-portal" aria-labelledby="srx-portal-title">
      <div className="srx-wrap">
        <div className="srx-portal__inner" data-reveal>
          <div>
            <span className="srx-mono srx-portal__label"><LockKeyhole size={13} /> Sunrise Assessment Portal</span>
            <h2 id="srx-portal-title">{hero.portalTitle}</h2>
            <p>{hero.portalText}</p>
          </div>
          <div className="srx-portal__actions">
            <SmartLink href={hero.portalHref} className="srx-btn srx-btn--light">
              {hero.portalLabel} <ArrowUpRight size={15} />
            </SmartLink>
            <span className="srx-portal__meta"><i /> Students · Faculty · Administrators</span>
          </div>
        </div>
      </div>
    </section>
  )
}

export default function SiteLayout() {
  const { content } = useWebsite()
  const { hero } = content
  const location = useLocation()
  const [navOpen, setNavOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const menuRef = useRef(null)

  useReveal([location.pathname])

  useEffect(() => {
    setNavOpen(false)
  }, [location.pathname])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!navOpen) return undefined
    const onKey = (event) => event.key === 'Escape' && setNavOpen(false)
    const onClick = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) setNavOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('mousedown', onClick)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('mousedown', onClick)
    }
  }, [navOpen])

  const closeMenu = () => setNavOpen(false)

  return (
    <div className="srx-site">
      <header className={`srx-header ${scrolled ? 'is-scrolled' : ''}`} ref={menuRef}>
        <div className="srx-wrap srx-header__inner">
          <SmartLink href="/" className="srx-brand" onNavigate={closeMenu} aria-label={`${BRAND_NAME} home`}>
            <img src={resolveSiteAsset('brand/sunrise-logo.png')} alt="" className="srx-brand__img" />
            <span className="srx-brand__copy">
              <strong>{BRAND_NAME}</strong>
              <small>Cyber security training · Thane</small>
            </span>
          </SmartLink>

          <nav className={`srx-nav ${navOpen ? 'is-open' : ''}`} aria-label="Primary navigation">
            {navLinks.map((link) => (
              <NavLink
                key={link.href}
                to={link.href}
                className={({ isActive }) => (isActive ? 'is-active' : undefined)}
                onClick={closeMenu}
              >
                {link.label}
              </NavLink>
            ))}
            <a href={siteInfo.phoneHref} className="srx-nav__phone">
              <Phone size={15} /> {siteInfo.phone}
            </a>
            <NavLink to="/exams" className="srx-btn srx-btn--primary srx-nav__portal" onClick={closeMenu}>
              <LockKeyhole size={15} /> Student Portal <ArrowUpRight size={14} />
            </NavLink>
          </nav>

          <div className="srx-header__actions">
            <a href={siteInfo.phoneHref} className="srx-header__phone">
              <Phone size={15} /> {siteInfo.phone}
            </a>
            <NavLink to="/exams" className="srx-btn srx-btn--primary srx-btn--sm srx-header__portal">
              <LockKeyhole size={15} /> Student Portal <ArrowUpRight size={14} />
            </NavLink>
            <button
              type="button"
              className="srx-menu-btn"
              aria-label={navOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={navOpen}
              onClick={() => setNavOpen((open) => !open)}
            >
              {navOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </header>

      <main id="srx-main">
        <Outlet />
      </main>

      <PortalBand hero={hero} />

      <footer className="srx-footer">
        <div className="srx-wrap">
          <div className="srx-footer__top">
            <div className="srx-footer__brand">
              <SmartLink href="/" className="srx-brand" aria-label={`${BRAND_NAME} home`}>
                <img src={resolveSiteAsset('brand/sunrise-logo.png')} alt="" className="srx-brand__img" />
                <span className="srx-brand__copy">
                  <strong>{BRAND_NAME}</strong>
                  <small>Cyber security training · Thane</small>
                </span>
              </SmartLink>
              <p>EC-Council &amp; OffSec-aligned cyber security training in Thane, Mumbai. Secure today. Safe tomorrow.</p>
              <div className="srx-footer__tags">
                <span>ISO 9001</span>
                <span>Since 2016</span>
                <span>EC-Council partner</span>
              </div>
            </div>

            <div className="srx-footer__cols">
              <div>
                <h4>Explore</h4>
                <ul>
                  <li><SmartLink href="/programmes">Programmes</SmartLink></li>
                  <li><SmartLink href="/about">About</SmartLink></li>
                  <li><SmartLink href="/certifications">Certifications</SmartLink></li>
                  <li><SmartLink href="/placements">Placements</SmartLink></li>
                  <li><SmartLink href="/gallery">Gallery</SmartLink></li>
                  <li><SmartLink href="/contact">Contact</SmartLink></li>
                </ul>
              </div>
              <div>
                <h4>Institute</h4>
                <ul>
                  <li><SmartLink href="/about">Mentors</SmartLink></li>
                  <li><SmartLink href="/insights">Insights</SmartLink></li>
                  <li><SmartLink href="/events">Events</SmartLink></li>
                  <li><SmartLink href="/faq">FAQs</SmartLink></li>
                </ul>
              </div>
              <div>
                <h4>Portals</h4>
                <ul>
                  <li>
                    <SmartLink href="/exams" className="srx-footer__portal">
                      <LockKeyhole size={14} /> Student Assessment Portal <ArrowUpRight size={13} />
                    </SmartLink>
                  </li>
                </ul>
                <div className="srx-footer__contact">
                  <a href={siteInfo.phoneHref}><Phone size={14} /> {siteInfo.phone}</a>
                  <a href={siteInfo.emailHref}><Mail size={14} /> {siteInfo.email}</a>
                </div>
              </div>
            </div>
          </div>

          <div className="srx-footer__bottom">
            <span>© {new Date().getFullYear()} Sunrise Institute. All rights reserved.</span>
            <span>sunrisecybersec.in · Thane, Maharashtra</span>
          </div>
        </div>
      </footer>

      <a
        className="srx-wa-float"
        href={siteInfo.whatsappHref}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat with Sunrise Institute on WhatsApp"
      >
        <MessageCircle size={20} />
        <span>Chat with us</span>
      </a>
    </div>
  )
}

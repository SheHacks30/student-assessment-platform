import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowDown,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Camera,
  CheckCircle2,
  ChevronRight,
  Download,
  ExternalLink,
  FileJson,
  FileUp,
  ImagePlus,
  Images,
  Layers3,
  LayoutDashboard,
  LockKeyhole,
  Menu,
  PencilLine,
  Plus,
  RotateCcw,
  Save,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react'
import { useWebsite } from '../../context/WebsiteContext'
import { defaultSiteContent, normalizeSiteContent, serviceCategories } from '../../data/siteContent'
import { resolveSiteAsset } from '../../lib/siteAssets'

const tabs = [
  { id: 'overview', label: 'Overview', hint: 'Publishing summary', icon: LayoutDashboard },
  { id: 'hero', label: 'Hero page update', hint: 'Headline, CTA, stats & visual', icon: Sparkles },
  { id: 'services', label: 'Service change', hint: 'Programmes, fees & highlights', icon: Layers3 },
  { id: 'gallery', label: 'Gallery section update', hint: 'Photos, captions & order', icon: Images },
]

const statusSuggestions = ['Enrolling now', 'Few seats left', 'Upcoming batch', 'New launch', 'Applications open']

const clone = (value) => JSON.parse(JSON.stringify(value))

const splitList = (value) =>
  String(value || '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)

function toHeroDraft(hero) {
  return {
    ...clone(hero),
    trustText: (hero.trust || []).join(', '),
    visualChipsText: (hero.visualChips || []).join(', '),
  }
}

function cleanHeroDraft(draft) {
  const { trustText, visualChipsText, ...rest } = draft
  return {
    ...rest,
    stats: (draft.stats || [])
      .map((stat) => ({ value: String(stat.value || '').trim(), label: String(stat.label || '').trim() }))
      .filter((stat) => stat.value || stat.label),
    trust: splitList(trustText),
    visualChips: splitList(visualChipsText),
  }
}

function statusTone(status = '') {
  const value = status.toLowerCase()
  if (value.includes('new') || value.includes('launch')) return 'gold'
  if (value.includes('few') || value.includes('closing')) return 'orange'
  if (value.includes('upcoming') || value.includes('soon')) return 'blue'
  return 'green'
}

function optimizeImage(file, maxWidth = 1400) {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Please choose an image file.'))
      return
    }
    if (file.size > 8 * 1024 * 1024) {
      reject(new Error('That image is larger than 8 MB. Choose a smaller file.'))
      return
    }
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('The image could not be read.'))
    reader.onload = () => {
      const image = new Image()
      image.onerror = () => reject(new Error('The image could not be loaded.'))
      image.onload = () => {
        const scale = Math.min(1, maxWidth / image.width)
        const canvas = document.createElement('canvas')
        canvas.width = Math.max(1, Math.round(image.width * scale))
        canvas.height = Math.max(1, Math.round(image.height * scale))
        const context = canvas.getContext('2d')
        context.fillStyle = '#ffffff'
        context.fillRect(0, 0, canvas.width, canvas.height)
        context.drawImage(image, 0, 0, canvas.width, canvas.height)
        resolve(canvas.toDataURL('image/jpeg', 0.82))
      }
      image.src = String(reader.result)
    }
    reader.readAsDataURL(file)
  })
}

function ImageField({ label = 'Image', value, onChange, onNotice }) {
  const inputRef = useRef(null)
  const [busy, setBusy] = useState(false)
  const isUploaded = /^data:/i.test(value || '')

  const handleFile = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    setBusy(true)
    try {
      const optimized = await optimizeImage(file)
      onChange(optimized)
      onNotice?.('Image ready. Save this section to publish it.', 'info')
    } catch (error) {
      onNotice?.(error.message || 'Image upload failed.', 'error')
    } finally {
      setBusy(false)
      event.target.value = ''
    }
  }

  return (
    <div className="srx-admin-imagefield">
      <div className="srx-admin-imagefield__preview">
        {value ? (
          <img src={resolveSiteAsset(value)} alt="" />
        ) : (
          <span><ImagePlus size={22} /> No image selected</span>
        )}
      </div>
      <div className="srx-admin-imagefield__controls">
        <label className="srx-admin-field">
          <span>{label} URL or asset path</span>
          <input
            value={isUploaded ? 'Uploaded image (stored in this browser)' : value || ''}
            onChange={(event) => onChange(event.target.value)}
            disabled={isUploaded}
            placeholder="site/gallery/photo.jpg or https://…"
          />
        </label>
        <div className="srx-admin-imagefield__actions">
          <button
            type="button"
            className="srx-admin-btn srx-admin-btn--outline srx-admin-btn--sm"
            onClick={() => inputRef.current?.click()}
            disabled={busy}
          >
            <Upload size={14} /> {busy ? 'Optimising…' : 'Upload image'}
          </button>
          {value ? (
            <button type="button" className="srx-admin-btn srx-admin-btn--ghost srx-admin-btn--sm" onClick={() => onChange('')}>
              Clear
            </button>
          ) : null}
          <span>JPG, PNG or WebP · resized automatically</span>
        </div>
        <input ref={inputRef} type="file" accept="image/*" className="srx-admin-visually-hidden" onChange={handleFile} />
      </div>
    </div>
  )
}

function AdminPageHead({ kicker, title, copy, children }) {
  const words = String(title || '').trim().split(/\s+/)
  const last = words.pop() || ''
  const lead = words.join(' ')
  return (
    <div className="srx-admin-pagehead">
      <div>
        <span className="srx-admin-kicker">{kicker}</span>
        <h1>{lead ? `${lead} ` : ''}<em>{last}</em></h1>
        {copy ? <p>{copy}</p> : null}
      </div>
      {children ? <div className="srx-admin-pagehead__actions">{children}</div> : null}
    </div>
  )
}

function ConfirmDialog({ state, onClose }) {
  if (!state) return null
  return (
    <div className="srx-admin-modal" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <div className="srx-admin-modal__card" role="dialog" aria-modal="true" aria-labelledby="srx-admin-confirm-title">
        <span className={`srx-admin-modal__icon ${state.tone === 'danger' ? 'is-danger' : ''}`}>
          <AlertTriangle size={20} />
        </span>
        <h3 id="srx-admin-confirm-title">{state.title}</h3>
        <p>{state.text}</p>
        <div className="srx-admin-modal__actions">
          <button type="button" className="srx-admin-btn srx-admin-btn--outline" onClick={onClose}>Cancel</button>
          <button
            type="button"
            className={`srx-admin-btn ${state.tone === 'danger' ? 'srx-admin-btn--danger' : 'srx-admin-btn--primary'}`}
            onClick={() => {
              state.onConfirm?.()
              onClose()
            }}
          >
            {state.confirmLabel || 'Confirm'}
          </button>
        </div>
      </div>
    </div>
  )
}

function HeroPreview({ draft }) {
  return (
    <div className="srx-admin-preview">
      <div className="srx-admin-preview__bar">
        <span><span className="srx-status-dot"><i /></span> Live hero preview</span>
        <Link to="/" className="srx-admin-preview__link">Open website <ArrowUpRight size={13} /></Link>
      </div>
      <div className="srx-admin-preview__hero">
        <span className="srx-admin-preview__eyebrow">{draft.eyebrow || 'Accreditation line'}</span>
        <h2>{draft.title || 'Hero headline'} <em>{draft.accent}</em></h2>
        <p>{draft.description || 'Hero description appears here.'}</p>
        <div className="srx-admin-preview__actions">
          <span className="srx-admin-preview__btn srx-admin-preview__btn--primary">{draft.primaryLabel || 'Primary CTA'} <ArrowRight size={13} /></span>
          <span className="srx-admin-preview__btn srx-admin-preview__btn--outline"><LockKeyhole size={13} /> {draft.secondaryLabel || 'Secondary CTA'}</span>
        </div>
        <div className="srx-admin-preview__stats">
          {(draft.stats || []).slice(0, 4).map((stat, index) => (
            <div key={index}><strong>{stat.value || '—'}</strong><span>{stat.label || 'Label'}</span></div>
          ))}
        </div>
        <div className="srx-admin-preview__visual">
          {draft.visualImage ? <img src={resolveSiteAsset(draft.visualImage)} alt="" /> : null}
          <div>
            <span>{draft.visualStatus || 'Status'}</span>
            <strong>{draft.visualTitle || 'Hero visual title'}</strong>
            <small>{draft.visualBadge || 'Visual badge'}</small>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function SiteAdmin() {
  const { content, updateHero, updateServices, updateGallery, replaceContent, resetContent } = useWebsite()
  const [tab, setTab] = useState('overview')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [notice, setNotice] = useState(null)
  const [confirm, setConfirm] = useState(null)
  const noticeTimer = useRef(null)
  const importRef = useRef(null)

  const [heroDraft, setHeroDraft] = useState(() => toHeroDraft(content.hero))
  const [servicesDraft, setServicesDraft] = useState(() => clone(content.services))
  const [selectedServiceId, setSelectedServiceId] = useState(() => content.services[0]?.id || null)
  const [galleryDraft, setGalleryDraft] = useState(() => clone(content.gallery))
  const [selectedGalleryId, setSelectedGalleryId] = useState(() => content.gallery[0]?.id || null)

  const showNotice = (message, type = 'success') => {
    window.clearTimeout(noticeTimer.current)
    setNotice({ message, type })
    noticeTimer.current = window.setTimeout(() => setNotice(null), 3200)
  }

  useEffect(() => () => window.clearTimeout(noticeTimer.current), [])

  useEffect(() => {
    if (tab === 'hero') setHeroDraft(toHeroDraft(content.hero))
  }, [content.hero, tab])

  useEffect(() => {
    if (tab !== 'services') return
    setServicesDraft(clone(content.services))
    setSelectedServiceId((current) =>
      content.services.some((service) => service.id === current) ? current : content.services[0]?.id || null,
    )
  }, [content.services, tab])

  useEffect(() => {
    if (tab !== 'gallery') return
    setGalleryDraft(clone(content.gallery))
    setSelectedGalleryId((current) =>
      content.gallery.some((item) => item.id === current) ? current : content.gallery[0]?.id || null,
    )
  }, [content.gallery, tab])

  const goToTab = (nextTab) => {
    setTab(nextTab)
    setSidebarOpen(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const selectedService = useMemo(
    () => servicesDraft.find((service) => service.id === selectedServiceId) || servicesDraft[0] || null,
    [selectedServiceId, servicesDraft],
  )

  const selectedGallery = useMemo(
    () => galleryDraft.find((item) => item.id === selectedGalleryId) || galleryDraft[0] || null,
    [selectedGalleryId, galleryDraft],
  )

  const focusEditorOnCompact = (selector) => {
    if (window.innerWidth > 1024) return
    window.setTimeout(() => {
      document.querySelector(selector)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 90)
  }

  const editServiceItem = (id) => {
    setSelectedServiceId(id)
    focusEditorOnCompact('.srx-admin-service-editor')
  }

  const editGalleryItem = (id) => {
    setSelectedGalleryId(id)
    focusEditorOnCompact('.srx-admin-gallery-editor')
  }

  /* ---------------------------------------------------------------- Hero */

  const updateHeroDraft = (field, value) => {
    setHeroDraft((current) => ({ ...current, [field]: value }))
  }

  const updateHeroStat = (index, field, value) => {
    setHeroDraft((current) => ({
      ...current,
      stats: current.stats.map((stat, statIndex) => (statIndex === index ? { ...stat, [field]: value } : stat)),
    }))
  }

  const addHeroStat = () => {
    setHeroDraft((current) => ({
      ...current,
      stats: current.stats.length >= 4 ? current.stats : [...current.stats, { value: '', label: '' }],
    }))
  }

  const removeHeroStat = (index) => {
    setHeroDraft((current) => ({
      ...current,
      stats: current.stats.length <= 1 ? current.stats : current.stats.filter((_, statIndex) => statIndex !== index),
    }))
  }

  const saveHero = () => {
    const cleaned = cleanHeroDraft(heroDraft)
    if (!cleaned.title.trim() || !cleaned.accent.trim()) {
      showNotice('Add both parts of the hero headline before saving.', 'error')
      return
    }
    const ok = updateHero(cleaned)
    showNotice(ok ? 'Hero section updated — the home page now shows your changes.' : 'Could not save. Browser storage is full.', ok ? 'success' : 'error')
  }

  /* ------------------------------------------------------------ Services */

  const updateSelectedService = (field, value) => {
    setServicesDraft((current) =>
      current.map((service) => (service.id === selectedService?.id ? { ...service, [field]: value } : service)),
    )
  }

  const updateServiceHighlight = (index, value) => {
    if (!selectedService) return
    updateSelectedService(
      'highlights',
      selectedService.highlights.map((highlight, highlightIndex) => (highlightIndex === index ? value : highlight)),
    )
  }

  const addServiceHighlight = () => {
    if (!selectedService) return
    updateSelectedService('highlights', [...selectedService.highlights, ''])
  }

  const removeServiceHighlight = (index) => {
    if (!selectedService) return
    updateSelectedService('highlights', selectedService.highlights.filter((_, highlightIndex) => highlightIndex !== index))
  }

  const addService = () => {
    const id = `svc-${Date.now().toString(36)}`
    const newService = {
      id,
      title: 'New programme',
      category: 'Career programme',
      status: 'Enrolling now',
      duration: '6 weeks',
      level: 'Beginner friendly',
      mode: 'Online / Offline',
      description: 'Describe who this programme is for and what students will be able to do after completing it.',
      highlights: ['Hands-on labs with working professionals', 'Globally recognised certification path'],
      image: 'site/services/diploma.jpg',
      price: 'On request',
      priceNote: 'batch-wise fee',
    }
    setServicesDraft((current) => [...current, newService])
    setSelectedServiceId(id)
    focusEditorOnCompact('.srx-admin-service-editor')
    showNotice('New service added. Edit the details and press Save services.', 'info')
  }

  const moveService = (id, direction) => {
    setServicesDraft((current) => {
      const index = current.findIndex((service) => service.id === id)
      const target = index + direction
      if (index < 0 || target < 0 || target >= current.length) return current
      const next = [...current]
      ;[next[index], next[target]] = [next[target], next[index]]
      return next
    })
  }

  const removeService = (id) => {
    if (servicesDraft.length <= 1) {
      showNotice('Keep at least one programme on the website.', 'error')
      return
    }
    setConfirm({
      title: 'Remove this service?',
      text: 'The programme card will be removed from the public website when you press Save services.',
      confirmLabel: 'Remove service',
      tone: 'danger',
      onConfirm: () => {
        const next = servicesDraft.filter((service) => service.id !== id)
        setServicesDraft(next)
        if (selectedServiceId === id) setSelectedServiceId(next[0]?.id || null)
        showNotice('Service removed from the draft. Save services to publish.', 'info')
      },
    })
  }

  const saveServices = () => {
    const cleaned = servicesDraft.map((service) => ({
      ...service,
      title: service.title.trim(),
      category: service.category.trim(),
      status: service.status.trim(),
      highlights: service.highlights.map((item) => item.trim()).filter(Boolean),
    }))
    if (cleaned.some((service) => !service.title)) {
      showNotice('Every service needs a title before saving.', 'error')
      return
    }
    const ok = updateServices(cleaned)
    showNotice(ok ? 'Services updated — the website now shows your changes.' : 'Could not save. Browser storage is full.', ok ? 'success' : 'error')
  }

  /* ------------------------------------------------------------- Gallery */

  const updateSelectedGallery = (field, value) => {
    setGalleryDraft((current) =>
      current.map((item) => (item.id === selectedGallery?.id ? { ...item, [field]: value } : item)),
    )
  }

  const addGalleryImage = () => {
    const id = `gal-${Date.now().toString(36)}`
    const newItem = {
      id,
      image: 'site/gallery/classroom.jpg',
      title: 'New gallery moment',
      alt: 'Sunrise Institute gallery image',
    }
    setGalleryDraft((current) => [...current, newItem])
    setSelectedGalleryId(id)
    focusEditorOnCompact('.srx-admin-gallery-editor')
    showNotice('New gallery item added. Update its photo and caption, then save.', 'info')
  }

  const moveGallery = (id, direction) => {
    setGalleryDraft((current) => {
      const index = current.findIndex((item) => item.id === id)
      const target = index + direction
      if (index < 0 || target < 0 || target >= current.length) return current
      const next = [...current]
      ;[next[index], next[target]] = [next[target], next[index]]
      return next
    })
  }

  const removeGallery = (id) => {
    if (galleryDraft.length <= 1) {
      showNotice('Keep at least one image in the gallery.', 'error')
      return
    }
    setConfirm({
      title: 'Remove this gallery image?',
      text: 'The image will disappear from the public gallery after you press Save gallery.',
      confirmLabel: 'Remove image',
      tone: 'danger',
      onConfirm: () => {
        const next = galleryDraft.filter((item) => item.id !== id)
        setGalleryDraft(next)
        if (selectedGalleryId === id) setSelectedGalleryId(next[0]?.id || null)
        showNotice('Gallery item removed from the draft. Save gallery to publish.', 'info')
      },
    })
  }

  const saveGallery = () => {
    const cleaned = galleryDraft.map((item, index) => ({
      ...item,
      title: item.title.trim() || `Gallery image ${index + 1}`,
      alt: item.alt.trim() || item.title.trim() || 'Sunrise Institute gallery image',
    }))
    if (cleaned.some((item) => !item.image)) {
      showNotice('Every gallery item needs an image.', 'error')
      return
    }
    const ok = updateGallery(cleaned)
    showNotice(ok ? 'Gallery updated — the website now shows your changes.' : 'Could not save. Browser storage is full.', ok ? 'success' : 'error')
  }

  /* ------------------------------------------------- Backup and restore */

  const exportContent = () => {
    const blob = new Blob([JSON.stringify(content, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'sunrise-website-content.json'
    document.body.appendChild(anchor)
    anchor.click()
    anchor.remove()
    URL.revokeObjectURL(url)
    showNotice('Website content exported as JSON.', 'success')
  }

  const importContent = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    try {
      const text = await file.text()
      const parsed = JSON.parse(text)
      if (!parsed || !parsed.hero || !Array.isArray(parsed.services) || !Array.isArray(parsed.gallery)) {
        throw new Error('That file does not look like a Sunrise website backup.')
      }
      const ok = replaceContent(normalizeSiteContent(parsed))
      showNotice(ok ? 'Website content imported successfully.' : 'Import failed because browser storage is full.', ok ? 'success' : 'error')
    } catch (error) {
      showNotice(error.message || 'Could not import that file.', 'error')
    }
  }

  const requestReset = () => {
    setConfirm({
      title: 'Reset website content?',
      text: 'Hero, services and gallery will return to the original Sunrise content. This cannot be undone.',
      confirmLabel: 'Reset to defaults',
      tone: 'danger',
      onConfirm: () => {
        resetContent()
        setHeroDraft(toHeroDraft(defaultSiteContent.hero))
        setServicesDraft(clone(defaultSiteContent.services))
        setGalleryDraft(clone(defaultSiteContent.gallery))
        setSelectedServiceId(defaultSiteContent.services[0].id)
        setSelectedGalleryId(defaultSiteContent.gallery[0].id)
        showNotice('Website content reset to defaults.', 'success')
      },
    })
  }

  const navCount = {
    services: content.services.length,
    gallery: content.gallery.length,
  }

  return (
    <div className="srx-admin">
      <header className="srx-admin__topbar">
        <div className="srx-admin__topbar-left">
          <button
            type="button"
            className="srx-admin__menu-btn"
            onClick={() => setSidebarOpen((open) => !open)}
            aria-label={sidebarOpen ? 'Close admin menu' : 'Open admin menu'}
            aria-expanded={sidebarOpen}
          >
            {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
          <Link to="/" className="srx-admin__brand" aria-label="Sunrise Institute of Cyber Security website">
            <img src={resolveSiteAsset('brand/sunrise-logo.png')} alt="Sunrise Institute of Cyber Security" />
            <span>
              <small>Sunrise Institute of Cyber Security</small>
              <strong>Website admin</strong>
            </span>
          </Link>
        </div>
        <div className="srx-admin__topbar-actions">
          <Link to="/" className="srx-admin-btn srx-admin-btn--ghost srx-admin-top-link" aria-label="View website">
            <ExternalLink size={15} /> <span>View website</span>
          </Link>
          <Link to="/exams" className="srx-admin-btn srx-admin-btn--primary srx-admin-top-link" aria-label="Open assessment portal">
            <LockKeyhole size={15} /> <span>Assessment portal</span> <ArrowUpRight size={14} />
          </Link>
          <span className="srx-admin__user">
            <span className="srx-admin__avatar">SI</span>
            <span>
              <strong>Website manager</strong>
              <small>Demo workspace</small>
            </span>
          </span>
        </div>
      </header>

      <div className="srx-admin__shell">
        {sidebarOpen ? <button type="button" className="srx-admin__scrim" aria-label="Close menu" onClick={() => setSidebarOpen(false)} /> : null}

        <aside className={`srx-admin__sidebar ${sidebarOpen ? 'is-open' : ''}`}>
          <div className="srx-admin__side-head">
            <span className="srx-admin-kicker">Content manager</span>
            <strong>Edit your website</strong>
            <p>Changes go live across the website as soon as you save a section.</p>
          </div>

          <nav className="srx-admin__nav" aria-label="Website admin sections">
            <span className="srx-admin__nav-label">Website content</span>
            {tabs.map((item) => {
              const Icon = item.icon
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`srx-admin__nav-item ${tab === item.id ? 'is-active' : ''}`}
                  onClick={() => goToTab(item.id)}
                >
                  <span className="srx-admin__nav-icon"><Icon size={17} /></span>
                  <span>
                    <strong>{item.label}</strong>
                    <small>{item.hint}</small>
                  </span>
                  {navCount[item.id] ? <span className="srx-admin__nav-count">{navCount[item.id]}</span> : null}
                  <ChevronRight size={14} className="srx-admin__nav-arrow" />
                </button>
              )
            })}
          </nav>

          <div className="srx-admin__side-foot">
            <Link to="/exams" className="srx-admin__side-portal">
              <span><LockKeyhole size={15} /></span>
              <div>
                <strong>Student Assessment Portal</strong>
                <small>Open the assessment login page <ArrowUpRight size={12} /></small>
              </div>
            </Link>
            <div className="srx-admin__storage-note">
              <ShieldCheck size={15} />
              <p>This demo CMS saves to this browser. Use <strong>Backup &amp; restore</strong> to move content between devices.</p>
            </div>
          </div>
        </aside>

        <main className="srx-admin__main">
          {/* ---------------------------------------------------------- */}
          {/* Overview                                                   */}
          {/* ---------------------------------------------------------- */}
          {tab === 'overview' ? (
            <>
              <AdminPageHead
                kicker="Website CMS"
                title="Website overview"
                copy="Update the hero, programmes and gallery without touching code. Every saved change appears across the public website."
              >
                <button type="button" className="srx-admin-btn srx-admin-btn--outline" onClick={exportContent}>
                  <Download size={15} /> Export content
                </button>
                <Link to="/" className="srx-admin-btn srx-admin-btn--primary">
                  <ExternalLink size={15} /> View live website
                </Link>
              </AdminPageHead>

              <div className="srx-admin-metrics">
                <article className="srx-admin-metric">
                  <span className="srx-admin-metric__icon"><Sparkles size={17} /></span>
                  <div>
                    <small>Hero headline</small>
                    <strong>{content.hero.accent}</strong>
                    <span>{content.hero.title}</span>
                  </div>
                  <button type="button" className="srx-admin-metric__edit" onClick={() => goToTab('hero')}><PencilLine size={13} /> Edit</button>
                </article>
                <article className="srx-admin-metric">
                  <span className="srx-admin-metric__icon srx-admin-metric__icon--gold"><Layers3 size={17} /></span>
                  <div>
                    <small>Live services</small>
                    <strong>{content.services.length} programmes</strong>
                    <span>Across {new Set(content.services.map((service) => service.category)).size} categories</span>
                  </div>
                  <button type="button" className="srx-admin-metric__edit" onClick={() => goToTab('services')}><PencilLine size={13} /> Edit</button>
                </article>
                <article className="srx-admin-metric">
                  <span className="srx-admin-metric__icon srx-admin-metric__icon--blue"><Images size={17} /></span>
                  <div>
                    <small>Gallery section</small>
                    <strong>{content.gallery.length} images</strong>
                    <span>Shown on the Gallery page &amp; home preview</span>
                  </div>
                  <button type="button" className="srx-admin-metric__edit" onClick={() => goToTab('gallery')}><PencilLine size={13} /> Edit</button>
                </article>
              </div>

              <div className="srx-admin-section-title">
                <div>
                  <span className="srx-admin-kicker">Quick actions</span>
                  <h2>What would you like to update?</h2>
                </div>
                <span className="srx-admin-live-pill"><span className="srx-status-dot"><i /></span> Live on the website</span>
              </div>

              <div className="srx-admin-quick-grid">
                <button type="button" className="srx-admin-quick" onClick={() => goToTab('hero')}>
                  <span className="srx-admin-quick__num">01</span>
                  <span className="srx-admin-quick__icon"><Sparkles size={19} /></span>
                  <span className="srx-admin-kicker">Hero page update</span>
                  <strong>Change the first impression</strong>
                  <p>Edit the headline, description, call-to-action buttons, student stats and hero visual.</p>
                  <span className="srx-admin-quick__preview">
                    <em>{content.hero.title}</em> <b>{content.hero.accent}</b>
                  </span>
                  <span className="srx-admin-quick__action">Update hero page <ArrowRight size={15} /></span>
                </button>

                <button type="button" className="srx-admin-quick" onClick={() => goToTab('services')}>
                  <span className="srx-admin-quick__num">02</span>
                  <span className="srx-admin-quick__icon srx-admin-quick__icon--gold"><Layers3 size={19} /></span>
                  <span className="srx-admin-kicker">Service change</span>
                  <strong>Add, edit or reorder programmes</strong>
                  <p>Update course names, badges, fees, duration, highlights, images and visibility order.</p>
                  <span className="srx-admin-quick__thumbs">
                    {content.services.slice(0, 4).map((service) => (
                      <img key={service.id} src={resolveSiteAsset(service.image)} alt="" />
                    ))}
                    {content.services.length > 4 ? <i>+{content.services.length - 4}</i> : null}
                  </span>
                  <span className="srx-admin-quick__action">Manage services <ArrowRight size={15} /></span>
                </button>

                <button type="button" className="srx-admin-quick" onClick={() => goToTab('gallery')}>
                  <span className="srx-admin-quick__num">03</span>
                  <span className="srx-admin-quick__icon srx-admin-quick__icon--blue"><Images size={19} /></span>
                  <span className="srx-admin-kicker">Gallery section update</span>
                  <strong>Refresh the Life at Sunrise photos</strong>
                  <p>Upload new classroom, lab or event photos, change captions and control the display order.</p>
                  <span className="srx-admin-quick__thumbs">
                    {content.gallery.slice(0, 4).map((item) => (
                      <img key={item.id} src={resolveSiteAsset(item.image)} alt="" />
                    ))}
                    {content.gallery.length > 4 ? <i>+{content.gallery.length - 4}</i> : null}
                  </span>
                  <span className="srx-admin-quick__action">Update gallery <ArrowRight size={15} /></span>
                </button>
              </div>

              <div className="srx-admin-overview-grid">
                <section className="srx-admin-card">
                  <div className="srx-admin-card__head">
                    <span className="srx-admin-card__icon"><ShieldCheck size={17} /></span>
                    <div>
                      <h3>How publishing works</h3>
                      <p>Simple, immediate and reversible.</p>
                    </div>
                  </div>
                  <ol className="srx-admin-steps">
                    <li>
                      <span>1</span>
                      <div><strong>Pick a section</strong><p>Choose Hero page, Service change or Gallery section update from the sidebar.</p></div>
                    </li>
                    <li>
                      <span>2</span>
                      <div><strong>Edit and press Save</strong><p>The website reads the latest content instantly — open the live site to check it.</p></div>
                    </li>
                    <li>
                      <span>3</span>
                      <div><strong>Back up when ready</strong><p>Export the content JSON before switching devices, or import it on another browser.</p></div>
                    </li>
                  </ol>
                </section>

                <section className="srx-admin-card">
                  <div className="srx-admin-card__head">
                    <span className="srx-admin-card__icon srx-admin-card__icon--gold"><FileJson size={17} /></span>
                    <div>
                      <h3>Backup &amp; restore</h3>
                      <p>Move website content between browsers.</p>
                    </div>
                  </div>
                  <div className="srx-admin-backup-actions">
                    <button type="button" className="srx-admin-btn srx-admin-btn--outline" onClick={exportContent}>
                      <Download size={15} /> Export content JSON
                    </button>
                    <button type="button" className="srx-admin-btn srx-admin-btn--outline" onClick={() => importRef.current?.click()}>
                      <FileUp size={15} /> Import content JSON
                    </button>
                    <button type="button" className="srx-admin-btn srx-admin-btn--ghost srx-admin-btn--danger-text" onClick={requestReset}>
                      <RotateCcw size={15} /> Reset to default content
                    </button>
                    <input ref={importRef} type="file" accept="application/json" className="srx-admin-visually-hidden" onChange={importContent} />
                  </div>
                  <div className="srx-admin-portal-callout">
                    <span className="srx-admin-portal-callout__icon"><LockKeyhole size={18} /></span>
                    <div>
                      <strong>Student Assessment Portal is linked</strong>
                      <p>The public website’s Student Portal buttons open the assessment login at <code>#/exams</code>.</p>
                    </div>
                    <Link to="/exams" className="srx-admin-btn srx-admin-btn--teal srx-admin-btn--sm">Open portal <ArrowUpRight size={14} /></Link>
                  </div>
                </section>
              </div>
            </>
          ) : null}

          {/* ---------------------------------------------------------- */}
          {/* Hero page update                                           */}
          {/* ---------------------------------------------------------- */}
          {tab === 'hero' ? (
            <>
              <AdminPageHead
                kicker="Hero page update"
                title="Shape the first impression"
                copy="Edit the headline, supporting copy, buttons, proof points and visual card shown at the top of the home page."
              >
                <Link to="/" className="srx-admin-btn srx-admin-btn--ghost"><ExternalLink size={15} /> Preview website</Link>
                <button type="button" className="srx-admin-btn srx-admin-btn--primary" onClick={saveHero}>
                  <Save size={15} /> Save hero
                </button>
              </AdminPageHead>

              <div className="srx-admin-editor-layout">
                <div className="srx-admin-editor">
                  <section className="srx-admin-card">
                    <div className="srx-admin-card__head">
                      <span className="srx-admin-card__icon"><Sparkles size={17} /></span>
                      <div><h3>Headline &amp; copy</h3><p>The main message students read first.</p></div>
                    </div>
                    <div className="srx-admin-form-grid">
                      <label className="srx-admin-field srx-admin-field--span">
                        <span>Accreditation line <small>Shown in the pill above the headline</small></span>
                        <input value={heroDraft.eyebrow} onChange={(event) => updateHeroDraft('eyebrow', event.target.value)} />
                      </label>
                      <label className="srx-admin-field">
                        <span>Headline — first part</span>
                        <input value={heroDraft.title} onChange={(event) => updateHeroDraft('title', event.target.value)} placeholder="Secure today. Build a career in" />
                      </label>
                      <label className="srx-admin-field">
                        <span>Headline — highlighted words <small>Italic serif accent</small></span>
                        <input value={heroDraft.accent} onChange={(event) => updateHeroDraft('accent', event.target.value)} placeholder="cyber security." />
                      </label>
                      <label className="srx-admin-field srx-admin-field--span">
                        <span>Supporting description</span>
                        <textarea rows={4} value={heroDraft.description} onChange={(event) => updateHeroDraft('description', event.target.value)} />
                        <small className="srx-admin-counter">{heroDraft.description.length} characters · 130–260 reads best</small>
                      </label>
                      <label className="srx-admin-field srx-admin-field--span">
                        <span>Trust badges <small>Comma separated · shown under the hero description</small></span>
                        <input value={heroDraft.trustText} onChange={(event) => updateHeroDraft('trustText', event.target.value)} placeholder="EC-Council partner, OffSec-aligned labs, Placement support" />
                      </label>
                    </div>
                  </section>

                  <section className="srx-admin-card">
                    <div className="srx-admin-card__head">
                      <span className="srx-admin-card__icon srx-admin-card__icon--gold"><ArrowUpRight size={17} /></span>
                      <div><h3>Call-to-action buttons</h3><p>Use page routes such as <code>/programmes</code>, <code>/certifications</code> or <code>/contact</code>, or <code>/exams</code> for the assessment portal. Old links like <code>#services</code> still redirect.</p></div>
                    </div>
                    <div className="srx-admin-form-grid">
                      <label className="srx-admin-field">
                        <span>Primary button label</span>
                        <input value={heroDraft.primaryLabel} onChange={(event) => updateHeroDraft('primaryLabel', event.target.value)} />
                      </label>
                      <label className="srx-admin-field">
                        <span>Primary button link</span>
                        <input value={heroDraft.primaryHref} onChange={(event) => updateHeroDraft('primaryHref', event.target.value)} placeholder="/programmes" />
                      </label>
                      <label className="srx-admin-field">
                        <span>Secondary button label</span>
                        <input value={heroDraft.secondaryLabel} onChange={(event) => updateHeroDraft('secondaryLabel', event.target.value)} />
                      </label>
                      <label className="srx-admin-field">
                        <span>Secondary button link</span>
                        <input value={heroDraft.secondaryHref} onChange={(event) => updateHeroDraft('secondaryHref', event.target.value)} placeholder="/exams" />
                      </label>
                    </div>
                  </section>

                  <section className="srx-admin-card">
                    <div className="srx-admin-card__head">
                      <span className="srx-admin-card__icon"><LayoutDashboard size={17} /></span>
                      <div><h3>Proof-point stats</h3><p>Up to four short numbers shown below the hero copy.</p></div>
                      <button
                        type="button"
                        className="srx-admin-btn srx-admin-btn--outline srx-admin-btn--sm srx-admin-card__head-action"
                        onClick={addHeroStat}
                        disabled={heroDraft.stats.length >= 4}
                      >
                        <Plus size={14} /> Add stat
                      </button>
                    </div>
                    <div className="srx-admin-stat-list">
                      {heroDraft.stats.map((stat, index) => (
                        <div key={index} className="srx-admin-stat-row">
                          <span className="srx-admin-stat-row__num">{index + 1}</span>
                          <label className="srx-admin-field">
                            <span>Value</span>
                            <input value={stat.value} onChange={(event) => updateHeroStat(index, 'value', event.target.value)} placeholder="500+" />
                          </label>
                          <label className="srx-admin-field">
                            <span>Label</span>
                            <input value={stat.label} onChange={(event) => updateHeroStat(index, 'label', event.target.value)} placeholder="Students trained" />
                          </label>
                          <button
                            type="button"
                            className="srx-admin-icon-btn srx-admin-icon-btn--danger"
                            onClick={() => removeHeroStat(index)}
                            disabled={heroDraft.stats.length <= 1}
                            aria-label={`Remove stat ${index + 1}`}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </section>

                  <section className="srx-admin-card">
                    <div className="srx-admin-card__head">
                      <span className="srx-admin-card__icon srx-admin-card__icon--blue"><Camera size={17} /></span>
                      <div><h3>Hero visual card</h3><p>Caption, status chips and photo shown beside the headline.</p></div>
                    </div>
                    <div className="srx-admin-form-grid">
                      <label className="srx-admin-field">
                        <span>Status pill</span>
                        <input value={heroDraft.visualStatus} onChange={(event) => updateHeroDraft('visualStatus', event.target.value)} list="srx-status-options" />
                      </label>
                      <label className="srx-admin-field">
                        <span>Accreditation badge</span>
                        <input value={heroDraft.visualBadge} onChange={(event) => updateHeroDraft('visualBadge', event.target.value)} />
                      </label>
                      <label className="srx-admin-field">
                        <span>Visual title</span>
                        <input value={heroDraft.visualTitle} onChange={(event) => updateHeroDraft('visualTitle', event.target.value)} />
                      </label>
                      <label className="srx-admin-field">
                        <span>Visual subtitle</span>
                        <input value={heroDraft.visualSubtitle} onChange={(event) => updateHeroDraft('visualSubtitle', event.target.value)} />
                      </label>
                      <label className="srx-admin-field srx-admin-field--span">
                        <span>Learning chips <small>Comma separated</small></span>
                        <input value={heroDraft.visualChipsText} onChange={(event) => updateHeroDraft('visualChipsText', event.target.value)} />
                      </label>
                      <label className="srx-admin-field srx-admin-field--span">
                        <span>Photo caption</span>
                        <input value={heroDraft.visualCaption} onChange={(event) => updateHeroDraft('visualCaption', event.target.value)} />
                      </label>
                      <div className="srx-admin-field srx-admin-field--span">
                        <span>Hero photo</span>
                        <ImageField label="Photo" value={heroDraft.visualImage} onChange={(value) => updateHeroDraft('visualImage', value)} onNotice={showNotice} />
                      </div>
                    </div>
                  </section>

                  <section className="srx-admin-card">
                    <div className="srx-admin-card__head">
                      <span className="srx-admin-card__icon"><ShieldCheck size={17} /></span>
                      <div><h3>Assessment portal band</h3><p>The strip above the footer that redirects visitors to the Student Assessment Portal.</p></div>
                    </div>
                    <div className="srx-admin-form-grid">
                      <label className="srx-admin-field srx-admin-field--span">
                        <span>Portal band title</span>
                        <input value={heroDraft.portalTitle} onChange={(event) => updateHeroDraft('portalTitle', event.target.value)} />
                      </label>
                      <label className="srx-admin-field srx-admin-field--span">
                        <span>Portal band description</span>
                        <textarea rows={2} value={heroDraft.portalText} onChange={(event) => updateHeroDraft('portalText', event.target.value)} />
                      </label>
                      <label className="srx-admin-field">
                        <span>Portal button label</span>
                        <input value={heroDraft.portalLabel} onChange={(event) => updateHeroDraft('portalLabel', event.target.value)} />
                      </label>
                      <label className="srx-admin-field">
                        <span>Portal button link <small>Use <code>/exams</code> (or <code>#/exams</code>) for the assessment page</small></span>
                        <input value={heroDraft.portalHref} onChange={(event) => updateHeroDraft('portalHref', event.target.value)} />
                      </label>
                    </div>
                  </section>

                  <div className="srx-admin-savebar">
                    <span><CheckCircle2 size={15} /> Changes appear on the home page after saving.</span>
                    <button type="button" className="srx-admin-btn srx-admin-btn--primary" onClick={saveHero}>
                      <Save size={15} /> Save hero page
                    </button>
                  </div>
                </div>

                <aside className="srx-admin-editor__aside">
                  <HeroPreview draft={heroDraft} />
                </aside>
              </div>
            </>
          ) : null}

          {/* ---------------------------------------------------------- */}
          {/* Service change                                             */}
          {/* ---------------------------------------------------------- */}
          {tab === 'services' ? (
            <>
              <AdminPageHead
                kicker="Service change"
                title="Manage programmes & services"
                copy="Update titles, badges, fees, duration and highlights. Reorder cards or remove a programme from the public website."
              >
                <Link to="/" className="srx-admin-btn srx-admin-btn--ghost"><ExternalLink size={15} /> Preview website</Link>
                <button type="button" className="srx-admin-btn srx-admin-btn--primary" onClick={saveServices}>
                  <Save size={15} /> Save services
                </button>
              </AdminPageHead>

              <div className="srx-admin-split">
                <section className="srx-admin-card srx-admin-list-panel">
                  <div className="srx-admin-card__head">
                    <span className="srx-admin-card__icon srx-admin-card__icon--gold"><Layers3 size={17} /></span>
                    <div><h3>Programmes</h3><p>{servicesDraft.length} cards on the website</p></div>
                    <button type="button" className="srx-admin-btn srx-admin-btn--outline srx-admin-btn--sm srx-admin-card__head-action" onClick={addService}>
                      <Plus size={14} /> Add service
                    </button>
                  </div>
                  <div className="srx-admin-service-list">
                    {servicesDraft.map((service, index) => (
                      <article
                        key={service.id}
                        className={`srx-admin-service-item ${selectedService?.id === service.id ? 'is-active' : ''}`}
                        onClick={() => setSelectedServiceId(service.id)}
                      >
                        <button type="button" className="srx-admin-service-item__main" onClick={() => editServiceItem(service.id)}>
                          <span className="srx-admin-service-item__thumb">
                            <img src={resolveSiteAsset(service.image)} alt="" />
                            <i>{String(index + 1).padStart(2, '0')}</i>
                          </span>
                          <span className="srx-admin-service-item__copy">
                            <strong>{service.title || 'Untitled programme'}</strong>
                            <small>{service.category || 'Uncategorised'} · {service.duration || 'Flexible'}</small>
                            <em className={`srx-pill srx-pill--${statusTone(service.status)}`}>{service.status || 'Enrolling now'}</em>
                          </span>
                        </button>
                        <div className="srx-admin-service-item__actions">
                          <button type="button" className="srx-admin-icon-btn" onClick={() => moveService(service.id, -1)} disabled={index === 0} aria-label="Move service up"><ArrowUp size={14} /></button>
                          <button type="button" className="srx-admin-icon-btn" onClick={() => moveService(service.id, 1)} disabled={index === servicesDraft.length - 1} aria-label="Move service down"><ArrowDown size={14} /></button>
                          <button type="button" className="srx-admin-icon-btn" onClick={() => editServiceItem(service.id)} aria-label="Edit service"><PencilLine size={14} /></button>
                          <button type="button" className="srx-admin-icon-btn srx-admin-icon-btn--danger" onClick={() => removeService(service.id)} aria-label="Remove service"><Trash2 size={14} /></button>
                        </div>
                      </article>
                    ))}
                  </div>
                  <p className="srx-admin-list-hint"><ArrowUp size={13} /> Use the arrows to change the order cards appear on the website.</p>
                </section>

                {selectedService ? (
                  <section className="srx-admin-card srx-admin-service-editor">
                    <div className="srx-admin-card__head">
                      <span className="srx-admin-card__icon"><PencilLine size={17} /></span>
                      <div><h3>Edit programme</h3><p>{selectedService.title || 'New programme'}</p></div>
                      <button
                        type="button"
                        className="srx-admin-btn srx-admin-btn--ghost srx-admin-btn--sm srx-admin-btn--danger-text srx-admin-card__head-action"
                        onClick={() => removeService(selectedService.id)}
                      >
                        <Trash2 size={14} /> Remove
                      </button>
                    </div>

                    <div className="srx-admin-service-preview">
                      <img src={resolveSiteAsset(selectedService.image)} alt="" />
                      <div>
                        <span className={`srx-pill srx-pill--${statusTone(selectedService.status)}`}>{selectedService.status || 'Enrolling now'}</span>
                        <strong>{selectedService.title || 'Untitled programme'}</strong>
                        <small>{selectedService.duration} · {selectedService.level} · {selectedService.mode}</small>
                      </div>
                      <div className="srx-admin-service-preview__price">
                        <strong>{selectedService.price || 'On request'}</strong>
                        <span>{selectedService.priceNote}</span>
                      </div>
                    </div>

                    <div className="srx-admin-form-grid">
                      <label className="srx-admin-field srx-admin-field--span">
                        <span>Programme title</span>
                        <input value={selectedService.title} onChange={(event) => updateSelectedService('title', event.target.value)} placeholder="e.g. CEH v13 — EC-Council" />
                      </label>
                      <label className="srx-admin-field">
                        <span>Category <small>Used by the filter chips</small></span>
                        <input value={selectedService.category} onChange={(event) => updateSelectedService('category', event.target.value)} list="srx-category-options" />
                      </label>
                      <label className="srx-admin-field">
                        <span>Status badge</span>
                        <input value={selectedService.status} onChange={(event) => updateSelectedService('status', event.target.value)} list="srx-status-options" />
                      </label>
                      <label className="srx-admin-field">
                        <span>Duration</span>
                        <input value={selectedService.duration} onChange={(event) => updateSelectedService('duration', event.target.value)} placeholder="6 months" />
                      </label>
                      <label className="srx-admin-field">
                        <span>Level / eligibility</span>
                        <input value={selectedService.level} onChange={(event) => updateSelectedService('level', event.target.value)} placeholder="Any graduate" />
                      </label>
                      <label className="srx-admin-field">
                        <span>Learning mode</span>
                        <input value={selectedService.mode} onChange={(event) => updateSelectedService('mode', event.target.value)} placeholder="Blended" />
                      </label>
                      <label className="srx-admin-field">
                        <span>Fee label</span>
                        <input value={selectedService.price} onChange={(event) => updateSelectedService('price', event.target.value)} placeholder="On request" />
                      </label>
                      <label className="srx-admin-field">
                        <span>Fee note</span>
                        <input value={selectedService.priceNote} onChange={(event) => updateSelectedService('priceNote', event.target.value)} placeholder="batch-wise fee" />
                      </label>
                      <label className="srx-admin-field srx-admin-field--span">
                        <span>Short description</span>
                        <textarea rows={3} value={selectedService.description} onChange={(event) => updateSelectedService('description', event.target.value)} />
                        <small className="srx-admin-counter">{selectedService.description.length} characters · aim for 120–220</small>
                      </label>
                      <div className="srx-admin-field srx-admin-field--span">
                        <span>Cover image</span>
                        <ImageField value={selectedService.image} onChange={(value) => updateSelectedService('image', value)} onNotice={showNotice} />
                      </div>
                    </div>

                    <div className="srx-admin-subhead">
                      <div><strong>Key highlights</strong><small>Short bullet points shown on the programme card.</small></div>
                      <button type="button" className="srx-admin-btn srx-admin-btn--outline srx-admin-btn--sm" onClick={addServiceHighlight}>
                        <Plus size={14} /> Add highlight
                      </button>
                    </div>
                    <div className="srx-admin-highlight-list">
                      {selectedService.highlights.map((highlight, index) => (
                        <div key={index} className="srx-admin-highlight-row">
                          <span>{index + 1}</span>
                          <input value={highlight} onChange={(event) => updateServiceHighlight(index, event.target.value)} placeholder="e.g. Hands-on labs for every attack vector" />
                          <button
                            type="button"
                            className="srx-admin-icon-btn srx-admin-icon-btn--danger"
                            onClick={() => removeServiceHighlight(index)}
                            disabled={selectedService.highlights.length <= 1}
                            aria-label={`Remove highlight ${index + 1}`}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      ))}
                    </div>

                    <div className="srx-admin-savebar">
                      <span><CheckCircle2 size={15} /> Save to publish these service changes.</span>
                      <button type="button" className="srx-admin-btn srx-admin-btn--primary" onClick={saveServices}>
                        <Save size={15} /> Save services
                      </button>
                    </div>
                  </section>
                ) : null}
              </div>

              <datalist id="srx-category-options">
                {serviceCategories.filter((category) => category !== 'All').map((category) => <option key={category} value={category} />)}
              </datalist>
              <datalist id="srx-status-options">
                {statusSuggestions.map((status) => <option key={status} value={status} />)}
              </datalist>
            </>
          ) : null}

          {/* ---------------------------------------------------------- */}
          {/* Gallery section update                                     */}
          {/* ---------------------------------------------------------- */}
          {tab === 'gallery' ? (
            <>
              <AdminPageHead
                kicker="Gallery section update"
                title="Curate the Life at Sunrise gallery"
                copy="Add new classroom, lab or event photos, replace images, write captions and reorder the grid on the Gallery page and home preview."
              >
                <Link to="/" className="srx-admin-btn srx-admin-btn--ghost"><ExternalLink size={15} /> Preview website</Link>
                <button type="button" className="srx-admin-btn srx-admin-btn--primary" onClick={saveGallery}>
                  <Save size={15} /> Save gallery
                </button>
              </AdminPageHead>

              <div className="srx-admin-gallery-layout">
                <section className="srx-admin-card">
                  <div className="srx-admin-card__head">
                    <span className="srx-admin-card__icon srx-admin-card__icon--blue"><Images size={17} /></span>
                    <div><h3>Gallery images</h3><p>{galleryDraft.length} images · first image becomes the large feature tile</p></div>
                    <button type="button" className="srx-admin-btn srx-admin-btn--outline srx-admin-btn--sm srx-admin-card__head-action" onClick={addGalleryImage}>
                      <ImagePlus size={14} /> Add image
                    </button>
                  </div>

                  <div className="srx-admin-gallery-grid">
                    {galleryDraft.map((item, index) => (
                      <article
                        key={item.id}
                        className={`srx-admin-gallery-card ${selectedGallery?.id === item.id ? 'is-active' : ''}`}
                      >
                        <button type="button" className="srx-admin-gallery-card__preview" onClick={() => editGalleryItem(item.id)}>
                          <img src={resolveSiteAsset(item.image)} alt="" />
                          <span className="srx-admin-gallery-card__order">{String(index + 1).padStart(2, '0')}</span>
                          <span className="srx-admin-gallery-card__caption">{item.title || 'Untitled image'}</span>
                        </button>
                        <div className="srx-admin-gallery-card__actions">
                          <button type="button" className="srx-admin-icon-btn" onClick={() => moveGallery(item.id, -1)} disabled={index === 0} aria-label="Move image earlier"><ArrowUp size={14} /></button>
                          <button type="button" className="srx-admin-icon-btn" onClick={() => moveGallery(item.id, 1)} disabled={index === galleryDraft.length - 1} aria-label="Move image later"><ArrowDown size={14} /></button>
                          <button type="button" className="srx-admin-icon-btn" onClick={() => editGalleryItem(item.id)} aria-label="Edit gallery image"><PencilLine size={14} /></button>
                          <button type="button" className="srx-admin-icon-btn srx-admin-icon-btn--danger" onClick={() => removeGallery(item.id)} aria-label="Remove gallery image"><Trash2 size={14} /></button>
                        </div>
                      </article>
                    ))}
                  </div>
                  <p className="srx-admin-list-hint"><ArrowUp size={13} /> Move images with the arrows. The first image spans two columns on the website.</p>
                </section>

                {selectedGallery ? (
                  <aside className="srx-admin-card srx-admin-gallery-editor">
                    <div className="srx-admin-card__head">
                      <span className="srx-admin-card__icon"><PencilLine size={17} /></span>
                      <div><h3>Edit gallery item</h3><p>Image {galleryDraft.findIndex((item) => item.id === selectedGallery.id) + 1} of {galleryDraft.length}</p></div>
                    </div>

                    <div className="srx-admin-gallery-editor__preview">
                      <img src={resolveSiteAsset(selectedGallery.image)} alt="" />
                    </div>

                    <div className="srx-admin-form-grid">
                      <label className="srx-admin-field srx-admin-field--span">
                        <span>Caption / title</span>
                        <input value={selectedGallery.title} onChange={(event) => updateSelectedGallery('title', event.target.value)} placeholder="e.g. Classroom session" />
                      </label>
                      <label className="srx-admin-field srx-admin-field--span">
                        <span>Alt text <small>Describes the photo for accessibility</small></span>
                        <textarea rows={2} value={selectedGallery.alt} onChange={(event) => updateSelectedGallery('alt', event.target.value)} placeholder="Students learning in a Sunrise classroom" />
                      </label>
                      <div className="srx-admin-field srx-admin-field--span">
                        <span>Photo</span>
                        <ImageField value={selectedGallery.image} onChange={(value) => updateSelectedGallery('image', value)} onNotice={showNotice} />
                      </div>
                    </div>

                    <div className="srx-admin-gallery-editor__foot">
                      <div>
                        <button
                          type="button"
                          className="srx-admin-btn srx-admin-btn--outline srx-admin-btn--sm"
                          onClick={() => moveGallery(selectedGallery.id, -1)}
                          disabled={galleryDraft.findIndex((item) => item.id === selectedGallery.id) === 0}
                        >
                          <ArrowUp size={14} /> Move earlier
                        </button>
                        <button
                          type="button"
                          className="srx-admin-btn srx-admin-btn--outline srx-admin-btn--sm"
                          onClick={() => moveGallery(selectedGallery.id, 1)}
                          disabled={galleryDraft.findIndex((item) => item.id === selectedGallery.id) === galleryDraft.length - 1}
                        >
                          <ArrowDown size={14} /> Move later
                        </button>
                      </div>
                      <button type="button" className="srx-admin-btn srx-admin-btn--ghost srx-admin-btn--sm srx-admin-btn--danger-text" onClick={() => removeGallery(selectedGallery.id)}>
                        <Trash2 size={14} /> Remove image
                      </button>
                    </div>

                    <div className="srx-admin-savebar">
                      <span><CheckCircle2 size={15} /> Save to publish the gallery.</span>
                      <button type="button" className="srx-admin-btn srx-admin-btn--primary" onClick={saveGallery}>
                        <Save size={15} /> Save gallery
                      </button>
                    </div>
                  </aside>
                ) : null}
              </div>
            </>
          ) : null}
        </main>
      </div>

      {notice ? (
        <div className={`srx-admin-toast is-${notice.type}`} role="status">
          {notice.type === 'error' ? <AlertTriangle size={17} /> : <CheckCircle2 size={17} />}
          <span>{notice.message}</span>
        </div>
      ) : null}

      <ConfirmDialog state={confirm} onClose={() => setConfirm(null)} />
    </div>
  )
}

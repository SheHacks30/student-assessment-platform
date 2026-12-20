export function resolveSiteAsset(source) {
  if (!source) return ''
  if (/^(https?:|data:|blob:)/i.test(source)) return source
  const base = import.meta.env.BASE_URL || '/'
  return `${base.replace(/\/?$/, '/')}${String(source).replace(/^\.?\//, '')}`
}

export function scrollToSiteSection(href) {
  if (!href) return
  const id = String(href).replace(/^#/, '').replace(/^\//, '')
  const target = document.getElementById(id)
  if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

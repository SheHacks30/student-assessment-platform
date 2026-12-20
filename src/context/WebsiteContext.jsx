import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import {
  SITE_STORAGE_KEY,
  cloneSiteContent,
  defaultSiteContent,
  normalizeSiteContent,
} from '../data/siteContent'

const WebsiteContext = createContext(null)

function readStoredContent() {
  try {
    const raw = window.localStorage.getItem(SITE_STORAGE_KEY)
    if (!raw) return cloneSiteContent(defaultSiteContent)
    return normalizeSiteContent(JSON.parse(raw))
  } catch {
    return cloneSiteContent(defaultSiteContent)
  }
}

export function WebsiteProvider({ children }) {
  const [content, setContent] = useState(readStoredContent)

  useEffect(() => {
    const onStorage = (event) => {
      if (event.key !== SITE_STORAGE_KEY) return
      try {
        setContent(event.newValue ? normalizeSiteContent(JSON.parse(event.newValue)) : cloneSiteContent(defaultSiteContent))
      } catch {
        /* Ignore malformed values written by another tab. */
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const commit = useCallback(
    (next) => {
      const normalized = normalizeSiteContent(next)
      try {
        window.localStorage.setItem(SITE_STORAGE_KEY, JSON.stringify(normalized))
        setContent(normalized)
        return true
      } catch {
        return false
      }
    },
    [],
  )

  const updateHero = useCallback(
    (patch) => commit({ ...content, hero: { ...content.hero, ...patch } }),
    [commit, content],
  )

  const updateServices = useCallback(
    (services) => commit({ ...content, services }),
    [commit, content],
  )

  const updateGallery = useCallback(
    (gallery) => commit({ ...content, gallery }),
    [commit, content],
  )

  const replaceContent = useCallback((next) => commit(next), [commit])

  const resetContent = useCallback(() => {
    try {
      window.localStorage.removeItem(SITE_STORAGE_KEY)
    } catch {
      /* Ignore storage errors and reset in memory. */
    }
    setContent(cloneSiteContent(defaultSiteContent))
    return true
  }, [])

  const value = useMemo(
    () => ({
      content,
      updateHero,
      updateServices,
      updateGallery,
      replaceContent,
      resetContent,
    }),
    [content, updateHero, updateServices, updateGallery, replaceContent, resetContent],
  )

  return <WebsiteContext.Provider value={value}>{children}</WebsiteContext.Provider>
}

export function useWebsite() {
  const context = useContext(WebsiteContext)
  if (!context) throw new Error('useWebsite must be used inside WebsiteProvider')
  return context
}

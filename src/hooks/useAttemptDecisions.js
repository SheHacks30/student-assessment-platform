import { useEffect, useState } from 'react'
import {
  ATTEMPT_DECISIONS_EVENT,
  ATTEMPT_DECISIONS_STORAGE_KEY,
  readAttemptDecisions,
} from '../lib/attemptDecisions'

/**
 * Subscribes to the shared attempt decision store. Same-tab updates arrive
 * through a custom event; other tabs arrive through the storage event.
 */
export function useAttemptDecisions() {
  const [store, setStore] = useState(() => readAttemptDecisions())

  useEffect(() => {
    const refresh = () => setStore(readAttemptDecisions())
    const onStorage = (event) => {
      if (!event.key || event.key === ATTEMPT_DECISIONS_STORAGE_KEY) refresh()
    }
    window.addEventListener(ATTEMPT_DECISIONS_EVENT, refresh)
    window.addEventListener('storage', onStorage)
    refresh()
    return () => {
      window.removeEventListener(ATTEMPT_DECISIONS_EVENT, refresh)
      window.removeEventListener('storage', onStorage)
    }
  }, [])

  return store
}

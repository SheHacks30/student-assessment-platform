import { useEffect, useState } from 'react'

/**
 * Returns the current timestamp in milliseconds and re-renders on an interval
 * so live countdowns tick in real time.
 */
export function useLiveClock(intervalMs = 1000) {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const tick = () => setNow(Date.now())
    tick()
    const timer = window.setInterval(tick, intervalMs)
    return () => window.clearInterval(timer)
  }, [intervalMs])

  return now
}

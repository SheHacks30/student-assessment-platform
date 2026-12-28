import { testWindow } from './testSchedule'

const toMs = (value) => {
  if (value === null || value === undefined || value === '') return null
  if (typeof value === 'number' && Number.isFinite(value)) return value
  const text = String(value).trim()
  if (/^\d+$/.test(text)) {
    const numeric = Number(text)
    return Number.isFinite(numeric) ? numeric : null
  }
  const parsed = new Date(value).getTime()
  return Number.isNaN(parsed) ? null : parsed
}

/** Formats a second count as MM:SS, adding hours only when needed. */
export function formatLiveCountdown(totalSeconds) {
  const safe = Math.max(0, Math.floor(Number(totalSeconds) || 0))
  const hours = Math.floor(safe / 3600)
  const minutes = Math.floor((safe % 3600) / 60)
  const seconds = safe % 60
  if (hours > 0) {
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
  }
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

/**
 * Live countdown for the scheduled test window. Uses the same schedule parser
 * as the admin dashboard so the timer stays aligned with the displayed window.
 */
export function liveWindowClock(test, nowMs = Date.now()) {
  const { start, end } = testWindow(test)
  if (start && nowMs < start.getTime()) {
    const seconds = Math.max(0, Math.ceil((start.getTime() - nowMs) / 1000))
    return { state: 'upcoming', seconds, label: `Opens in ${formatLiveCountdown(seconds)}` }
  }
  if (end && nowMs > end.getTime()) {
    return { state: 'ended', seconds: 0, label: 'Window ended' }
  }
  if (end) {
    const seconds = Math.max(0, Math.ceil((end.getTime() - nowMs) / 1000))
    return { state: 'live', seconds, label: `Closes in ${formatLiveCountdown(seconds)}` }
  }
  return { state: 'open', seconds: null, label: '' }
}

/**
 * Calculates the live timer for an individual in-progress attempt from its
 * stored start timestamp and the paper duration. Because the remaining time is
 * derived from timestamps, it stays accurate across admin refreshes and does
 * not depend on the student's browser sending frequent updates.
 */
export function liveAttemptTiming(attempt, test = null, nowMs = Date.now()) {
  const startedAt =
    toMs(attempt?.startedAt) ??
    toMs(attempt?.lastActive) ??
    null
  const configuredMinutes = Number(attempt?.durationMinutes ?? test?.duration ?? 0)
  const configuredSeconds = Math.max(0, Math.round(configuredMinutes * 60))
  const durationSeconds = Math.max(0, Number(attempt?.durationSeconds) || configuredSeconds)

  if (!startedAt || !durationSeconds) {
    return {
      ready: false,
      startedAt,
      durationSeconds,
      remainingSeconds: null,
      elapsedSeconds: null,
      label: '—',
      elapsedLabel: '—',
      tone: 'muted',
      urgent: false,
      expired: false,
    }
  }

  const endsAt = startedAt + durationSeconds * 1000
  const remainingSeconds = Math.max(0, Math.ceil((endsAt - nowMs) / 1000))
  const elapsedSeconds = Math.max(0, Math.min(durationSeconds, Math.floor((nowMs - startedAt) / 1000)))
  const expired = remainingSeconds <= 0
  const urgent = !expired && remainingSeconds <= 300

  return {
    ready: true,
    startedAt,
    durationSeconds,
    endsAt,
    remainingSeconds,
    elapsedSeconds,
    label: expired ? 'Time up' : formatLiveCountdown(remainingSeconds),
    elapsedLabel: formatLiveCountdown(elapsedSeconds),
    tone: expired ? 'expired' : urgent ? 'urgent' : 'live',
    urgent,
    expired,
  }
}

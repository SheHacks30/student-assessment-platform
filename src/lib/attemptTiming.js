const pad2 = (value) => String(value).padStart(2, '0')

const toFiniteNumber = (value) => {
  if (value === null || value === undefined || value === '') return null
  const numeric = Number(value)
  return Number.isFinite(numeric) ? numeric : null
}

const toTimestamp = (value) => {
  if (value === null || value === undefined || value === '') return null
  if (value instanceof Date) {
    const time = value.getTime()
    return Number.isNaN(time) ? null : time
  }
  if (typeof value === 'number') return Number.isFinite(value) ? value : null
  const text = String(value).trim()
  if (!text) return null
  if (/^\d+$/.test(text)) {
    const numeric = Number(text)
    return Number.isFinite(numeric) ? numeric : null
  }
  const parsed = new Date(text)
  return Number.isNaN(parsed.getTime()) ? null : parsed.getTime()
}

const nestedResultOf = (attempt) =>
  attempt && typeof attempt.result === 'object' && attempt.result ? attempt.result : null

/**
 * Parses stored duration labels such as "18m 42s", "1h 04m 20s", "45 min"
 * or "MM:SS" into a second count. Returns null for empty/placeholder values.
 */
export function parseDurationLabel(value) {
  if (value === null || value === undefined) return null
  if (typeof value === 'number') return Number.isFinite(value) ? Math.max(0, Math.round(value)) : null
  const text = String(value).trim()
  if (!text || /^[—–-]+$/.test(text)) return null
  if (/^\d+$/.test(text)) {
    const numeric = Number(text)
    return Number.isFinite(numeric) ? numeric : null
  }
  const clockMatch = /^(\d+):([0-5]\d)(?::([0-5]\d))?$/.exec(text)
  if (clockMatch) {
    const first = Number(clockMatch[1])
    const second = Number(clockMatch[2])
    if (clockMatch[3] !== undefined) {
      return first * 3600 + second * 60 + Number(clockMatch[3])
    }
    return first * 60 + second
  }
  let total = 0
  let matched = false
  const hoursMatch = /(\d+)\s*h\b/i.exec(text)
  const minutesMatch = /(\d+)\s*m(?:in(?:ute)?s?)?\b/i.exec(text)
  const secondsMatch = /(\d+)\s*s(?:ec(?:ond)?s?)?\b/i.exec(text)
  if (hoursMatch) {
    total += Number(hoursMatch[1]) * 3600
    matched = true
  }
  if (minutesMatch) {
    total += Number(minutesMatch[1]) * 60
    matched = true
  }
  if (secondsMatch) {
    total += Number(secondsMatch[1])
    matched = true
  }
  return matched ? total : null
}

/** Formats a second count in the app's "Xm YYs" style (e.g. "0m 08s"). */
export function formatTimeTaken(seconds, fallback = '—') {
  const numeric = toFiniteNumber(seconds)
  if (numeric === null) return fallback
  const safe = Math.max(0, Math.round(numeric))
  const minutes = Math.floor(safe / 60)
  const rest = safe % 60
  return `${minutes}m ${pad2(rest)}s`
}

/**
 * Resolves the actual time a student took for an attempt in seconds.
 * Prefers explicit recorded seconds (live/server submissions), then the
 * start-to-submit timestamp delta, then stored duration labels and finally
 * legacy minute estimates and per-question totals.
 */
export function attemptTimeTakenSeconds(attempt) {
  if (!attempt || typeof attempt !== 'object') return null
  const nested = nestedResultOf(attempt)
  const sources = [attempt, nested].filter(Boolean)

  for (const source of sources) {
    for (const key of ['timeTakenSeconds', 'durationUsed']) {
      const value = toFiniteNumber(source[key])
      if (value !== null) return Math.max(0, Math.round(value))
    }
  }

  const startedAt = toTimestamp(
    attempt.startedAt || attempt.startedAtIso || nested?.startedAt || nested?.startedAtIso,
  )
  const submittedAt = toTimestamp(
    attempt.submittedAtIso || attempt.submittedAt || nested?.submittedAtIso || nested?.submittedAt,
  )
  if (startedAt !== null && submittedAt !== null && submittedAt >= startedAt) {
    return Math.max(0, Math.round((submittedAt - startedAt) / 1000))
  }

  const labelSeconds = parseDurationLabel(attempt.duration ?? nested?.duration)
  if (labelSeconds !== null) return labelSeconds

  const breakdown = Array.isArray(attempt.breakdown)
    ? attempt.breakdown
    : Array.isArray(nested?.breakdown)
      ? nested.breakdown
      : []
  const spentSeconds = breakdown.reduce(
    (sum, item) => sum + (Number(item?.timeSpentSeconds ?? item?.timeSpent ?? 0) || 0),
    0,
  )
  if (spentSeconds > 0) return Math.round(spentSeconds)

  const legacyMinutes = toFiniteNumber(attempt.timeTaken ?? nested?.timeTaken)
  if (legacyMinutes !== null && legacyMinutes > 0) return Math.max(0, Math.round(legacyMinutes * 60))
  return null
}

/** Returns "Xm YYs" for the attempt's actual time taken, with legacy fallback. */
export function attemptDurationLabel(attempt, fallback = '—') {
  if (!attempt) return fallback
  const seconds = attemptTimeTakenSeconds(attempt)
  if (seconds !== null) return formatTimeTaken(seconds, fallback)
  const label = attempt.duration ?? nestedResultOf(attempt)?.duration
  if (typeof label === 'string' && label.trim()) return label.trim()
  return fallback
}

/** Derives the start time of an attempt where the record supports it. */
export function attemptStartedAtDate(attempt) {
  if (!attempt || typeof attempt !== 'object') return null
  const nested = nestedResultOf(attempt)
  const explicit = toTimestamp(
    attempt.startedAt || attempt.startedAtIso || nested?.startedAt || nested?.startedAtIso,
  )
  if (explicit !== null) return new Date(explicit)
  const submittedAt = toTimestamp(
    attempt.submittedAtIso || attempt.submittedAt || nested?.submittedAtIso || nested?.submittedAt,
  )
  const seconds = attemptTimeTakenSeconds(attempt)
  if (submittedAt !== null && seconds !== null) return new Date(submittedAt - seconds * 1000)
  return null
}

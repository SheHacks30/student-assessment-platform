const toDate = (value) => {
  if (value === null || value === undefined || value === '') return null
  const date = value instanceof Date ? value : new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}

const toFiniteNumber = (value) => {
  if (value === null || value === undefined || value === '') return null
  const numeric = Number(value)
  return Number.isFinite(numeric) ? numeric : null
}

/**
 * Computes how long a student actually spent on an attempt in whole seconds,
 * from the server-recorded start/submit timestamps and capped by the allowed
 * duration so clock drift or late sweeps cannot inflate the recorded time.
 */
export function computeTimeTakenSeconds(startedAt, submittedAt, durationSeconds = null) {
  const start = toDate(startedAt)
  const end = toDate(submittedAt)
  if (!start || !end) return null
  let seconds = Math.max(0, Math.round((end.getTime() - start.getTime()) / 1000))
  const allowed = toFiniteNumber(durationSeconds)
  if (allowed !== null && allowed > 0) seconds = Math.min(seconds, Math.round(allowed))
  return seconds
}

/**
 * Resolves the recorded time taken for an attempt or result record, preferring
 * the explicit stored second count and falling back to timestamp analysis.
 */
export function resolveTimeTakenSeconds(record = {}) {
  if (!record || typeof record !== 'object') return null
  const explicit = toFiniteNumber(record.timeTakenSeconds)
  if (explicit !== null) return Math.max(0, Math.round(explicit))
  return computeTimeTakenSeconds(record.startedAt, record.submittedAt, record.durationSeconds)
}

/** Formats a second count in the app's "Xm YYs" convention (e.g. "0m 09s"). */
export function formatTimeTaken(seconds, fallback = '—') {
  const numeric = toFiniteNumber(seconds)
  if (numeric === null) return fallback
  const safe = Math.max(0, Math.round(numeric))
  return `${Math.floor(safe / 60)}m ${String(safe % 60).padStart(2, '0')}s`
}

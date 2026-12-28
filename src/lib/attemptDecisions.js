import { getResultRelease } from './resultRelease'

export const ATTEMPT_DECISIONS_STORAGE_KEY = 'sunrise-shared-attempt-decisions'
export const ATTEMPT_DECISIONS_EVENT = 'sunrise-attempt-decisions-updated'

const emptyStore = () => ({ attempts: {}, reattempts: {} })

const normalizeAttemptEntry = (entry) => {
  if (!entry || typeof entry !== 'object') return { release: null, comments: [] }
  const release =
    entry.release && typeof entry.release === 'object' && entry.release.status
      ? { ...entry.release }
      : null
  const comments = Array.isArray(entry.comments)
    ? entry.comments.filter((comment) => comment && typeof comment === 'object')
    : []
  return { release, comments }
}

const normalizeStore = (raw) => {
  const base = emptyStore()
  if (!raw || typeof raw !== 'object') return base
  if (raw.attempts && typeof raw.attempts === 'object') {
    Object.entries(raw.attempts).forEach(([attemptId, entry]) => {
      if (!attemptId) return
      base.attempts[attemptId] = normalizeAttemptEntry(entry)
    })
  }
  if (raw.reattempts && typeof raw.reattempts === 'object') {
    Object.entries(raw.reattempts).forEach(([key, grants]) => {
      if (!key) return
      base.reattempts[key] = Array.isArray(grants)
        ? grants.filter((grant) => grant && typeof grant === 'object')
        : []
    })
  }
  return base
}

export function readAttemptDecisions() {
  if (typeof window === 'undefined') return emptyStore()
  try {
    const raw = window.localStorage.getItem(ATTEMPT_DECISIONS_STORAGE_KEY)
    return normalizeStore(raw ? JSON.parse(raw) : null)
  } catch {
    return emptyStore()
  }
}

function writeAttemptDecisions(store) {
  if (typeof window === 'undefined') return store
  try {
    window.localStorage.setItem(ATTEMPT_DECISIONS_STORAGE_KEY, JSON.stringify(store))
  } catch {
    /* storage can be unavailable in private browsing */
  }
  try {
    window.dispatchEvent(new window.CustomEvent(ATTEMPT_DECISIONS_EVENT, { detail: store }))
  } catch {
    /* custom events can be unavailable in very old browsers */
  }
  return store
}

const makeId = (prefix) => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`

const cleanText = (value) => String(value || '').trim()

const attemptIdOf = (attemptOrId) =>
  typeof attemptOrId === 'string' ? attemptOrId : attemptOrId?.id || ''

const attemptContext = (attemptOrId, extra = {}) => {
  const source = typeof attemptOrId === 'object' && attemptOrId ? attemptOrId : {}
  return {
    attemptId: source.id || extra.attemptId || '',
    studentId: source.studentId || extra.studentId || '',
    testId: source.testId || extra.testId || '',
  }
}

const ensureEntry = (store, attemptId) => {
  if (!store.attempts[attemptId]) {
    store.attempts[attemptId] = { release: null, comments: [] }
  }
  const entry = store.attempts[attemptId]
  if (!Array.isArray(entry.comments)) entry.comments = []
  return entry
}

/* --------------------------------------------------------------------------
   Attempt release decisions
   -------------------------------------------------------------------------- */

export function getAttemptRecord(attemptId, store = readAttemptDecisions()) {
  if (!attemptId) return null
  const entry = store.attempts?.[attemptId]
  if (!entry) return null
  return normalizeAttemptEntry(entry)
}

export function setAttemptReleaseDecision(attemptOrId, options = {}) {
  const { status, note = '', actor = 'Administrator', role = 'admin' } = options
  if (!['released', 'withheld'].includes(status)) return null
  const { attemptId, studentId, testId } = attemptContext(attemptOrId, options)
  if (!attemptId) return null
  const store = readAttemptDecisions()
  const entry = ensureEntry(store, attemptId)
  const release = {
    status,
    at: new Date().toISOString(),
    actor,
    role,
    note: cleanText(note),
    studentId,
    testId,
  }
  entry.release = release
  writeAttemptDecisions(store)
  return release
}

export function clearAttemptReleaseDecision(attemptId) {
  if (!attemptId) return false
  const store = readAttemptDecisions()
  const entry = store.attempts?.[attemptId]
  if (!entry) return false
  entry.release = null
  if (!Array.isArray(entry.comments) || !entry.comments.length) {
    delete store.attempts[attemptId]
  }
  writeAttemptDecisions(store)
  return true
}

const PENDING_ATTEMPT_STATUSES = new Set(['Flagged', 'Expired', 'Awaiting evaluation'])

const isPendingAttemptStatus = (status = '') => {
  const value = String(status || '').trim()
  if (PENDING_ATTEMPT_STATUSES.has(value)) return true
  return /awaiting|flag|expired/i.test(value)
}

export function resolveAttemptRelease(attempt, test = null, store = readAttemptDecisions()) {
  if (!attempt) {
    return {
      status: 'pending',
      source: 'missing',
      policy: '',
      label: 'Marks awaiting release',
      record: null,
      at: '',
      actor: '',
      note: '',
      reason: 'No attempt record is available.',
    }
  }

  const policy =
    test?.releaseResults || attempt.releaseResults || 'Immediately after submission'
  const stage = String(attempt.status || '')
  const reviewPending = isPendingAttemptStatus(stage)

  const manual = store.attempts?.[attempt.id]?.release || null
  if (manual && ['released', 'withheld'].includes(manual.status)) {
    return {
      status: manual.status,
      source: 'manual',
      policy,
      label: manual.status === 'released' ? 'Marks released' : 'Marks withheld',
      record: manual,
      at: manual.at || '',
      actor: manual.actor || '',
      note: manual.note || '',
      reason: '',
    }
  }

  if (reviewPending) {
    return {
      status: 'pending',
      source: 'pending',
      policy,
      label: 'Marks awaiting release',
      record: null,
      at: '',
      actor: '',
      note: '',
      reason:
        stage === 'Flagged'
          ? 'This attempt was flagged and needs an individual release decision.'
          : stage === 'Expired'
            ? 'This attempt expired and has no evaluated marks to release yet.'
            : 'Practical submissions must be evaluated before marks can be released.',
    }
  }

  const testRelease = getResultRelease(test?.id || attempt.testId)
  if (testRelease?.released) {
    const record = {
      status: 'released',
      at: testRelease.at || '',
      actor: testRelease.actor || 'Administrator',
      note: testRelease.reason || '',
      studentId: attempt.studentId || '',
      testId: attempt.testId || '',
    }
    return {
      status: 'released',
      source: 'test',
      policy,
      label: 'Marks released for this test',
      record,
      at: record.at,
      actor: record.actor,
      note: record.note,
      reason: '',
    }
  }

  if (policy === 'Immediately after submission') {
    return {
      status: 'released',
      source: 'policy',
      policy,
      label: 'Marks released automatically',
      record: null,
      at: attempt.submittedAtIso || '',
      actor: 'Result release policy',
      note: '',
      reason: '',
    }
  }

  if (
    policy === 'After test window closes' &&
    ['Completed', 'Archived'].includes(test?.status)
  ) {
    return {
      status: 'released',
      source: 'policy',
      policy,
      label: 'Marks released after window close',
      record: null,
      at: '',
      actor: 'Result release policy',
      note: '',
      reason: '',
    }
  }

  return {
    status: 'pending',
    source: 'policy',
    policy,
    label: 'Marks awaiting release',
    record: null,
    at: '',
    actor: '',
    note: '',
    reason:
      policy === 'When admin releases'
        ? 'The test policy keeps marks hidden until an administrator releases them.'
        : 'This result has not been released to the student yet.',
  }
}

/* --------------------------------------------------------------------------
   Reattempt grants
   -------------------------------------------------------------------------- */

export const reattemptKey = (studentId = '', testId = '') => `${studentId}::${testId}`

const grantTime = (grant) => {
  const stamp = new Date(grant?.grantedAt || 0).getTime()
  return Number.isNaN(stamp) ? 0 : stamp
}

export function getReattemptGrants(studentId, testId, store = readAttemptDecisions()) {
  if (!studentId || !testId) return []
  const grants = store.reattempts?.[reattemptKey(studentId, testId)]
  return Array.isArray(grants) ? grants.map((grant) => ({ ...grant })) : []
}

export function getPendingReattempt(studentId, testId, store = readAttemptDecisions()) {
  const pending = getReattemptGrants(studentId, testId, store)
    .filter((grant) => !grant.consumedAt && !grant.revokedAt)
    .sort((left, right) => grantTime(left) - grantTime(right))
  return pending[0] || null
}

export function getReattemptSummary(studentId, testId, store = readAttemptDecisions()) {
  const grants = getReattemptGrants(studentId, testId, store)
  const newestFirst = [...grants].sort((left, right) => grantTime(right) - grantTime(left))
  const pendingGrants = grants
    .filter((grant) => !grant.consumedAt && !grant.revokedAt)
    .sort((left, right) => grantTime(left) - grantTime(right))
  return {
    grants: newestFirst,
    pending: pendingGrants[0] || null,
    pendingCount: pendingGrants.length,
    consumedCount: grants.filter((grant) => Boolean(grant.consumedAt)).length,
    revokedCount: grants.filter((grant) => Boolean(grant.revokedAt) && !grant.consumedAt).length,
    total: grants.length,
    latestGrant: newestFirst[0] || null,
  }
}

export function grantAttemptReattempt(attemptOrId, options = {}) {
  const { note = '', actor = 'Administrator', role = 'admin' } = options
  const { studentId, testId } = attemptContext(attemptOrId, options)
  if (!studentId || !testId) return { grant: null, created: false }
  const store = readAttemptDecisions()
  const key = reattemptKey(studentId, testId)
  const grants = Array.isArray(store.reattempts[key]) ? store.reattempts[key] : []
  const existing = grants
    .filter((grant) => !grant.consumedAt && !grant.revokedAt)
    .sort((left, right) => grantTime(left) - grantTime(right))[0]
  if (existing) {
    return { grant: { ...existing }, created: false }
  }
  const grant = {
    id: makeId('RAG'),
    studentId,
    testId,
    sourceAttemptId: attemptOrId?.id || options.attemptId || '',
    grantedAt: new Date().toISOString(),
    grantedBy: actor,
    grantedByRole: role,
    note: cleanText(note),
    consumedAt: null,
    consumedByAttemptId: null,
    consumedBy: null,
    revokedAt: null,
    revokedBy: null,
    revokedByRole: null,
  }
  store.reattempts[key] = [...grants, grant]
  writeAttemptDecisions(store)
  return { grant: { ...grant }, created: true }
}

export function revokeAttemptReattempt(studentId, testId, grantId, options = {}) {
  const { actor = 'Administrator', role = 'admin' } = options
  if (!studentId || !testId || !grantId) return null
  const store = readAttemptDecisions()
  const key = reattemptKey(studentId, testId)
  const grants = Array.isArray(store.reattempts[key]) ? store.reattempts[key] : []
  let updated = null
  store.reattempts[key] = grants.map((grant) => {
    if (grant.id !== grantId) return grant
    if (grant.consumedAt || grant.revokedAt) {
      updated = { ...grant }
      return grant
    }
    updated = {
      ...grant,
      revokedAt: new Date().toISOString(),
      revokedBy: actor,
      revokedByRole: role,
    }
    return updated
  })
  if (!updated) return null
  writeAttemptDecisions(store)
  return { ...updated }
}

export function consumeAttemptReattempt(studentId, testId, options = {}) {
  if (!studentId || !testId) return null
  const store = readAttemptDecisions()
  const key = reattemptKey(studentId, testId)
  const grants = Array.isArray(store.reattempts[key]) ? store.reattempts[key] : []
  const pending = grants
    .filter((grant) => !grant.consumedAt && !grant.revokedAt)
    .sort((left, right) => grantTime(left) - grantTime(right))[0]
  if (!pending) return null
  const consumed = {
    ...pending,
    consumedAt: new Date().toISOString(),
    consumedByAttemptId: options.attemptId || null,
    consumedBy: options.consumedBy || null,
  }
  store.reattempts[key] = grants.map((grant) => (grant.id === pending.id ? consumed : grant))
  writeAttemptDecisions(store)
  return { ...consumed }
}

/* --------------------------------------------------------------------------
   Admin comments
   -------------------------------------------------------------------------- */

export function addAttemptComment(attemptOrId, options = {}) {
  const {
    text,
    visibility = 'internal',
    author = 'Administrator',
    authorRole = 'admin',
  } = options
  const body = cleanText(text)
  const { attemptId, studentId, testId } = attemptContext(attemptOrId, options)
  if (!attemptId || !body) return null
  const store = readAttemptDecisions()
  const entry = ensureEntry(store, attemptId)
  const comment = {
    id: makeId('CMT'),
    attemptId,
    text: body,
    author,
    authorRole,
    createdAt: new Date().toISOString(),
    visibility: visibility === 'student' ? 'student' : 'internal',
    studentId,
    testId,
  }
  entry.comments = [...entry.comments, comment]
  writeAttemptDecisions(store)
  return { ...comment }
}

export function deleteAttemptComment(attemptId, commentId) {
  if (!attemptId || !commentId) return false
  const store = readAttemptDecisions()
  const entry = store.attempts?.[attemptId]
  if (!entry) return false
  const before = Array.isArray(entry.comments) ? entry.comments.length : 0
  entry.comments = (entry.comments || []).filter((comment) => comment.id !== commentId)
  if (entry.comments.length === before) return false
  if (!entry.release && !entry.comments.length) delete store.attempts[attemptId]
  writeAttemptDecisions(store)
  return true
}

export function getAttemptComments(attemptId, store = readAttemptDecisions()) {
  if (!attemptId) return []
  const comments = store.attempts?.[attemptId]?.comments
  return Array.isArray(comments) ? comments.map((comment) => ({ ...comment })) : []
}

/* --------------------------------------------------------------------------
   Shared attempt helpers (used by admin list and student portal)
   -------------------------------------------------------------------------- */

export function attemptTimestamp(attempt) {
  if (!attempt) return 0
  if (attempt.submittedAtIso) {
    const iso = new Date(attempt.submittedAtIso).getTime()
    if (!Number.isNaN(iso)) return iso
  }
  const raw = attempt.submittedAt
  if (!raw) return 0
  const parsed = new Date(raw).getTime()
  if (!Number.isNaN(parsed)) return parsed
  const match = String(raw).match(
    /(\d{1,2})\s+([A-Za-z]{3,})\s+(\d{4})(?:,\s*(\d{1,2}):(\d{2})\s*(AM|PM))?/i,
  )
  if (!match) return 0
  const months = {
    jan: 0,
    feb: 1,
    mar: 2,
    apr: 3,
    may: 4,
    jun: 5,
    jul: 6,
    aug: 7,
    sep: 8,
    oct: 9,
    nov: 10,
    dec: 11,
  }
  const month = months[match[2].slice(0, 3).toLowerCase()]
  if (month === undefined) return 0
  let hours = Number(match[4] || 0) % 12
  if (String(match[6] || '').toUpperCase() === 'PM') hours += 12
  const date = new Date(
    Number(match[3]),
    month,
    Number(match[1]),
    hours,
    Number(match[5] || 0),
  )
  return Number.isNaN(date.getTime()) ? 0 : date.getTime()
}

export function collectStudentAttempts({ studentId, submissions = [], results = [] } = {}) {
  if (!studentId) return []
  const seen = new Set()
  const combined = []
  ;[...(submissions || []), ...(results || [])].forEach((attempt) => {
    if (!attempt || attempt.studentId !== studentId) return
    const key =
      attempt.id ||
      `${attempt.testId || 'test'}-${attempt.submittedAtIso || attempt.submittedAt || combined.length}`
    if (seen.has(key)) return
    seen.add(key)
    combined.push(attempt)
  })
  return combined.sort(
    (left, right) =>
      attemptTimestamp(right) - attemptTimestamp(left) ||
      Number(right.attempt || 0) - Number(left.attempt || 0),
  )
}

export function nextAttemptNumberFor(
  studentId,
  testId,
  { submissions = [], results = [], excludeAttemptId = '' } = {},
) {
  if (!studentId || !testId) return 1
  const seen = new Set()
  ;[...(submissions || []), ...(results || [])].forEach((attempt, index) => {
    if (!attempt || attempt.studentId !== studentId || attempt.testId !== testId) return
    if (excludeAttemptId && attempt.id === excludeAttemptId) return
    const key =
      attempt.id ||
      `${attempt.submittedAtIso || attempt.submittedAt || 'attempt'}-${attempt.attempt || index}`
    seen.add(key)
  })
  return seen.size + 1
}

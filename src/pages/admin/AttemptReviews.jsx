import { useMemo, useState } from 'react'
import {
  CheckCircle2,
  ClipboardCheck,
  Clock3,
  Eye,
  MessageSquare,
  RotateCcw,
  SearchX,
  Send,
  ShieldAlert,
} from 'lucide-react'
import {
  Avatar,
  EmptyState,
  PageHeader,
  SearchInput,
  StatusBadge,
} from '../../components/ui'
import AttemptReviewDrawer from '../../components/admin/AttemptReviewDrawer'
import { useApp } from '../../context/AppContext'
import { results as seedResults } from '../../data/mockData'
import {
  attemptTimestamp,
  getAttemptRecord,
  getPendingReattempt,
  getReattemptSummary,
  resolveAttemptRelease,
} from '../../lib/attemptDecisions'
import { attemptDurationLabel } from '../../lib/attemptTiming'
import { useAttemptDecisions } from '../../hooks/useAttemptDecisions'

const tabs = [
  { id: 'all', label: 'All attempts' },
  { id: 'pending', label: 'Awaiting release' },
  { id: 'released', label: 'Released' },
  { id: 'withheld', label: 'Withheld' },
  { id: 'reattempts', label: 'Reattempts' },
]

const parsePercent = (value) => Math.max(0, Math.min(100, Math.round(Number(value) || 0)))

const releaseLabel = (status) => {
  if (status === 'released') return 'Released'
  if (status === 'withheld') return 'Withheld'
  return 'Awaiting release'
}

const releaseIcon = (status) => {
  if (status === 'released') return CheckCircle2
  if (status === 'withheld') return ShieldAlert
  return Clock3
}

const emptyFilters = {
  tab: 'all',
  query: '',
  testId: 'all',
  status: 'all',
}

export default function AttemptReviews() {
  const { submissions, tests } = useApp()
  const decisions = useAttemptDecisions()
  const [tab, setTab] = useState('all')
  const [query, setQuery] = useState('')
  const [testFilter, setTestFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [reviewAttempt, setReviewAttempt] = useState(null)

  const testsById = useMemo(
    () => new Map((tests || []).map((test) => [test.id, test])),
    [tests],
  )

  const allAttempts = useMemo(() => {
    const seen = new Set()
    const rows = []
    ;[...(submissions || []), ...(seedResults || [])].forEach((attempt) => {
      if (!attempt?.id || seen.has(attempt.id)) return
      seen.add(attempt.id)
      rows.push(attempt)
    })
    return rows.sort((left, right) => attemptTimestamp(right) - attemptTimestamp(left))
  }, [submissions])

  const latestByPair = useMemo(() => {
    const map = new Map()
    allAttempts.forEach((attempt) => {
      const key = `${attempt.studentId || ''}::${attempt.testId || ''}`
      if (!map.has(key)) map.set(key, attempt.id)
    })
    return map
  }, [allAttempts])

  const pairCounts = useMemo(() => {
    const map = new Map()
    allAttempts.forEach((attempt) => {
      const key = `${attempt.studentId || ''}::${attempt.testId || ''}`
      map.set(key, (map.get(key) || 0) + 1)
    })
    return map
  }, [allAttempts])

  const rows = useMemo(
    () =>
      allAttempts.map((attempt) => {
        const pairKey = `${attempt.studentId || ''}::${attempt.testId || ''}`
        const test = testsById.get(attempt.testId) || null
        const release = resolveAttemptRelease(attempt, test, decisions)
        const record = getAttemptRecord(attempt.id, decisions)
        const comments = record?.comments || []
        const reattemptSummary = getReattemptSummary(attempt.studentId, attempt.testId, decisions)
        const pendingReattempt = getPendingReattempt(attempt.studentId, attempt.testId, decisions)
        return {
          attempt,
          test,
          release,
          comments,
          sharedComments: comments.filter((comment) => comment.visibility === 'student').length,
          reattemptSummary,
          pendingReattempt,
          nextAttemptNumber: (pairCounts.get(pairKey) || 0) + 1,
          isLatestForPair: latestByPair.get(pairKey) === attempt.id,
        }
      }),
    [allAttempts, decisions, latestByPair, pairCounts, testsById],
  )

  const summary = useMemo(() => {
    let released = 0
    let pending = 0
    let withheld = 0
    let comments = 0
    let sharedComments = 0
    rows.forEach((row) => {
      if (row.release.status === 'released') released += 1
      else if (row.release.status === 'withheld') withheld += 1
      else pending += 1
      comments += row.comments.length
      sharedComments += row.sharedComments
    })
    let pendingReattempts = 0
    let usedReattempts = 0
    let revokedReattempts = 0
    Object.values(decisions.reattempts || {}).forEach((grants) => {
      if (!Array.isArray(grants)) return
      grants.forEach((grant) => {
        if (!grant) return
        if (grant.consumedAt) usedReattempts += 1
        else if (grant.revokedAt) revokedReattempts += 1
        else pendingReattempts += 1
      })
    })
    return {
      total: rows.length,
      released,
      pending,
      withheld,
      reattemptsPending: pendingReattempts,
      reattemptsUsed: usedReattempts,
      reattemptsRevoked: revokedReattempts,
      comments,
      sharedComments,
    }
  }, [decisions, rows])

  const testOptions = useMemo(() => {
    const map = new Map()
    rows.forEach((row) => {
      if (!row.attempt.testId || map.has(row.attempt.testId)) return
      map.set(row.attempt.testId, row.test?.title || row.attempt.test || row.attempt.testId)
    })
    return Array.from(map.entries()).map(([id, title]) => ({ id, title }))
  }, [rows])

  const statusOptions = useMemo(() => {
    const set = new Set()
    rows.forEach((row) => {
      if (row.attempt.status) set.add(row.attempt.status)
    })
    return Array.from(set).sort()
  }, [rows])

  const tabCounts = useMemo(
    () => ({
      all: rows.length,
      pending: rows.filter((row) => row.release.status === 'pending').length,
      released: rows.filter((row) => row.release.status === 'released').length,
      withheld: rows.filter((row) => row.release.status === 'withheld').length,
      reattempts: rows.filter(
        (row) => row.isLatestForPair && row.reattemptSummary.total > 0,
      ).length,
    }),
    [rows],
  )

  const filteredRows = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return rows.filter((row) => {
      if (tab === 'pending' && row.release.status !== 'pending') return false
      if (tab === 'released' && row.release.status !== 'released') return false
      if (tab === 'withheld' && row.release.status !== 'withheld') return false
      if (
        tab === 'reattempts' &&
        !(row.isLatestForPair && row.reattemptSummary.total > 0)
      ) {
        return false
      }
      if (testFilter !== 'all' && row.attempt.testId !== testFilter) return false
      if (statusFilter !== 'all' && row.attempt.status !== statusFilter) return false
      if (!needle) return true
      return [
        row.attempt.student,
        row.attempt.studentId,
        row.attempt.id,
        row.attempt.test,
        row.attempt.testId,
        row.test?.title,
        row.attempt.batch,
        `attempt ${row.attempt.attempt || 1}`,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(needle)
    })
  }, [query, rows, statusFilter, tab, testFilter])

  const resetFilters = () => {
    setTab(emptyFilters.tab)
    setQuery(emptyFilters.query)
    setTestFilter(emptyFilters.testId)
    setStatusFilter(emptyFilters.status)
  }

  const hasActiveFilters =
    tab !== emptyFilters.tab ||
    Boolean(query.trim()) ||
    testFilter !== emptyFilters.testId ||
    statusFilter !== emptyFilters.status

  return (
    <div className="page ar-page">
      <PageHeader
        eyebrow="Reports · Attempt decisions"
        title="Attempt reviews"
        subtitle="Open any submission for the full paper and integrity timeline, then release or withhold marks for that student, grant a reattempt and leave feedback."
        actions={
          <span className="ar-head-note">
            <ShieldAlert size={14} /> Decisions are logged &amp; notified
          </span>
        }
      />

      <section className="ar-summary" aria-label="Attempt decision summary">
        <article className="ar-stat ar-stat--ink">
          <span className="ar-stat__icon"><ClipboardCheck size={17} /></span>
          <div>
            <span className="ar-stat__label">Total attempts</span>
            <strong>{summary.total}</strong>
            <small>{summary.released} released · {summary.withheld} withheld</small>
          </div>
        </article>
        <article className="ar-stat ar-stat--brass">
          <span className="ar-stat__icon"><Clock3 size={17} /></span>
          <div>
            <span className="ar-stat__label">Awaiting release</span>
            <strong>{summary.pending}</strong>
            <small>Need an individual release decision</small>
          </div>
        </article>
        <article className="ar-stat ar-stat--pine">
          <span className="ar-stat__icon"><RotateCcw size={17} /></span>
          <div>
            <span className="ar-stat__label">Reattempts</span>
            <strong>{summary.reattemptsPending}</strong>
            <small>
              pending · {summary.reattemptsUsed} used
              {summary.reattemptsRevoked ? ` · ${summary.reattemptsRevoked} revoked` : ''}
            </small>
          </div>
        </article>
        <article className="ar-stat ar-stat--slate">
          <span className="ar-stat__icon"><MessageSquare size={17} /></span>
          <div>
            <span className="ar-stat__label">Admin comments</span>
            <strong>{summary.comments}</strong>
            <small>{summary.sharedComments} shared with students</small>
          </div>
        </article>
      </section>

      <section className="ar-toolbar">
        <div className="ar-toolbar__top">
          <div className="ar-tabs" role="tablist" aria-label="Filter attempts">
            {tabs.map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={tab === item.id}
                className={`ar-tab ${tab === item.id ? 'is-active' : ''}`}
                onClick={() => setTab(item.id)}
              >
                {item.label}
                <span>{tabCounts[item.id] ?? 0}</span>
              </button>
            ))}
          </div>
          <span className="ar-toolbar__count">
            Showing <strong>{filteredRows.length}</strong> of {rows.length}
          </span>
        </div>
        <div className="ar-filters">
          <SearchInput
            value={query}
            onChange={setQuery}
            placeholder="Search student, attempt id or test…"
            className="ar-search"
          />
          <select
            className="select select--compact"
            value={testFilter}
            onChange={(event) => setTestFilter(event.target.value)}
            aria-label="Filter by test"
          >
            <option value="all">All tests</option>
            {testOptions.map((item) => (
              <option key={item.id} value={item.id}>{item.title}</option>
            ))}
          </select>
          <select
            className="select select--compact"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            aria-label="Filter by attempt status"
          >
            <option value="all">All attempt statuses</option>
            {statusOptions.map((status) => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
          {hasActiveFilters && (
            <button type="button" className="ar-filter-reset" onClick={resetFilters}>
              Clear filters
            </button>
          )}
        </div>
      </section>

      <section className="ar-list" aria-label="Attempts">
        {filteredRows.length ? (
          filteredRows.map((row) => {
            const { attempt, test, release, comments, reattemptSummary, pendingReattempt } = row
            const practical =
              attempt.mode === 'practical' ||
              test?.mode === 'practical' ||
              Boolean(attempt.practical) ||
              attempt.status === 'Awaiting evaluation'
            const awaitingMarks = String(attempt.status || '').toLowerCase().includes('awaiting')
            const percent = parsePercent(attempt.percent)
            const durationLabel = attemptDurationLabel(attempt)
            const ReleaseIcon = releaseIcon(release.status)
            const pairGrant = pendingReattempt || reattemptSummary.pending
            const showReattemptChip =
              row.isLatestForPair &&
              (pendingReattempt || reattemptSummary.consumedCount > 0 || reattemptSummary.revokedCount > 0)
            return (
              <article className="ar-row" key={attempt.id}>
                <div className="ar-row__student">
                  <Avatar
                    name={attempt.student}
                    initials={attempt.initials}
                    color={attempt.color || '#c63c28'}
                    size="md"
                  />
                  <div className="ar-row__student-copy">
                    <div className="ar-row__name">
                      <strong>{attempt.student || 'Student'}</strong>
                      <StatusBadge status={attempt.status} />
                    </div>
                    <span className="ar-row__sub">
                      {attempt.studentId || 'Student record'} · {attempt.batch || 'Unassigned'}
                    </span>
                    <span className="ar-row__attempt-id">
                      #{attempt.attempt || 1} · {attempt.id}
                      <i className={attempt.live ? 'is-live' : 'is-demo'}>
                        {attempt.live ? 'Live capture' : 'Demo record'}
                      </i>
                    </span>
                  </div>
                </div>

                <div className="ar-row__paper">
                  <strong>{test?.title || attempt.test || 'Assessment'}</strong>
                  <span className="ar-row__meta">
                    <span>{practical ? 'Practical lab' : 'MCQ paper'}</span>
                    <span>{attempt.submittedAt || 'Time not recorded'}</span>
                    {durationLabel !== '—' && <span>Time taken {durationLabel}</span>}
                  </span>
                  <div className="ar-row__chips">
                    <span className={`ar-chip ar-chip--${release.status}`}>
                      <ReleaseIcon size={11} /> {releaseLabel(release.status)}
                    </span>
                    {showReattemptChip && pendingReattempt && (
                      <span className="ar-chip ar-chip--reattempt">
                        <RotateCcw size={11} /> Reattempt ready · #{row.nextAttemptNumber}
                      </span>
                    )}
                    {showReattemptChip && !pendingReattempt && reattemptSummary.consumedCount > 0 && (
                      <span className="ar-chip ar-chip--reattempt is-muted">
                        <RotateCcw size={11} /> Reattempt used
                      </span>
                    )}
                    {showReattemptChip && !pendingReattempt && !reattemptSummary.consumedCount && reattemptSummary.revokedCount > 0 && (
                      <span className="ar-chip ar-chip--muted">
                        <RotateCcw size={11} /> Reattempt revoked
                      </span>
                    )}
                    {comments.length > 0 && (
                      <span className="ar-chip ar-chip--comment">
                        <MessageSquare size={11} /> {comments.length} comment{comments.length === 1 ? '' : 's'}
                        {row.sharedComments ? ` · ${row.sharedComments} shared` : ''}
                      </span>
                    )}
                    {pairGrant && !row.isLatestForPair && (
                      <span className="ar-chip ar-chip--muted">
                        <RotateCcw size={11} /> Reattempt on latest attempt
                      </span>
                    )}
                  </div>
                </div>

                <div className="ar-row__score">
                  <strong>
                    {practical && awaitingMarks ? 'Pending' : `${percent}%`}
                  </strong>
                  <span>
                    {practical && awaitingMarks
                      ? 'Awaiting evaluation'
                      : `${attempt.score ?? 0}/${attempt.total ?? 0} marks`}
                  </span>
                </div>

                <div className="ar-row__action">
                  <button
                    type="button"
                    className="btn btn--primary btn--sm ar-review-btn"
                    onClick={() => setReviewAttempt(attempt)}
                  >
                    <Eye size={14} /> Open full review
                  </button>
                </div>
              </article>
            )
          })
        ) : (
          <div className="ar-empty">
            <EmptyState
              icon={SearchX}
              title={rows.length ? 'No attempts match these filters' : 'No attempts to review yet'}
              description={
                rows.length
                  ? 'Try a different tab, search term, test or attempt status.'
                  : 'Live submissions and demo attempts will appear here as soon as they are recorded.'
              }
              action={
                hasActiveFilters ? (
                  <button type="button" className="btn btn--outline btn--sm" onClick={resetFilters}>
                    Clear filters
                  </button>
                ) : undefined
              }
            />
          </div>
        )}
      </section>

      <div className="ar-footnote">
        <Send size={13} />
        <span>
          Release, reattempt and feedback decisions are saved instantly for the selected student.
          Open a review to make or change a decision.
        </span>
      </div>

      {reviewAttempt && (
        <AttemptReviewDrawer
          attempt={reviewAttempt}
          onClose={() => setReviewAttempt(null)}
        />
      )}
    </div>
  )
}

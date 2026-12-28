import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  ChevronRight,
  Clock3,
  GraduationCap,
  ListChecks,
  MessageSquare,
  Play,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Target,
  Timer,
} from 'lucide-react'
import { Badge, EmptyState, LoadingState } from '../../components/ui'
import { useLevelAssignments } from '../../hooks/useLevelAssignments'
import { useStudentAttemptInsights } from '../../hooks/useStudentAttemptInsights'
import { attemptDurationLabel } from '../../lib/attemptTiming'

const filters = [
  { id: 'all', label: 'All tests' },
  { id: 'In progress', label: 'In progress' },
  { id: 'Not started', label: 'Upcoming' },
  { id: 'Completed', label: 'Completed' },
]

export default function MyTests() {
  const { assignments, currentLevel, loading, error } = useLevelAssignments()
  const { getTestSummary } = useStudentAttemptInsights()
  const [filter, setFilter] = useState('all')
  const visible = useMemo(
    () => (filter === 'all' ? assignments : assignments.filter((item) => item.status === filter)),
    [assignments, filter],
  )
  const levelName = currentLevel?.name || 'your current level'

  return (
    <div className="stu-page">
      <header className="stu-page__head">
        <div>
          <span className="stu-page__eyebrow">Assessment queue</span>
          <h1>My tests</h1>
          <p>Every assessment for your current and completed levels appears here. Faculty approval still controls progression to the next level.</p>
        </div>
        <span className="stu-level-chip">
          <GraduationCap size={14} />
          {currentLevel?.name || 'Level loading'}
        </span>
      </header>

      <div className="stu-toolbar">
        <div className="stu-tabs" role="tablist" aria-label="Filter tests">
          {filters.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={filter === item.id}
              className={filter === item.id ? 'is-active' : ''}
              onClick={() => setFilter(item.id)}
            >
              {item.label}
              <span>{item.id === 'all' ? assignments.length : assignments.filter((a) => a.status === item.id).length}</span>
            </button>
          ))}
        </div>
        <span className="stu-toolbar__note"><Clock3 size={12} /> All times in IST</span>
      </div>

      {loading && !assignments.length ? (
        <div className="stu-panel">
          <LoadingState label="Loading your level assessments…" rows={3} />
        </div>
      ) : error ? (
        <div className="stu-panel stu-note">
          <ShieldCheck size={15} />
          <p>{error}</p>
          <Link to="/student">Back to home</Link>
        </div>
      ) : (
        <div className="stu-panel stu-test-list">
          {visible.map((assignment) => {
            const summary = getTestSummary(assignment.testId)
            const latestAttempt = summary?.latestAttempt || null
            const release = summary?.release || null
            const sharedCount = summary?.comments?.length || 0
            const reattempt = Boolean(assignment.reattempt)
            const awaiting = /awaiting/i.test(latestAttempt?.status || '')
            const percent = Math.round(Number(latestAttempt?.percent) || 0)
            const releaseChip = release
              ? release.status === 'released'
                ? {
                    tone: 'released',
                    icon: CheckCircle2,
                    label: awaiting ? 'Marks pending evaluation' : `Marks released · ${percent}%`,
                  }
                : release.status === 'withheld'
                  ? { tone: 'withheld', icon: ShieldAlert, label: 'Marks withheld' }
                  : { tone: 'pending', icon: Clock3, label: 'Marks awaiting release' }
              : null
            const ReleaseIcon = releaseChip?.icon
            return (
              <article className={`stu-test-row ${reattempt ? 'is-reattempt' : ''}`} key={assignment.id}>
                <span className={`stu-test-row__icon ${assignment.urgent ? 'is-urgent' : ''} ${reattempt ? 'is-reattempt' : ''}`}>
                  {reattempt ? (
                    <RotateCcw size={18} />
                  ) : assignment.status === 'In progress' ? (
                    <Play size={18} />
                  ) : assignment.status === 'Completed' ? (
                    <CheckCircle2 size={18} />
                  ) : (
                    <ListChecks size={18} />
                  )}
                </span>
                <div className="stu-test-row__copy">
                  <div className="stu-test-row__top">
                    <span>{assignment.level} · {assignment.subject} · {assignment.mode === 'practical' ? 'Practical lab' : 'MCQ'}</span>
                    <div className="stu-test-row__badges">
                      {reattempt && (
                        <Badge tone="warning" dot>Reattempt granted</Badge>
                      )}
                      <Badge tone={assignment.status === 'In progress' ? 'warning' : 'neutral'} dot>
                        {assignment.status}
                      </Badge>
                    </div>
                  </div>
                  <h2>{assignment.title}</h2>
                  <div className="stu-test-row__meta">
                    <span><ListChecks size={11} /> {assignment.questions} questions</span>
                    <span><Timer size={11} /> {assignment.duration} min allowed</span>
                    {latestAttempt && (
                      <span><Timer size={11} /> Time taken {attemptDurationLabel(latestAttempt)}</span>
                    )}
                    <span><Target size={11} /> {assignment.marks} marks</span>
                    <span className={assignment.urgent ? 'is-urgent' : ''}><CalendarClock size={11} /> {assignment.due}</span>
                  </div>
                  {(releaseChip || sharedCount > 0 || reattempt) && (
                    <div className="stu-test-row__insights">
                      {releaseChip && (
                        <Link
                          to={`/student/tests/${assignment.testId}/status`}
                          className={`stu-insight-chip is-${releaseChip.tone}`}
                        >
                          <ReleaseIcon size={12} /> {releaseChip.label}
                          <ChevronRight size={11} />
                        </Link>
                      )}
                      {sharedCount > 0 && (
                        <Link
                          to={`/student/tests/${assignment.testId}/status`}
                          className="stu-insight-chip is-comment"
                        >
                          <MessageSquare size={12} /> {sharedCount} faculty comment{sharedCount === 1 ? '' : 's'}
                        </Link>
                      )}
                      {reattempt && (
                        <span className="stu-test-row__reattempt-note">
                          <RotateCcw size={12} />
                          {assignment.reattemptNote
                            ? assignment.reattemptNote
                            : `Attempt #${assignment.nextAttemptNumber || 2} unlocked${assignment.reattemptGrant?.grantedBy ? ` by ${assignment.reattemptGrant.grantedBy}` : ''}`}
                        </span>
                      )}
                    </div>
                  )}
                </div>
                <div className="stu-test-row__side">
                  <span className="stu-test-row__starts">
                    {reattempt
                      ? `Attempt #${assignment.nextAttemptNumber || 2} ready`
                      : assignment.status === 'Completed'
                        ? assignment.submitted
                          ? 'Submitted for review'
                          : 'Level completed'
                        : assignment.starts}
                  </span>
                  {reattempt ? (
                    <Link
                      to={`/student/instructions/${assignment.testId}`}
                      className="btn btn--accent btn--sm stu-test-row__reattempt-btn"
                    >
                      <RotateCcw size={13} /> Start reattempt <ChevronRight size={13} />
                    </Link>
                  ) : assignment.status === 'Completed' ? (
                    <Link
                      to={`/student/tests/${assignment.testId}/status`}
                      className="stu-test-row__done"
                      aria-label={`Open the completion timeline for ${assignment.title}`}
                    >
                      <CheckCircle2 size={13} /> Done <ChevronRight size={12} />
                    </Link>
                  ) : (
                    <Link
                      to={`/student/instructions/${assignment.testId}`}
                      className={`btn ${assignment.status === 'In progress' ? 'btn--accent' : 'btn--outline'} btn--sm`}
                    >
                      {assignment.status === 'In progress' ? 'Resume' : 'View test'} <ChevronRight size={13} />
                    </Link>
                  )}
                </div>
              </article>
            )
          })}

          {!visible.length && (
            <EmptyState
              icon={CheckCircle2}
              title={filter === 'Completed' ? 'Nothing completed yet' : 'No assessments assigned yet'}
              description={
                filter === 'Completed'
                  ? 'Completed levels and submitted papers will be listed here.'
                  : `New tests and activities appear here as soon as faculty publish them for you or ${levelName}.`
              }
              action={<Link to="/student" className="btn btn--outline btn--sm">Back to home</Link>}
            />
          )}
        </div>
      )}

      <div className="stu-note">
        <CalendarClock size={15} />
        <p>Need an extension or missed a window? Contact your institute before the deadline — your faculty controls the schedule.</p>
        <Link to="/student/account">Account <ArrowRight size={12} /></Link>
      </div>
    </div>
  )
}

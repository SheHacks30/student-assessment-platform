import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  CalendarClock,
  Check,
  CheckCircle2,
  Clock3,
  FileText,
  ListChecks,
  MessageSquare,
  RotateCcw,
  Send,
  ShieldAlert,
  ShieldCheck,
  Target,
  Timer,
  X,
} from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { useLevelAssignments } from '../../hooks/useLevelAssignments'
import { useStudentAttemptInsights } from '../../hooks/useStudentAttemptInsights'
import { formatLevelSubject, levelOrder } from '../../lib/levels'
import { attemptDurationLabel } from '../../lib/attemptTiming'

const formatTimestamp = (value) => {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return String(value)
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

export default function TestStatus() {
  const { testId } = useParams()
  const { session, submissions } = useApp()
  const { assignments, currentLevel, progression, loading } = useLevelAssignments()
  const { getTestSummary } = useStudentAttemptInsights()

  if (loading) {
    return (
      <div className="student-page test-status">
        <div className="level-access-unavailable">
          <ShieldCheck size={22} />
          <h1>Loading your assessment…</h1>
        </div>
      </div>
    )
  }

  const assignment = assignments.find((item) => item.testId === testId)
  const submission = (submissions || []).find(
    (item) => item.testId === testId && (!session?.id || item.studentId === session.id),
  )

  if (!assignment) {
    return (
      <div className="student-page test-status">
        <Link to="/student/tests" className="student-back-link">
          <ArrowLeft size={14} /> Back to my tests
        </Link>
        <div className="level-access-unavailable">
          <ShieldCheck size={24} />
          <h1>This assessment is not on your list</h1>
          <p>It may have been withdrawn or assigned to another level.</p>
          <Link to="/student/tests" className="btn btn--primary">My tests</Link>
        </div>
      </div>
    )
  }

  const summary = getTestSummary(testId)
  const latestAttempt = summary?.latestAttempt || submission || null
  const release = summary?.release || null
  const sharedComments = summary?.comments || []
  const pendingReattempt = summary?.pendingReattempt || null
  const nextAttemptNumber = summary?.nextAttemptNumber || 1
  const attemptNumber = Number(latestAttempt?.attempt) || 1
  const releaseStatus = release?.status || (latestAttempt ? 'pending' : null)
  const percent = Math.max(0, Math.min(100, Math.round(Number(latestAttempt?.percent) || 0)))
  const awaitingEvaluation = /awaiting/i.test(latestAttempt?.status || '')
  const practical = assignment.mode === 'practical'
  const totalQuestionCount =
    Number(latestAttempt?.totalQuestions) ||
    Number(latestAttempt?.correct || 0) +
      Number(latestAttempt?.incorrect || 0) +
      Number(latestAttempt?.unanswered || 0)
  const releaseAt = formatTimestamp(release?.at)
  const releaseCopy =
    release?.source === 'manual'
      ? `Released individually by ${release.actor || 'faculty'}${releaseAt ? ` on ${releaseAt}` : ''}.`
      : release?.source === 'test'
        ? `Released for this test${release.actor ? ` by ${release.actor}` : ''}${releaseAt ? ` on ${releaseAt}` : ''}.`
        : release?.source === 'policy'
          ? `Released automatically under the test policy (${release.policy || 'Immediately after submission'}).`
          : ''

  const order = levelOrder(assignment.level)
  const request =
    (progression?.requests || []).find(
      (item) => Number(item.completedLevel?.order) === Number(order),
    ) || null
  const submittedAt =
    formatTimestamp(latestAttempt?.submittedAtIso) ||
    latestAttempt?.submittedAt ||
    formatTimestamp(submission?.submittedAtIso) ||
    submission?.submittedAt ||
    formatTimestamp(progression?.completedLevels?.find((item) => item.order === order)?.completedAt) ||
    formatTimestamp(request?.completionDate)

  const reviewFinished = Boolean(request && request.status !== 'Pending')
  const decision = !request
    ? {
        tone: 'pending',
        icon: Clock3,
        title: 'Faculty review',
        copy: 'Your completion will be reviewed before the next level unlocks.',
        meta: 'Awaiting review',
      }
    : request.status === 'Approved'
      ? {
          tone: 'done',
          icon: BadgeCheck,
          title: `${request.requestedLevel?.name || 'Next level'} access granted`,
          copy: 'Faculty approved this completion. The next level is now open for you.',
          meta: 'Access granted',
        }
      : request.status === 'Rejected'
        ? {
            tone: 'rejected',
            icon: X,
            title: `${request.requestedLevel?.name || 'Next level'} request not approved`,
            copy: request.rejectionReason || 'Faculty asked you to review their feedback before trying again.',
            meta: 'Access remains unchanged',
          }
        : {
            tone: 'active',
            icon: Clock3,
            title: `${request.requestedLevel?.name || 'Next level'} access requested`,
            copy: `Your ${request.completedLevel?.name || assignment.level} completion has been sent to the administrator. You will be notified when access is decided.`,
            meta: 'Awaiting administrator approval',
          }
  const DecisionIcon = decision.icon

  return (
    <div className="student-page test-status">
      <Link to="/student/tests" className="student-back-link">
        <ArrowLeft size={14} /> Back to my tests
      </Link>

      <header className="test-status__head">
        <div>
          <span className="test-status__kicker"><CheckCircle2 size={13} /> Completed assessment</span>
          <h1>{assignment.title}</h1>
          <p>{formatLevelSubject(assignment.level, assignment.subject)} · {assignment.mode === 'practical' ? 'Practical lab' : 'MCQ'}</p>
        </div>
        <span className="test-status__done"><CheckCircle2 size={15} /> Done</span>
      </header>

      {pendingReattempt && (
        <section className="ts-reattempt" aria-label="Reattempt granted">
          <span className="ts-reattempt__icon"><RotateCcw size={18} /></span>
          <div className="ts-reattempt__copy">
            <span className="eyebrow">Reattempt granted</span>
            <h2>You can sit attempt #{nextAttemptNumber} of this paper</h2>
            <p>
              Granted by {pendingReattempt.grantedBy || 'Faculty'}
              {pendingReattempt.grantedAt ? ` · ${formatTimestamp(pendingReattempt.grantedAt)}` : ''}.
              {pendingReattempt.note
                ? ` Faculty note: “${pendingReattempt.note}”`
                : ' Your earlier result stays on record and this sitting will be recorded as a new attempt.'}
            </p>
          </div>
          <Link to={`/student/instructions/${assignment.testId}`} className="btn btn--primary">
            <RotateCcw size={14} /> Start reattempt <ArrowRight size={14} />
          </Link>
        </section>
      )}

      <div className="test-status__grid">
        <section className="test-status__timeline">
          {latestAttempt && releaseStatus && (
            <section className={`ts-result ts-result--${releaseStatus}`}>
              {releaseStatus === 'released' ? (
                <>
                  <div className="ts-result__head">
                    <div>
                      <span className="eyebrow">Released result</span>
                      <h2>
                        {awaitingEvaluation
                          ? 'Practical submitted'
                          : latestAttempt.pass
                            ? 'You passed this assessment'
                            : 'Result released'}
                      </h2>
                      <p>
                        {releaseCopy}
                        {release?.note ? ` Faculty note: “${release.note}”` : ''}
                      </p>
                    </div>
                    <span className="ts-result__chip is-released">
                      <CheckCircle2 size={13} /> Marks released
                    </span>
                  </div>
                  <div className="ts-result__body">
                    <div
                      className="ts-result__ring"
                      style={{ '--ts-ring': `${awaitingEvaluation ? 0 : percent}%` }}
                    >
                      <div>
                        <strong>{awaitingEvaluation ? '—' : `${percent}%`}</strong>
                        <span>
                          {awaitingEvaluation ? 'Pending marks' : latestAttempt.pass ? 'Passed' : 'Not passed'}
                        </span>
                      </div>
                    </div>
                    <div className="ts-result__stats">
                      <div className="is-primary">
                        <span>Score</span>
                        <strong>
                          {awaitingEvaluation
                            ? 'Awaiting evaluation'
                            : `${latestAttempt.score ?? 0} / ${latestAttempt.total ?? 0}`}
                        </strong>
                        <small>
                          {awaitingEvaluation
                            ? 'Faculty will add practical marks'
                            : `${percent}% overall`}
                        </small>
                      </div>
                      <div>
                        <span>Outcome</span>
                        <strong>
                          {awaitingEvaluation ? 'Pending' : latestAttempt.pass ? 'Passed' : 'Not passed'}
                        </strong>
                        <small>Attempt #{attemptNumber}</small>
                      </div>
                      <div>
                        <span>Attempt</span>
                        <strong>Attempt #{attemptNumber}</strong>
                        <small>{latestAttempt.submissionType || 'Submitted'}</small>
                      </div>
                      <div>
                        <span>Answers</span>
                        <strong>
                          {awaitingEvaluation || practical
                            ? 'Practical evidence'
                            : `${latestAttempt.correct ?? 0} / ${totalQuestionCount || '—'}`}
                        </strong>
                        <small>
                          {practical
                            ? 'Reviewed against task rubric'
                            : `${latestAttempt.incorrect ?? 0} incorrect · ${latestAttempt.unanswered ?? 0} unanswered`}
                        </small>
                      </div>
                      <div>
                        <span>Time taken</span>
                        <strong>{attemptDurationLabel(latestAttempt)}</strong>
                        <small>Submitted {submittedAt || 'recently'}</small>
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="ts-result__head">
                    <div>
                      <span className="eyebrow">Result status</span>
                      <h2>
                        {releaseStatus === 'withheld'
                          ? 'Marks withheld for review'
                          : 'Marks awaiting release'}
                      </h2>
                      <p>
                        {releaseStatus === 'withheld'
                          ? `Faculty have withheld this result${release?.note ? `: “${release.note}”` : ' pending an academic review.'} Your attempt is recorded and no action is needed right now.`
                          : `${release?.reason || 'Your result will appear here once faculty release it.'} You will be notified as soon as marks are released.`}
                      </p>
                    </div>
                    <span className={`ts-result__chip is-${releaseStatus}`}>
                      {releaseStatus === 'withheld' ? <ShieldAlert size={13} /> : <Clock3 size={13} />}
                      {releaseStatus === 'withheld' ? 'Marks withheld' : 'Awaiting release'}
                    </span>
                  </div>
                  <div className="ts-result__facts">
                    <span><FileText size={13} /> Attempt #{attemptNumber} submitted {submittedAt || 'recently'}</span>
                    <span><Timer size={13} /> Time taken {attemptDurationLabel(latestAttempt)}</span>
                    <span><ShieldCheck size={13} /> Policy: {release?.policy || 'Faculty controlled'}</span>
                  </div>
                </>
              )}
            </section>
          )}

          {sharedComments.length > 0 && (
            <section className="ts-feedback">
              <div className="test-status__section-head">
                <span className="eyebrow">Faculty feedback</span>
                <h2>Comments shared with you</h2>
              </div>
              <ul className="ts-feedback__list">
                {sharedComments.map((comment) => (
                  <li key={comment.id}>
                    <div className="ts-feedback__head">
                      <span className="ts-feedback__avatar">
                        {String(comment.author || 'F').slice(0, 1).toUpperCase()}
                      </span>
                      <div>
                        <strong>{comment.author || 'Faculty'}</strong>
                        <time>{formatTimestamp(comment.createdAt)}</time>
                      </div>
                      <MessageSquare size={13} />
                    </div>
                    <p>{comment.text}</p>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <div className="test-status__section-head">
            <span className="eyebrow">What happens next</span>
            <h2>Assessment timeline</h2>
          </div>

          <ol className="test-status__steps">
            <li className="is-done">
              <span className="test-status__marker"><Check size={14} /></span>
              <div className="test-status__step-copy">
                <strong>Submitted</strong>
                <p>Your answers were saved securely and the attempt was closed.</p>
                {submittedAt && <small><CalendarClock size={12} /> {submittedAt}</small>}
                {latestAttempt && (
                  <small><Timer size={12} /> Time taken {attemptDurationLabel(latestAttempt)}</small>
                )}
              </div>
            </li>
            <li className={reviewFinished ? 'is-done' : 'is-done is-current'}>
              <span className="test-status__marker"><Send size={14} /></span>
              <div className="test-status__step-copy">
                <strong>Sent for review</strong>
                <p>
                  {reviewFinished
                    ? 'Faculty have reviewed this attempt.'
                    : 'Your attempt is with faculty. They check the result and any integrity signals before deciding progression.'}
                </p>
                <small><Clock3 size={12} /> {reviewFinished ? 'Review complete' : 'Faculty review in progress'}</small>
              </div>
            </li>
            <li className={`is-${decision.tone}`}>
              <span className="test-status__marker"><DecisionIcon size={14} /></span>
              <div className="test-status__step-copy">
                <strong>{decision.title}</strong>
                <p>{decision.copy}</p>
                <small>
                  {decision.tone === 'done' ? <BadgeCheck size={12} /> : decision.tone === 'rejected' ? <X size={12} /> : <Clock3 size={12} />}
                  {decision.meta}
                </small>
              </div>
            </li>
          </ol>

          <div className="test-status__note">
            <ShieldCheck size={15} />
            <p>Only released results and feedback shared by faculty are visible here. Internal notes and unreleased scores stay with faculty.</p>
          </div>
        </section>

        <aside className="test-status__side">
          <section className="test-status__summary">
            <div className="test-status__section-head">
              <span className="eyebrow">Attempt record</span>
              <h2>Test details</h2>
            </div>
            <dl>
              <div><dt><FileText size={13} /> Level</dt><dd>{assignment.level}</dd></div>
              <div><dt><ListChecks size={13} /> Questions</dt><dd>{assignment.questions}</dd></div>
              <div><dt><Timer size={13} /> Time allowed</dt><dd>{assignment.duration} minutes</dd></div>
              {latestAttempt && (
                <div><dt><Clock3 size={13} /> Time taken</dt><dd>{attemptDurationLabel(latestAttempt)}</dd></div>
              )}
              <div><dt><Target size={13} /> Total marks</dt><dd>{assignment.marks}</dd></div>
              <div><dt><RotateCcw size={13} /> Latest attempt</dt><dd>#{attemptNumber}</dd></div>
              <div><dt><CalendarClock size={13} /> Submitted</dt><dd>{submittedAt || 'Recorded'}</dd></div>
            </dl>
          </section>

          <section className="test-status__next">
            <span className="test-status__next-icon"><BadgeCheck size={18} /></span>
            <div>
              <span>Current access</span>
              <strong>{currentLevel?.name || assignment.level}</strong>
              <p>
                {decision.tone === 'done'
                  ? 'Your next level is open. New assessments will appear on My tests.'
                  : decision.tone === 'rejected'
                    ? 'Your current level remains active. Contact faculty if you need help with the next attempt.'
                    : 'The next level unlocks only after faculty approve this completion.'}
              </p>
            </div>
          </section>

          <div className="test-status__actions">
            <Link to="/student/tests" className="btn btn--primary btn--block">
              My tests <ArrowRight size={14} />
            </Link>
            <Link to="/student" className="btn btn--outline btn--block">
              Back to home
            </Link>
          </div>
        </aside>
      </div>
    </div>
  )
}

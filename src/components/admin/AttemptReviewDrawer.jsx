import { useEffect, useMemo, useState } from 'react'
import {
  AlertTriangle,
  ArrowLeft,
  BadgeCheck,
  Check,
  CheckCircle2,
  Clipboard,
  ClipboardList,
  Clock3,
  Eye,
  FileText,
  Flag,
  Gauge,
  Info,
  Layers3,
  Lightbulb,
  Lock,
  MessageSquare,
  MinusCircle,
  Monitor,
  PenLine,
  Play,
  RotateCcw,
  Send,
  ShieldAlert,
  ShieldCheck,
  Timer,
  ToggleLeft,
  Trash2,
  Undo2,
  XCircle,
} from 'lucide-react'
import { Avatar, Drawer, StatusBadge } from '../ui'
import { useApp } from '../../context/AppContext'
import {
  attemptQuestions,
  integrityEvents,
  practicalTasks,
  results as seedResults,
} from '../../data/mockData'
import {
  addAttemptComment,
  clearAttemptReleaseDecision,
  deleteAttemptComment,
  getAttemptRecord,
  getReattemptSummary,
  grantAttemptReattempt,
  nextAttemptNumberFor,
  resolveAttemptRelease,
  revokeAttemptReattempt,
  setAttemptReleaseDecision,
} from '../../lib/attemptDecisions'
import {
  attemptDurationLabel,
  attemptStartedAtDate,
  attemptTimeTakenSeconds,
} from '../../lib/attemptTiming'
import { useAttemptDecisions } from '../../hooks/useAttemptDecisions'

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H']

const hashString = (value = '') => {
  let hash = 2166136261
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index)
    hash = Math.imul(hash, 16777619)
  }
  return Math.abs(hash)
}

const stableShuffle = (items, seed) =>
  items
    .map((item, index) => ({
      item,
      index,
      weight: hashString(`${seed}|${item?.id ?? index}`),
    }))
    .sort((a, b) => a.weight - b.weight || a.index - b.index)
    .map((entry) => entry.item)

const clampPercent = (value) => Math.max(0, Math.min(100, Math.round(Number(value) || 0)))

const formatMark = (value) => {
  const number = Number(value) || 0
  return Number.isInteger(number) ? String(number) : number.toFixed(1).replace(/\.0$/, '')
}

const formatSpent = (seconds) => {
  const safe = Math.max(0, Math.round(Number(seconds) || 0))
  if (!safe) return '0s'
  if (safe < 60) return `${safe}s`
  const minutes = Math.floor(safe / 60)
  const remainder = safe % 60
  return remainder ? `${minutes}m ${String(remainder).padStart(2, '0')}s` : `${minutes}m`
}

const allocateMarks = (sum, count) => {
  if (count <= 0) return []
  const safe = Math.max(0, Math.round(Number(sum) || 0))
  if (safe <= count) return Array.from({ length: count }, (_, index) => (index < safe ? 1 : 0))
  const base = Math.floor(safe / count)
  const remainder = safe - base * count
  return Array.from({ length: count }, (_, index) => base + (index < remainder ? 1 : 0))
}

const isTextQuestion = (type = '', options = []) =>
  /short|descriptive|long answer|subjective/i.test(type) || !options.length

const isMultiSelect = (type = '') => /multiple|multi[\s-]?select/i.test(type)

const hasGiven = (value) => {
  if (value === null || value === undefined) return false
  if (Array.isArray(value)) return value.length > 0
  if (typeof value === 'string') return value.trim().length > 0
  return true
}

const toIndexList = (value) => {
  if (Array.isArray(value)) return value.map(Number).filter(Number.isInteger)
  if (typeof value === 'number' && Number.isInteger(value)) return [value]
  if (typeof value === 'string' && /^\d+$/.test(value.trim())) return [Number(value)]
  return []
}

const totalIntegritySignals = (integrity = {}) =>
  (Number(integrity.tabSwitches) || 0) +
  (Number(integrity.fullscreenExits) || 0) +
  (Number(integrity.pasteAttempts) || 0) +
  (Number(integrity.warnings) || 0)

const startLabelFor = (attempt) => {
  const started = attemptStartedAtDate(attempt)
  return started ? started.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''
}

const normaliseLivePaper = (result, bank) => {
  const breakdown = Array.isArray(result?.breakdown) ? result.breakdown : []
  if (!breakdown.length) return []
  return breakdown.map((item, index) => {
    const bankQuestion =
      bank.find((question) => question.id === item.id) ||
      bank.find((question) => question.text && question.text === item.text)
    const type = item.type || bankQuestion?.type || 'Single choice'
    const options = Array.isArray(item.options)
      ? item.options
      : Array.isArray(bankQuestion?.options)
        ? bankQuestion.options
        : []
    const rawCorrect = item.correctAnswer ?? bankQuestion?.correct ?? []
    const correctAnswer = (Array.isArray(rawCorrect) ? rawCorrect : [rawCorrect])
      .map(Number)
      .filter((value) => Number.isInteger(value) && value >= 0 && value < Math.max(1, options.length))
    const given = item.given === undefined ? null : item.given
    const answered =
      item.answered === true || (item.answered !== false && hasGiven(given))
    return {
      id: item.id || `live-q-${index}`,
      number: Number(item.number) || index + 1,
      type,
      text: item.text || bankQuestion?.text || '',
      topic: item.topic || bankQuestion?.topic || '',
      options,
      correctAnswer,
      given,
      answered,
      correct: Boolean(item.correct),
      earned: Number(item.earned) || 0,
      marks: Number(item.marks) || Number(bankQuestion?.marks) || 0,
      timeSpent: Number(item.timeSpent) || 0,
      answerChanges: Number(item.answerChanges) || 0,
      views: Number(item.views) || 0,
      explanation: bankQuestion?.explanation || item.explanation || '',
      textQuestion: isTextQuestion(type, options),
      source: 'live',
    }
  })
}

const buildSeededPaper = (attempt, bank, test) => {
  const counts = {
    correct: Math.max(0, Number(attempt.correct) || 0),
    incorrect: Math.max(0, Number(attempt.incorrect) || 0),
    unanswered: Math.max(0, Number(attempt.unanswered) || 0),
  }
  const totalQ = counts.correct + counts.incorrect + counts.unanswered
  if (!totalQ) return []

  const byId = new Map()
  bank.forEach((question) => {
    if (question?.id && question?.text) byId.set(question.id, question)
  })
  attemptQuestions.forEach((question) => {
    if (question?.id && question?.text && !byId.has(question.id)) byId.set(question.id, question)
  })
  if (!byId.size) return []

  const seen = new Set()
  const picked = []
  const pushQuestion = (question) => {
    if (!question || seen.has(question.id) || !question.text) return
    seen.add(question.id)
    picked.push(question)
  }

  if (test?.questionIds?.length) {
    test.questionIds.forEach((id) => pushQuestion(byId.get(id)))
  }

  if (picked.length < totalQ) {
    const course = (test?.course || '').toLowerCase()
    const subject = (test?.subject || '').toLowerCase()
    const scored = []
    byId.forEach((question) => {
      if (seen.has(question.id)) return
      let score = 0
      const questionCourse = (question.course || '').toLowerCase()
      const questionSubject = (question.subject || '').toLowerCase()
      if (course && questionCourse && (questionCourse === course || questionCourse.includes(course) || course.includes(questionCourse))) {
        score += 4
      }
      if (subject && questionSubject && (questionSubject === subject || questionSubject.includes(subject) || subject.includes(questionSubject))) {
        score += 3
      }
      if (score > 0) {
        scored.push({ question, score, weight: hashString(`${attempt.id}|${question.id}`) })
      }
    })
    scored
      .sort((a, b) => b.score - a.score || a.weight - b.weight)
      .forEach(({ question }) => {
        if (picked.length < totalQ) pushQuestion(question)
      })
  }

  if (picked.length < totalQ) {
    const rest = stableShuffle(
      Array.from(byId.values()).filter((question) => !seen.has(question.id)),
      `${attempt.id}-pad`,
    )
    rest.forEach((question) => {
      if (picked.length < totalQ) pushQuestion(question)
    })
  }

  if (picked.length < totalQ) {
    const basePool = picked.slice()
    let cycle = 0
    while (picked.length < totalQ && basePool.length) {
      const base = basePool[cycle % basePool.length]
      picked.push({ ...base, id: `${base.id}-R${picked.length + 1}` })
      cycle += 1
    }
  }

  const items = picked.slice(0, totalQ).map((question) => ({ question, outcome: null }))
  const assignOutcome = (outcome, count, prefer) => {
    let remaining = count
    if (prefer) {
      items.forEach((item) => {
        if (remaining > 0 && !item.outcome && prefer(item.question)) {
          item.outcome = outcome
          remaining -= 1
        }
      })
    }
    items.forEach((item) => {
      if (remaining > 0 && !item.outcome) {
        item.outcome = outcome
        remaining -= 1
      }
    })
  }

  assignOutcome(
    'incorrect',
    counts.incorrect,
    (question) => !isTextQuestion(question.type, question.options || []),
  )
  assignOutcome('unanswered', counts.unanswered, (question) =>
    isTextQuestion(question.type, question.options || []),
  )
  assignOutcome(
    'correct',
    counts.correct,
    (question) => !isTextQuestion(question.type, question.options || []),
  )
  items.forEach((item) => {
    if (!item.outcome) item.outcome = 'unanswered'
  })

  const totalMarks = Math.max(0, Number(attempt.total) || 0)
  const scoredMarks = Math.max(0, Math.min(totalMarks, Number(attempt.score) || 0))
  const correctItems = items.filter((item) => item.outcome === 'correct')
  const otherItems = items.filter((item) => item.outcome !== 'correct')
  const correctMarks = allocateMarks(scoredMarks, correctItems.length)
  const otherMarks = allocateMarks(Math.max(0, totalMarks - scoredMarks), otherItems.length)
  correctItems.forEach((item, index) => { item.marks = correctMarks[index] || 0 })
  otherItems.forEach((item, index) => { item.marks = otherMarks[index] || 0 })

  const durationSeconds = Math.max(0, attemptTimeTakenSeconds(attempt) || 0)
  const basePerQuestion = totalQ ? durationSeconds / totalQ : 0

  const normalised = items.map((item) => {
    const question = item.question
    const options = Array.isArray(question.options) ? question.options : []
    const textQuestion = isTextQuestion(question.type, options)
    const multi = isMultiSelect(question.type)
    const rawCorrect = (Array.isArray(question.correct) ? question.correct : [])
      .map(Number)
      .filter((value) => Number.isInteger(value) && value >= 0 && value < options.length)
    const correctList =
      !textQuestion && !rawCorrect.length && options.length ? [0] : rawCorrect
    const seed = hashString(`${attempt.id}|${question.id}`)
    let given = null

    if (item.outcome === 'correct') {
      if (textQuestion) {
        const explanation = question.explanation || ''
        const sentence = explanation.split(/(?<=[.!?])\s+/)[0]
        given =
          explanation && sentence
            ? `A structured answer covering ${question.topic || 'the concept'}: ${sentence.replace(/[.!?]+$/, '')}.`
            : `A structured answer that explains ${question.topic || 'the key concept'} and applies it to the scenario.`
      } else {
        given = multi ? [...correctList] : [correctList[0] ?? 0]
      }
    } else if (item.outcome === 'incorrect') {
      if (textQuestion) {
        given = `Partially addresses ${question.topic || 'the topic'} but omits the key control and supporting detail expected by the marking guide.`
      } else if (multi) {
        const wrongIndex = options.findIndex((_, index) => !correctList.includes(index))
        if (wrongIndex >= 0 && correctList.length > 1) {
          given = [...correctList.slice(0, -1), wrongIndex]
        } else if (wrongIndex >= 0) {
          given = [wrongIndex]
        } else if (correctList.length > 1) {
          given = correctList.slice(0, -1)
        } else {
          given = [0]
        }
      } else {
        const wrongIndex = options.findIndex((_, index) => !correctList.includes(index))
        given = [wrongIndex >= 0 ? wrongIndex : 0]
      }
    }

    const answered = item.outcome !== 'unanswered'
    const marks = Math.max(0, item.marks || 0)
    const earned = item.outcome === 'correct' ? marks : 0
    const timeSpent =
      answered && durationSeconds > 0
        ? Math.max(8, Math.round(basePerQuestion * (0.45 + (seed % 105) / 100)))
        : 0
    const answerChanges = answered ? (seed % 5 === 0 ? 2 : seed % 3 === 0 ? 1 : 0) : 0

    return {
      id: question.id,
      number: 0,
      type: question.type || 'Single choice',
      text: question.text,
      topic: question.topic || '',
      options,
      correctAnswer: correctList,
      given: answered ? given : textQuestion ? '' : null,
      answered,
      correct: item.outcome === 'correct',
      earned,
      marks,
      timeSpent,
      answerChanges,
      views: answered ? 1 + (seed % 2) : 0,
      explanation: question.explanation || '',
      textQuestion,
      orderSeed: hashString(`${attempt.id}|${question.id}|order`),
      source: 'seeded',
    }
  })

  const totalSpent = normalised.reduce((sum, item) => sum + item.timeSpent, 0)
  if (durationSeconds > 0 && totalSpent > 0) {
    const factor = durationSeconds / totalSpent
    normalised.forEach((item) => {
      if (item.timeSpent > 0) item.timeSpent = Math.max(5, Math.round(item.timeSpent * factor))
    })
  }

  normalised.sort((a, b) => a.orderSeed - b.orderSeed)
  return normalised.map(({ orderSeed, ...item }, index) => ({ ...item, number: index + 1 }))
}

const buildTimeline = ({ attempt, result, activity }) => {
  const entries = []
  const startLabel = startLabelFor(attempt)

  entries.push({
    id: 'attempt-start',
    kind: 'start',
    severity: 'low',
    title: 'Attempt started',
    detail: `${attempt.test} · ${
      attempt.status === 'Expired'
        ? 'assessment window opened'
        : 'fullscreen & integrity monitoring active'
    }`,
    time: startLabel || 'Session start',
    action: `Attempt ${attempt.attempt || 1}`,
  })

  const signals = []

  if (result && Array.isArray(result.events) && result.events.length) {
    result.events.forEach((event, index) => {
      const kind =
        event.type === 'visibility'
          ? 'visibility'
          : event.type === 'fullscreen'
            ? 'fullscreen'
            : event.type === 'clipboard'
              ? 'clipboard'
              : 'info'
      const copy = {
        visibility: {
          title: 'Tab / window change',
          detail: `Document visibility changed — ${event.label || 'focus left the exam window'}`,
          severity: 'high',
          action: 'Warning issued',
        },
        fullscreen: {
          title: 'Fullscreen exited',
          detail: `Left fullscreen mode — ${event.label || 'monitor signal'}`,
          severity: 'high',
          action: 'Warning issued',
        },
        clipboard: {
          title: 'Paste attempted',
          detail: `Clipboard paste blocked — ${event.label || 'clipboard signal'}`,
          severity: 'medium',
          action: 'Attempt blocked',
        },
        info: {
          title: event.label || 'Integrity signal',
          detail: 'Browser policy event captured during the attempt.',
          severity: 'low',
          action: 'Recorded',
        },
      }[kind]
      signals.push({
        id: event.id || `live-event-${index}`,
        kind,
        severity: copy.severity,
        title: copy.title,
        detail: copy.detail,
        time: event.time || '',
        action: copy.action,
      })
    })
  }

  if (!signals.length && Array.isArray(activity) && activity.length) {
    activity
      .filter(
        (entry) =>
          entry.type === 'integrity' &&
          entry.testId === attempt.testId &&
          (entry.studentId === attempt.studentId || entry.actor === attempt.student),
      )
      .forEach((entry, index) => {
        const title = entry.title || 'Integrity signal'
        const kind = /fullscreen/i.test(title)
          ? 'fullscreen'
          : /paste|clipboard|copy/i.test(title)
            ? 'clipboard'
            : 'visibility'
        signals.push({
          id: entry.id || `activity-${index}`,
          kind,
          severity: kind === 'clipboard' ? 'medium' : 'high',
          title,
          detail: entry.detail || 'Browser policy event captured during the attempt.',
          time: entry.createdAt
            ? new Date(entry.createdAt).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              })
            : '',
          action: 'Recorded',
        })
      })
  }

  if (!result && Array.isArray(integrityEvents) && integrityEvents.length) {
    integrityEvents
      .filter((event) => event.attempt === attempt.id)
      .forEach((event) => {
        const kind = /tab|window/i.test(event.event)
          ? 'visibility'
          : /fullscreen/i.test(event.event)
            ? 'fullscreen'
            : /paste/i.test(event.event)
              ? 'clipboard'
              : 'policy'
        signals.push({
          id: event.id,
          kind,
          severity: event.severity || 'medium',
          title: event.event,
          detail: event.detail,
          time: event.time || '',
          action: event.action,
        })
      })
  }

  if (result) {
    const reason = String(result.reason || '')
    if (result.auto) {
      const timedOut = /time/i.test(reason)
      signals.push({
        id: 'auto-submit',
        kind: timedOut ? 'timer' : 'policy',
        severity: timedOut ? 'medium' : 'critical',
        title: timedOut ? 'Time limit reached' : 'Policy auto-submission',
        detail:
          reason ||
          (timedOut
            ? 'Server timer reached zero; answers were submitted automatically.'
            : 'Policy threshold exceeded; attempt auto-submitted.'),
        time: '',
        action: 'Auto-submitted',
      })
    }
    if (result.practical) {
      const completed = Array.isArray(result.practical.completedTasks)
        ? result.practical.completedTasks.length
        : 0
      signals.push({
        id: 'practical-submission',
        kind: 'info',
        severity: 'low',
        title: 'Practical submission captured',
        detail: `${completed} task${completed === 1 ? '' : 's'} marked complete · ${
          result.practical.commandLog?.trim() ? 'command log attached' : 'no command log'
        }`,
        time: '',
        action: 'Faculty evaluation',
      })
    }
  }

  entries.push(...signals)
  entries.push({
    id: 'attempt-submit',
    kind: 'submit',
    severity: attempt.status === 'Flagged' ? 'high' : 'low',
    title:
      attempt.status === 'Expired'
        ? 'Attempt expired'
        : attempt.status === 'Flagged'
          ? 'Attempt submitted & flagged'
          : 'Attempt submitted',
    detail: `${attempt.submissionType} · Time taken ${attemptDurationLabel(attempt)} · ${attempt.score}/${attempt.total} marks recorded${
      attempt.status === 'Expired' ? ' · no answers evaluated' : ''
    }`,
    time: attempt.submittedAt || '',
    action: attempt.status || 'Submitted',
  })

  return entries
}

const timelineIcon = (kind) => {
  if (kind === 'start') return Play
  if (kind === 'visibility') return ToggleLeft
  if (kind === 'fullscreen') return Monitor
  if (kind === 'clipboard') return Clipboard
  if (kind === 'policy') return ShieldAlert
  if (kind === 'timer') return Timer
  if (kind === 'submit') return Send
  if (kind === 'info') return Info
  return AlertTriangle
}

function QuestionCard({ question }) {
  const givenList = toIndexList(question.given)
  const correctList = Array.isArray(question.correctAnswer) ? question.correctAnswer : []
  const status = question.correct ? 'correct' : question.answered ? 'incorrect' : 'unanswered'
  const statusLabel = status === 'correct' ? 'Correct' : status === 'incorrect' ? 'Incorrect' : 'Unanswered'
  const earnedLabel =
    question.earned > 0
      ? `+${formatMark(question.earned)}`
      : question.earned < 0
        ? `−${formatMark(Math.abs(question.earned))}`
        : '0'
  const responseText =
    typeof question.given === 'string'
      ? question.given
      : Array.isArray(question.given)
        ? question.given.join(', ')
        : ''

  return (
    <article className={`atr-question atr-question--${status}`}>
      <header className="atr-question__head">
        <span className="atr-question__index">Q{String(question.number).padStart(2, '0')}</span>
        <div className="atr-question__tags">
          <span className="atr-tag">{question.type}</span>
          {question.topic && <span className="atr-tag atr-tag--topic">{question.topic}</span>}
        </div>
        <div className="atr-question__result">
          <span className={`atr-outcome atr-outcome--${status}`}>
            {status === 'correct' ? (
              <Check size={12} />
            ) : status === 'incorrect' ? (
              <XCircle size={12} />
            ) : (
              <MinusCircle size={12} />
            )}
            {statusLabel}
          </span>
          <span className="atr-question__marks">
            <strong>{earnedLabel}</strong>
            <small>/ {formatMark(question.marks)} marks</small>
          </span>
        </div>
      </header>

      <h5 className="atr-question__text">{question.text}</h5>

      <div className="atr-question__meta">
        <span>
          <Timer size={12} /> {formatSpent(question.timeSpent)} spent
        </span>
        <span>
          <RotateCcw size={12} /> {question.answerChanges} answer change
          {question.answerChanges === 1 ? '' : 's'}
        </span>
        {question.views > 0 && (
          <span>
            <Gauge size={12} /> {question.views} view{question.views === 1 ? '' : 's'}
          </span>
        )}
      </div>

      {question.textQuestion ? (
        <div className="atr-short">
          <div className={`atr-short__box atr-short__box--response ${question.answered ? '' : 'is-empty'}`}>
            <span className="atr-short__label">
              <PenLine size={12} /> Student response
            </span>
            {question.answered ? (
              <p className="atr-pre">{responseText}</p>
            ) : (
              <p className="atr-empty-copy">No answer submitted for this question.</p>
            )}
            <small>
              {formatMark(question.earned)} of {formatMark(question.marks)} marks awarded
            </small>
          </div>
          <div className="atr-short__box atr-short__box--guide">
            <span className="atr-short__label">
              <BadgeCheck size={12} /> Marking guide
            </span>
            <p className="atr-pre">
              {question.explanation ||
                (question.answered
                  ? 'Auto-marked because a written response was submitted. Faculty can moderate this mark during review.'
                  : 'No response was recorded, so no marking guide is applied.')}
            </p>
            <small>
              {question.correct
                ? 'Response met the expected rubric.'
                : question.answered
                  ? 'Response did not meet the rubric.'
                  : 'Not attempted.'}
            </small>
          </div>
        </div>
      ) : (
        <div className="atr-options">
          {question.options.map((option, optionIndex) => {
            const isCorrectOption = correctList.includes(optionIndex)
            const isSelected = givenList.includes(optionIndex)
            const className = [
              'atr-option',
              isCorrectOption ? 'is-correct' : '',
              isSelected ? 'is-selected' : '',
              isSelected && !isCorrectOption ? 'is-wrong' : '',
            ]
              .filter(Boolean)
              .join(' ')
            return (
              <div className={className} key={`${question.id}-${optionIndex}`}>
                <span className="atr-option__letter">{LETTERS[optionIndex] || optionIndex + 1}</span>
                <span className="atr-option__text">{option}</span>
                <span className="atr-option__flags">
                  {isCorrectOption && (
                    <span className="atr-flag atr-flag--answer">
                      <BadgeCheck size={11} /> Correct
                    </span>
                  )}
                  {isSelected && (
                    <span className={`atr-flag atr-flag--student ${isCorrectOption ? 'is-right' : 'is-wrong'}`}>
                      {isCorrectOption ? <Check size={11} /> : <XCircle size={11} />} Student answer
                    </span>
                  )}
                </span>
              </div>
            )
          })}
        </div>
      )}

      {!question.textQuestion && question.explanation && (
        <div className="atr-explanation">
          <Lightbulb size={14} />
          <div>
            <strong>Why this is correct</strong>
            <p>{question.explanation}</p>
          </div>
        </div>
      )}
    </article>
  )
}

const formatDecisionTime = (value) => {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  try {
    return new Intl.DateTimeFormat('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date)
  } catch {
    return date.toLocaleString()
  }
}

function AttemptDecisionPanel({ attempt, test }) {
  const { session, submissions, toast, logActivity, addStudentNotification } = useApp()
  const store = useAttemptDecisions()
  const [releaseNote, setReleaseNote] = useState('')
  const [reattemptNote, setReattemptNote] = useState('')
  const [commentText, setCommentText] = useState('')
  const [commentVisibility, setCommentVisibility] = useState('internal')

  useEffect(() => {
    setReleaseNote('')
    setReattemptNote('')
    setCommentText('')
    setCommentVisibility('internal')
  }, [attempt?.id])

  if (!attempt) return null

  const release = resolveAttemptRelease(attempt, test, store)
  const entry = getAttemptRecord(attempt.id, store)
  const comments = entry?.comments || []
  const sortedComments = [...comments].sort(
    (left, right) => new Date(right.createdAt || 0).getTime() - new Date(left.createdAt || 0).getTime(),
  )
  const reattemptSummary = getReattemptSummary(attempt.studentId, attempt.testId, store)
  const pendingReattempt = reattemptSummary.pending
  const nextAttemptNumber = nextAttemptNumberFor(attempt.studentId, attempt.testId, {
    submissions,
    results: seedResults,
  })
  const actor = session?.name || 'Administrator'
  const studentId = attempt.studentId
  const testId = attempt.testId
  const testTitle = test?.title || attempt.test || testId
  const firstName = String(attempt.student || 'this student').split(' ')[0]
  const manual = release.source === 'manual'
  const releaseTone =
    release.status === 'released' ? 'released' : release.status === 'withheld' ? 'withheld' : 'pending'
  const releaseHeadline =
    release.status === 'released'
      ? 'Released to student'
      : release.status === 'withheld'
        ? 'Withheld from student'
        : 'Not yet released'
  const releaseSourceLabel =
    release.source === 'manual'
      ? 'Manual decision'
      : release.source === 'test'
        ? 'Test-level release'
        : release.source === 'pending'
          ? 'Needs individual decision'
          : release.source === 'policy'
            ? 'Test policy'
            : 'Not available'

  const notifyStudent = (payload) => {
    if (!studentId) return
    addStudentNotification({
      ...payload,
      studentIds: [studentId],
      testId,
      testTitle,
      actor,
    })
  }

  const decideRelease = (status) => {
    const note = releaseNote.trim()
    const record = setAttemptReleaseDecision(attempt, {
      status,
      note,
      actor,
      role: 'admin',
    })
    if (!record) return
    const released = status === 'released'
    setReleaseNote('')
    toast(
      released ? 'Marks released' : 'Marks withheld',
      released ? 'success' : 'info',
      `${attempt.student} · ${attempt.test}${note ? ` · ${note}` : ''}`,
    )
    logActivity({
      type: 'update',
      title: released
        ? `Marks released for ${attempt.student}`
        : `Marks withheld for ${attempt.student}`,
      detail: `${attempt.test} · Attempt ${attempt.attempt || 1} (${attempt.id})${note ? ` · ${note}` : ''}`,
      audience: 'admin',
      role: 'admin',
      actor,
      testId,
      studentId,
    })
    notifyStudent({
      title: released ? 'Marks released' : 'Marks withheld',
      body: released
        ? `Faculty released your marks for ${attempt.test}. Open the test status page to view your result.${note ? ` Note: ${note}` : ''}`
        : `Your marks for ${attempt.test} are withheld pending faculty review.${note ? ` Note: ${note}` : ''}`,
      type: released ? 'result' : 'warning',
    })
  }

  const resetRelease = () => {
    clearAttemptReleaseDecision(attempt.id)
    setReleaseNote('')
    toast('Release decision cleared', 'info', `${attempt.student} · release now follows the test policy.`)
    logActivity({
      type: 'update',
      title: `Release decision reset for ${attempt.student}`,
      detail: `${attempt.test} · Attempt ${attempt.attempt || 1} (${attempt.id}) now follows the test release policy`,
      audience: 'admin',
      role: 'admin',
      actor,
      testId,
      studentId,
    })
    notifyStudent({
      title: 'Result visibility updated',
      body: `The individual result release decision for ${attempt.test} was reset. Marks now follow the test release policy.`,
      type: 'result',
    })
  }

  const grantReattempt = () => {
    if (!studentId || !testId) {
      toast('Reattempt unavailable', 'warning', 'This attempt is missing a student or test reference.')
      return
    }
    const note = reattemptNote.trim()
    const { grant, created } = grantAttemptReattempt(attempt, { note, actor, role: 'admin' })
    if (!grant) {
      toast('Reattempt unavailable', 'warning', 'This attempt is missing a student or test reference.')
      return
    }
    if (!created) {
      toast(
        'Reattempt already pending',
        'info',
        `${attempt.student} already has a reattempt ready for ${attempt.test}.`,
      )
      return
    }
    setReattemptNote('')
    toast(
      'Reattempt granted',
      'success',
      `${attempt.student} can now start attempt ${nextAttemptNumber} of ${attempt.test}.`,
    )
    logActivity({
      type: 'update',
      title: `Reattempt granted to ${attempt.student}`,
      detail: `${attempt.test} · Attempt ${nextAttemptNumber} unlocked${note ? ` · ${note}` : ''}`,
      audience: 'admin',
      role: 'admin',
      actor,
      testId,
      studentId,
    })
    notifyStudent({
      title: 'Reattempt granted',
      body: `Faculty granted you a reattempt for ${attempt.test}. Start attempt ${nextAttemptNumber} from My tests or your dashboard when you are ready.${note ? ` Note: ${note}` : ''}`,
      type: 'attempt',
    })
  }

  const revokeReattempt = (grant) => {
    if (!grant?.id) return
    const revoked = revokeAttemptReattempt(studentId, testId, grant.id, { actor, role: 'admin' })
    if (!revoked) return
    toast('Reattempt revoked', 'info', `${attempt.student} no longer has a pending reattempt for ${attempt.test}.`)
    logActivity({
      type: 'update',
      title: `Reattempt revoked for ${attempt.student}`,
      detail: `${attempt.test} · Pending reattempt withdrawn`,
      audience: 'admin',
      role: 'admin',
      actor,
      testId,
      studentId,
    })
    notifyStudent({
      title: 'Reattempt withdrawn',
      body: `Faculty withdrew the pending reattempt for ${attempt.test}. Contact faculty if you have questions.`,
      type: 'warning',
    })
  }

  const submitComment = () => {
    const text = commentText.trim()
    if (!text) {
      toast('Comment is empty', 'warning', 'Write a note before adding it to the review.')
      return
    }
    const comment = addAttemptComment(attempt, {
      text,
      visibility: commentVisibility,
      author: actor,
      authorRole: 'admin',
    })
    if (!comment) return
    setCommentText('')
    const shared = comment.visibility === 'student'
    toast(
      shared ? 'Comment shared with student' : 'Internal comment saved',
      'success',
      `${attempt.student} · ${attempt.test}`,
    )
    logActivity({
      type: 'update',
      title: shared
        ? `Feedback shared with ${attempt.student}`
        : `Internal note added for ${attempt.student}`,
      detail: `${attempt.test} · ${text.length > 140 ? `${text.slice(0, 137)}…` : text}`,
      audience: 'admin',
      role: 'admin',
      actor,
      testId,
      studentId,
    })
    if (shared) {
      notifyStudent({
        title: 'New faculty feedback',
        body: `Faculty added feedback for ${attempt.test}: “${text}”`,
        type: 'feedback',
      })
    }
  }

  const removeComment = (comment) => {
    if (!comment?.id) return
    if (!deleteAttemptComment(attempt.id, comment.id)) return
    toast('Comment deleted', 'info', 'The comment was removed from this review.')
  }

  return (
    <section className="atr-decision" aria-label="Admin decision panel">
      <div className="atr-decision__intro">
        <span className="atr-kicker">
          <ShieldCheck size={13} /> Admin decision
        </span>
        <h4>Decide what {firstName} can see and do next</h4>
        <p>
          Release or withhold marks, unlock a reattempt and leave feedback. These decisions apply to
          this student and this attempt only, and every action is recorded in the audit trail.
        </p>
      </div>

      <div className="atr-decision__grid">
        <article className={`atr-decision__card atr-decision__card--${releaseTone}`}>
          <header className="atr-decision__card-head">
            <span className="atr-decision__icon">
              <BadgeCheck size={16} />
            </span>
            <div>
              <strong>Marks release</strong>
              <small>Control whether this result is visible to the student</small>
            </div>
          </header>

          <div className="atr-decision__status">
            <span className={`atr-decision__chip is-${releaseTone}`}>
              {release.status === 'released' ? (
                <CheckCircle2 size={12} />
              ) : release.status === 'withheld' ? (
                <ShieldAlert size={12} />
              ) : (
                <Clock3 size={12} />
              )}
              {releaseHeadline}
            </span>
            <small>{releaseSourceLabel}</small>
          </div>

          <dl className="atr-decision__facts">
            <div>
              <dt>Release policy</dt>
              <dd>{release.policy || 'Immediately after submission'}</dd>
            </div>
            {manual && (
              <div>
                <dt>Decided by</dt>
                <dd>
                  {release.actor || 'Administrator'}
                  {release.at ? ` · ${formatDecisionTime(release.at)}` : ''}
                </dd>
              </div>
            )}
            {release.status === 'released' && release.source === 'policy' && (
              <div>
                <dt>Released</dt>
                <dd>Automatically under the test policy</dd>
              </div>
            )}
            {release.status === 'released' && release.source === 'test' && release.at && (
              <div>
                <dt>Test-level release</dt>
                <dd>
                  {release.actor || 'Administrator'} · {formatDecisionTime(release.at)}
                </dd>
              </div>
            )}
          </dl>

          {manual && release.note && <blockquote className="atr-decision__quote">{release.note}</blockquote>}
          {!manual && release.reason && <p className="atr-decision__copy">{release.reason}</p>}

          <label className="atr-decision__field">
            <span>
              Decision note <em>optional · included in the student notification</em>
            </span>
            <textarea
              rows={2}
              value={releaseNote}
              onChange={(event) => setReleaseNote(event.target.value)}
              placeholder="e.g. Marks verified after manual moderation."
            />
          </label>

          <div className="atr-decision__actions">
            <button
              type="button"
              className="btn btn--primary btn--sm"
              onClick={() => decideRelease('released')}
              disabled={manual && release.status === 'released'}
            >
              <BadgeCheck size={14} />
              {manual && release.status === 'released' ? 'Marks released' : 'Release marks'}
            </button>
            <button
              type="button"
              className="btn btn--outline btn--sm atr-decision__withhold"
              onClick={() => decideRelease('withheld')}
              disabled={manual && release.status === 'withheld'}
            >
              <ShieldAlert size={14} />
              {manual && release.status === 'withheld' ? 'Marks withheld' : 'Withhold marks'}
            </button>
            {manual && (
              <button type="button" className="atr-decision__link" onClick={resetRelease}>
                <Undo2 size={13} /> Reset to policy
              </button>
            )}
          </div>
        </article>

        <article className="atr-decision__card atr-decision__card--reattempt">
          <header className="atr-decision__card-head">
            <span className="atr-decision__icon">
              <RotateCcw size={16} />
            </span>
            <div>
              <strong>Reattempt</strong>
              <small>Let this student sit the paper again</small>
            </div>
          </header>

          {pendingReattempt ? (
            <div className="atr-decision__grant">
              <div className="atr-decision__grant-head">
                <span className="atr-decision__chip is-released">
                  <CheckCircle2 size={12} /> Reattempt ready
                </span>
                <strong>Attempt #{nextAttemptNumber}</strong>
              </div>
              <p>
                Granted by {pendingReattempt.grantedBy || 'Administrator'} ·{' '}
                {formatDecisionTime(pendingReattempt.grantedAt)}
              </p>
              {pendingReattempt.note && (
                <blockquote className="atr-decision__quote">{pendingReattempt.note}</blockquote>
              )}
              <button
                type="button"
                className="btn btn--outline btn--sm atr-decision__withhold"
                onClick={() => revokeReattempt(pendingReattempt)}
              >
                <XCircle size={14} /> Revoke reattempt
              </button>
            </div>
          ) : (
            <>
              <p className="atr-decision__copy">
                The student will see a <strong>Start reattempt</strong> action on their portal. Their
                next submission will be recorded as attempt #{nextAttemptNumber} and the existing
                result stays visible under the release policy.
              </p>
              <label className="atr-decision__field">
                <span>
                  Note for the student <em>optional · shown with the reattempt</em>
                </span>
                <textarea
                  rows={2}
                  value={reattemptNote}
                  onChange={(event) => setReattemptNote(event.target.value)}
                  placeholder="e.g. Reattempt approved after faculty review."
                />
              </label>
              <div className="atr-decision__actions">
                <button type="button" className="btn btn--primary btn--sm" onClick={grantReattempt}>
                  <RotateCcw size={14} /> Grant reattempt
                </button>
              </div>
            </>
          )}

          {reattemptSummary.grants.length > 0 && (
            <div className="atr-decision__history">
              <span className="atr-decision__history-title">
                Reattempt history · {reattemptSummary.total}
              </span>
              <ul>
                {reattemptSummary.grants.map((grant) => {
                  const state = grant.consumedAt ? 'used' : grant.revokedAt ? 'revoked' : 'pending'
                  return (
                    <li key={grant.id} className={`is-${state}`}>
                      <span className="atr-decision__history-dot" />
                      <div>
                        <strong>
                          {state === 'used'
                            ? 'Used for a new submission'
                            : state === 'revoked'
                              ? 'Revoked before use'
                              : 'Granted · waiting to be started'}
                        </strong>
                        <small>
                          {grant.grantedBy || 'Administrator'} · {formatDecisionTime(grant.grantedAt)}
                          {grant.revokedAt ? ` · revoked ${formatDecisionTime(grant.revokedAt)}` : ''}
                          {grant.consumedAt ? ` · used ${formatDecisionTime(grant.consumedAt)}` : ''}
                        </small>
                        {grant.note && <p>{grant.note}</p>}
                      </div>
                    </li>
                  )
                })}
              </ul>
            </div>
          )}
        </article>
      </div>

      <article className="atr-decision__card atr-decision__comments">
        <header className="atr-decision__card-head">
          <span className="atr-decision__icon">
            <MessageSquare size={16} />
          </span>
          <div>
            <strong>Admin comments</strong>
            <small>Internal notes stay private; shared comments appear on the student portal</small>
          </div>
          <span className="atr-decision__count">
            {comments.length} comment{comments.length === 1 ? '' : 's'}
          </span>
        </header>

        <div className="atr-decision__composer">
          <textarea
            rows={2}
            value={commentText}
            onChange={(event) => setCommentText(event.target.value)}
            placeholder="Write a note about this attempt — moderation context, feedback or next steps…"
            aria-label="Comment for this attempt"
          />
          <div className="atr-decision__composer-foot">
            <div className="atr-decision__visibility" role="group" aria-label="Comment visibility">
              <button
                type="button"
                className={commentVisibility === 'internal' ? 'is-active' : ''}
                aria-pressed={commentVisibility === 'internal'}
                onClick={() => setCommentVisibility('internal')}
              >
                <Lock size={12} /> Internal note
              </button>
              <button
                type="button"
                className={commentVisibility === 'student' ? 'is-active' : ''}
                aria-pressed={commentVisibility === 'student'}
                onClick={() => setCommentVisibility('student')}
              >
                <Eye size={12} /> Share with student
              </button>
            </div>
            <button
              type="button"
              className="btn btn--primary btn--sm"
              onClick={submitComment}
              disabled={!commentText.trim()}
            >
              <Send size={13} /> Add comment
            </button>
          </div>
        </div>

        {sortedComments.length ? (
          <ul className="atr-decision__comments-list">
            {sortedComments.map((comment) => {
              const shared = comment.visibility === 'student'
              return (
                <li key={comment.id} className={shared ? 'is-shared' : 'is-internal'}>
                  <div className="atr-decision__comment-head">
                    <span className="atr-decision__comment-avatar">
                      {String(comment.author || 'A').slice(0, 1).toUpperCase()}
                    </span>
                    <div className="atr-decision__comment-author">
                      <strong>
                        {comment.author || 'Administrator'}{' '}
                        <small>{comment.authorRole === 'admin' ? 'Faculty' : comment.authorRole || ''}</small>
                      </strong>
                      <time>{formatDecisionTime(comment.createdAt)}</time>
                    </div>
                    <span className={`atr-decision__chip ${shared ? 'is-released' : 'is-muted'}`}>
                      {shared ? <Eye size={11} /> : <Lock size={11} />}
                      {shared ? 'Shared with student' : 'Internal only'}
                    </span>
                    <button
                      type="button"
                      className="atr-decision__delete"
                      onClick={() => removeComment(comment)}
                      aria-label={`Delete comment by ${comment.author || 'Administrator'}`}
                      title="Delete comment"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <p>{comment.text}</p>
                </li>
              )
            })}
          </ul>
        ) : (
          <p className="atr-decision__empty">
            <MessageSquare size={14} /> No comments yet. Add an internal note for faculty or share
            feedback with the student.
          </p>
        )}
      </article>
    </section>
  )
}

export default function AttemptReviewDrawer({ attempt, onClose, onBack, backLabel = 'Summary' }) {
  const { questions, tests, activity } = useApp()
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    setFilter('all')
  }, [attempt?.id])

  const review = useMemo(() => {
    if (!attempt) return null
    const bank = Array.isArray(questions) ? questions : []
    const test = tests.find((item) => item.id === attempt.testId) || null
    const practical = attempt.practical || attempt.result?.practical || null
    const isPractical =
      Boolean(practical) ||
      attempt.result?.mode === 'practical' ||
      attempt.mode === 'practical' ||
      attempt.status === 'Awaiting evaluation'

    if (isPractical) {
      const configuredTasks = (test?.questionIds || [])
        .map((id) => bank.find((item) => item.id === id))
        .filter(Boolean)
        .map((item, position) => ({
          id: item.id,
          title: item.topic || `Task ${position + 1}`,
          brief: item.text,
          deliverable: item.explanation || 'Written findings and evidence',
          marks: item.marks,
        }))
      const configuredBrief = configuredTasks.length
        ? {
            scenario: test?.title || attempt.test || 'Practical assessment',
            briefing: test?.instructions || '',
            tasks: configuredTasks,
          }
        : null
      const brief = practicalTasks[attempt.testId] || configuredBrief
      const completedTasks = Array.isArray(practical?.completedTasks)
        ? practical.completedTasks
        : []
      const completedSet = new Set(completedTasks)
      const taskTotal = brief?.tasks?.length || Number(attempt.result?.totalQuestions) || 0
      return {
        mode: 'practical',
        source: 'live',
        paper: [],
        counts: { correct: 0, incorrect: 0, unanswered: 0 },
        practical: {
          brief,
          details: practical,
          completedSet,
          completedCount: completedTasks.length,
          taskTotal,
        },
      }
    }

    const livePaper = normaliseLivePaper(attempt.result, bank)
    const seeded = !livePaper.length
    const paper = seeded ? buildSeededPaper(attempt, bank, test) : livePaper
    return {
      mode: 'mcq',
      source: seeded ? 'seeded' : 'live',
      paper,
      counts: {
        correct: paper.filter((question) => question.correct).length,
        incorrect: paper.filter((question) => !question.correct && question.answered).length,
        unanswered: paper.filter((question) => !question.answered).length,
      },
    }
  }, [attempt, questions, tests])

  const integrity = useMemo(() => {
    if (!attempt) return null
    const test = tests.find((item) => item.id === attempt.testId) || null
    const counts = {
      tabSwitches: Number(attempt.integrity?.tabSwitches) || 0,
      fullscreenExits: Number(attempt.integrity?.fullscreenExits) || 0,
      pasteAttempts: Number(attempt.integrity?.pasteAttempts) || 0,
      warnings: Number(attempt.integrity?.warnings) || 0,
    }
    const signals = totalIntegritySignals(counts)
    const testTabLimit = Number(test?.tabLimit)
    const testFullscreenLimit = Number(test?.fullscreenLimit)
    const exceededLimits =
      (Number.isFinite(testTabLimit) && testTabLimit >= 0 && counts.tabSwitches > testTabLimit) ||
      (Number.isFinite(testFullscreenLimit) &&
        testFullscreenLimit >= 0 &&
        counts.fullscreenExits > testFullscreenLimit)

    let verdict
    if (attempt.status === 'Expired') {
      verdict = {
        tone: 'watch',
        badge: 'Expired attempt',
        title: 'The assessment window closed before submission',
        copy: 'No answers were evaluated for this attempt. Integrity monitoring stayed active until the window closed.',
      }
    } else if (attempt.status === 'Flagged' || exceededLimits || counts.warnings >= 3) {
      verdict = {
        tone: 'flag',
        badge: 'Review recommended',
        title: 'Integrity signals need a human review',
        copy: 'Browser policy signals were recorded during this attempt. Review the answer sheet and timeline together before any academic decision.',
      }
    } else if (signals > 0) {
      verdict = {
        tone: 'watch',
        badge: 'Minor signals',
        title: 'Minor integrity signals recorded',
        copy: 'Small browser policy signals were logged. They are advisory context and did not change the recorded score.',
      }
    } else {
      verdict = {
        tone: 'clean',
        badge: 'Clean record',
        title: 'No integrity signals recorded',
        copy: 'Fullscreen, tab-focus and clipboard monitoring stayed within policy for the whole attempt.',
      }
    }

    const policyParts = []
    if (Number.isFinite(testTabLimit)) {
      policyParts.push(`${testTabLimit} tab change${testTabLimit === 1 ? '' : 's'} allowed`)
    }
    if (Number.isFinite(testFullscreenLimit)) {
      policyParts.push(`${testFullscreenLimit} fullscreen exit${testFullscreenLimit === 1 ? '' : 's'} allowed`)
    }
    if (test?.integrityAction) policyParts.push(test.integrityAction)

    const timeline = buildTimeline({ attempt, result: attempt.result || null, activity })
    return {
      counts,
      signals,
      verdict,
      policyLine: policyParts.length ? policyParts.join(' · ') : '',
      timeline,
    }
  }, [attempt, tests, activity])

  const filteredPaper = useMemo(() => {
    if (!review || review.mode !== 'mcq') return []
    if (filter === 'correct') return review.paper.filter((question) => question.correct)
    if (filter === 'incorrect') {
      return review.paper.filter((question) => !question.correct && question.answered)
    }
    if (filter === 'unanswered') return review.paper.filter((question) => !question.answered)
    return review.paper
  }, [filter, review])

  if (!attempt || !review || !integrity) {
    return (
      <Drawer open={false} onClose={onClose} title="Full test review" width="920px">
        {null}
      </Drawer>
    )
  }

  const isPractical = review.mode === 'practical'
  const percent = clampPercent(attempt.percent)
  const awaiting = String(attempt.status || '').toLowerCase().includes('awaiting')
  const ringTone = isPractical || awaiting ? 'brass' : attempt.pass ? 'pine' : 'clay'
  const ringLabel = isPractical || awaiting ? 'Pending' : attempt.status === 'Expired' ? 'Expired' : attempt.pass ? 'Passed' : 'Failed'
  const answeredCount = review.counts.correct + review.counts.incorrect
  const accuracy = answeredCount
    ? Math.round((review.counts.correct / answeredCount) * 100)
    : 0
  const filterOptions = [
    { id: 'all', label: 'All', count: review.paper.length },
    { id: 'correct', label: 'Correct', count: review.counts.correct },
    { id: 'incorrect', label: 'Incorrect', count: review.counts.incorrect },
    { id: 'unanswered', label: 'Unanswered', count: review.counts.unanswered },
  ]
  const emptyCopy =
    {
      correct: {
        title: 'No correct answers in this view',
        copy: 'Review the incorrect and unanswered questions to see where marks were lost.',
      },
      incorrect: {
        title: 'No incorrect answers',
        copy: 'Every answered question on this paper was marked correct.',
      },
      unanswered: {
        title: 'No unanswered questions',
        copy: 'This student attempted every question on the paper.',
      },
    }[filter] || {
      title: 'No questions to display',
      copy: 'This paper has no question detail available.',
    }
  const practical = review.practical
  const integrityCounts = integrity.counts
  const verdict = integrity.verdict

  return (
    <Drawer
      open={Boolean(attempt)}
      onClose={onClose}
      title="Full test review"
      subtitle={`${attempt.id} · ${attempt.test}`}
      width="920px"
      footer={
        <div className="atr-foot">
          <span className="atr-foot__note">
            <Lock size={13} /> Review &amp; decision log · Every action is recorded for audit
          </span>
          <div className="atr-foot__actions">
            {onBack && (
              <button type="button" className="btn btn--outline btn--sm" onClick={onBack}>
                <ArrowLeft size={14} /> {backLabel}
              </button>
            )}
            <button type="button" className="btn btn--primary btn--sm" onClick={onClose}>
              Close review
            </button>
          </div>
        </div>
      }
    >
      <div className="atr">
        <section className={`atr-hero atr-hero--${ringTone}`}>
          <span className="atr-hero__glow" aria-hidden="true" />
          <div className="atr-hero__top">
            <div className="atr-hero__identity">
              <Avatar
                name={attempt.student}
                initials={attempt.initials}
                color={attempt.color || '#c63c28'}
                size="lg"
              />
              <div className="atr-hero__copy">
                <span className="atr-eyebrow">
                  Attempt {attempt.attempt || 1} <i /> {attempt.studentId || 'Student record'}
                </span>
                <h3>{attempt.student}</h3>
                <p className="atr-hero__paper">{attempt.test}</p>
                <div className="atr-hero__chips">
                  <StatusBadge status={attempt.status} />
                  {attempt.live ? (
                    <span className="atr-chip atr-chip--live">
                      <i className="atr-live-dot" /> Live capture
                    </span>
                  ) : (
                    <span className="atr-chip">
                      <Info size={11} /> Demo record
                    </span>
                  )}
                  <span className="atr-chip">
                    <Layers3 size={11} /> {attempt.batch}
                  </span>
                  <span className="atr-chip">
                    <Clock3 size={11} /> {attempt.submittedAt}
                  </span>
                  <span className="atr-chip">
                    <Timer size={11} /> Time taken {attemptDurationLabel(attempt)}
                  </span>
                  <span className="atr-chip">
                    <FileText size={11} /> {attempt.submissionType}
                  </span>
                </div>
              </div>
            </div>

            <div className="atr-score">
              <div
                className="atr-score__ring"
                style={{ '--atr-ring-value': `${isPractical ? 0 : percent}%` }}
              >
                <div>
                  <strong>{isPractical ? '—' : `${percent}%`}</strong>
                  <span>{ringLabel}</span>
                </div>
              </div>
              <div className="atr-score__copy">
                <span>Recorded score</span>
                <strong>
                  {isPractical ? '—' : formatMark(attempt.score)}
                  <small> / {formatMark(attempt.total)}</small>
                </strong>
                <em>Time taken {attemptDurationLabel(attempt)}</em>
              </div>
            </div>
          </div>
        </section>

        {isPractical ? (
          <div className="atr-stats atr-stats--practical">
            <div className="atr-stat atr-stat--pine">
              <span>
                <ClipboardList size={14} /> Tasks completed
              </span>
              <strong>
                {practical.completedCount}
                <small> / {practical.taskTotal || '—'}</small>
              </strong>
              <em>Marked done by the student</em>
            </div>
            <div className="atr-stat atr-stat--brass">
              <span>
                <PenLine size={14} /> Findings & notes
              </span>
              <strong className="atr-stat__word">
                {practical.details?.notes?.trim() ? 'Attached' : 'Empty'}
              </strong>
              <em>Written response captured</em>
            </div>
            <div className="atr-stat atr-stat--ink">
              <span>
                <Clipboard size={14} /> Command log
              </span>
              <strong className="atr-stat__word">
                {practical.details?.commandLog?.trim() ? 'Attached' : 'Empty'}
              </strong>
              <em>Evidence of commands used</em>
            </div>
            <div className="atr-stat atr-stat--clay">
              <span>
                <ShieldCheck size={14} /> Integrity signals
              </span>
              <strong>{integrity.signals}</strong>
              <em>{verdict.badge}</em>
            </div>
          </div>
        ) : (
          <div className="atr-stats">
            <div className="atr-stat atr-stat--correct">
              <span>
                <CheckCircle2 size={14} /> Correct
              </span>
              <strong>{review.counts.correct}</strong>
              <em>of {review.paper.length} questions</em>
            </div>
            <div className="atr-stat atr-stat--incorrect">
              <span>
                <XCircle size={14} /> Incorrect
              </span>
              <strong>{review.counts.incorrect}</strong>
              <em>Answered, not correct</em>
            </div>
            <div className="atr-stat atr-stat--blank">
              <span>
                <MinusCircle size={14} /> Unanswered
              </span>
              <strong>{review.counts.unanswered}</strong>
              <em>Left blank</em>
            </div>
            <div className="atr-stat atr-stat--accuracy">
              <span>
                <Gauge size={14} /> Accuracy
              </span>
              <strong>{accuracy}%</strong>
              <em>
                {review.counts.correct} of {answeredCount} answered
              </em>
            </div>
          </div>
        )}

        <AttemptDecisionPanel
          attempt={attempt}
          test={tests.find((item) => item.id === attempt.testId) || null}
        />

        {isPractical ? (
          <section className="atr-paper atr-practical">
            <div className="atr-paper__head">
              <div>
                <span className="atr-kicker">
                  <ClipboardList size={13} /> Practical submission review
                </span>
                <h4>Tasks, evidence &amp; evaluation notes</h4>
              </div>
              <span className="atr-outcome atr-outcome--pending">
                <Clock3 size={12} /> Awaiting faculty marks
              </span>
            </div>

            {practical.details?.scenario && (
              <div className="atr-practical__scenario">
                <span>Scenario</span>
                <p>{practical.details.scenario}</p>
              </div>
            )}

            {practical.brief?.tasks?.length ? (
              <div className="atr-practical__tasks">
                {practical.brief.tasks.map((task) => {
                  const done = practical.completedSet.has(task.id)
                  return (
                    <div className={`atr-task ${done ? 'is-done' : ''}`} key={task.id}>
                      <span className="atr-task__check">
                        {done ? <Check size={13} /> : <MinusCircle size={13} />}
                      </span>
                      <div>
                        <strong>{task.title}</strong>
                        <p>{task.brief}</p>
                        <small>
                          {done ? 'Marked complete by student' : 'Not marked complete'} ·{' '}
                          {formatMark(task.marks)} marks · Deliverable: {task.deliverable}
                        </small>
                      </div>
                    </div>
                  )
                })}
              </div>
            ) : (
              <p className="atr-practical__empty">
                Task-level breakdown is not available for this practical submission.
              </p>
            )}

            {practical.details?.notes?.trim() ? (
              <div className="atr-short__box atr-short__box--response">
                <span className="atr-short__label">
                  <PenLine size={12} /> Student findings &amp; notes
                </span>
                <p className="atr-pre">{practical.details.notes}</p>
              </div>
            ) : null}

            {practical.details?.commandLog?.trim() ? (
              <div className="atr-short__box atr-short__box--guide">
                <span className="atr-short__label">
                  <Clipboard size={12} /> Command log
                </span>
                <p className="atr-pre">{practical.details.commandLog}</p>
              </div>
            ) : null}

            {!practical.details && (
              <p className="atr-practical__empty">
                Practical response details appear here once the student submits from the exam engine.
              </p>
            )}
          </section>
        ) : (
          <section className="atr-paper">
            <div className="atr-paper__head">
              <div>
                <span className="atr-kicker">
                  <FileText size={13} /> Complete question paper
                </span>
                <h4>
                  {review.paper.length} question{review.paper.length === 1 ? '' : 's'}
                  <i /> {formatMark(attempt.total)} marks
                  <i /> {review.source === 'live' ? 'Response snapshot captured' : 'Demo answer sheet'}
                </h4>
              </div>
              <div className="atr-filters" role="tablist" aria-label="Filter questions">
                {filterOptions.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    role="tab"
                    aria-selected={filter === option.id}
                    className={filter === option.id ? 'is-active' : ''}
                    onClick={() => setFilter(option.id)}
                  >
                    {option.label}
                    <span>{option.count}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="atr-legend">
              <span>
                <i className="atr-dot atr-dot--correct" /> Correct answer
              </span>
              <span>
                <i className="atr-dot atr-dot--selected" /> Student selection
              </span>
              <span>
                <i className="atr-dot atr-dot--wrong" /> Incorrect selection
              </span>
              {review.source === 'seeded' && (
                <span className="atr-legend__note">
                  <Info size={12} /> Demo record — answer sheet reconstructed from the stored outcome counts.
                </span>
              )}
            </div>

            {filteredPaper.length ? (
              <div className="atr-questions">
                {filteredPaper.map((question) => (
                  <QuestionCard question={question} key={question.id} />
                ))}
              </div>
            ) : (
              <div className="atr-empty">
                <span className="atr-empty__icon">
                  <CheckCircle2 size={22} />
                </span>
                <strong>{review.paper.length ? emptyCopy.title : 'No question detail available'}</strong>
                <p>
                  {review.paper.length
                    ? emptyCopy.copy
                    : 'This attempt has no stored question snapshot and the question bank is empty.'}
                </p>
                {filter !== 'all' && (
                  <button
                    type="button"
                    className="btn btn--outline btn--sm"
                    onClick={() => setFilter('all')}
                  >
                    Show all questions
                  </button>
                )}
              </div>
            )}
          </section>
        )}

        <section className="atr-integrity">
          <div className="atr-integrity__head">
            <div>
              <span className="atr-kicker">
                <ShieldCheck size={13} /> Integrity &amp; attempt timeline
              </span>
              <h4>{verdict.title}</h4>
              <p>{verdict.copy}</p>
            </div>
            <span className={`atr-verdict atr-verdict--${verdict.tone}`}>
              {verdict.tone === 'clean' ? (
                <ShieldCheck size={14} />
              ) : verdict.tone === 'flag' ? (
                <Flag size={14} />
              ) : (
                <AlertTriangle size={14} />
              )}
              {verdict.badge}
            </span>
          </div>

          <div className="atr-integrity__grid">
            <div className={integrityCounts.tabSwitches > 0 ? 'has-signal' : ''}>
              <span>
                <ToggleLeft size={13} /> Tab changes
              </span>
              <strong>{integrityCounts.tabSwitches}</strong>
              <small>Window / focus changes</small>
            </div>
            <div className={integrityCounts.fullscreenExits > 0 ? 'has-signal' : ''}>
              <span>
                <Monitor size={13} /> Fullscreen exits
              </span>
              <strong>{integrityCounts.fullscreenExits}</strong>
              <small>Left fullscreen mode</small>
            </div>
            <div className={integrityCounts.pasteAttempts > 0 ? 'has-signal' : ''}>
              <span>
                <Clipboard size={13} /> Paste attempts
              </span>
              <strong>{integrityCounts.pasteAttempts}</strong>
              <small>Clipboard signals blocked</small>
            </div>
            <div className={integrityCounts.warnings > 0 ? 'has-signal' : ''}>
              <span>
                <ShieldAlert size={13} /> Warnings
              </span>
              <strong>{integrityCounts.warnings}</strong>
              <small>Policy warnings issued</small>
            </div>
          </div>

          {integrity.policyLine && (
            <div className="atr-policy-line">
              <ShieldCheck size={13} />
              <span>
                <strong>Attempt policy</strong> {integrity.policyLine}
              </span>
            </div>
          )}

          <div className="atr-timeline-wrap">
            <div className="atr-timeline-head">
              <h5>Chronological timeline</h5>
              <span>
                {integrity.timeline.length} event{integrity.timeline.length === 1 ? '' : 's'}
              </span>
            </div>
            <ol className="atr-timeline">
              {integrity.timeline.map((event, index) => {
                const Icon = timelineIcon(event.kind)
                return (
                  <li
                    className={`atr-timeline__item atr-timeline__item--${event.kind} is-${event.severity || 'low'}`}
                    key={event.id || `${event.kind}-${index}`}
                  >
                    <span className="atr-timeline__dot">
                      <Icon size={13} />
                    </span>
                    <div className="atr-timeline__body">
                      <div className="atr-timeline__top">
                        <strong>{event.title}</strong>
                        {event.time && <time>{event.time}</time>}
                      </div>
                      {event.detail && <p>{event.detail}</p>}
                      {event.action && (
                        <span className={`atr-timeline__action is-${event.severity || 'low'}`}>
                          {event.action}
                        </span>
                      )}
                    </div>
                  </li>
                )
              })}
            </ol>
          </div>

          <p className="atr-integrity__disclaimer">
            <AlertTriangle size={13} /> Browser signals are policy indicators, not proof of misconduct.
            Review the timeline with the academic office before any decision.
          </p>
        </section>
      </div>
    </Drawer>
  )
}

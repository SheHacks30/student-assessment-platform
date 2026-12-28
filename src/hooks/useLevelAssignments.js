import { useMemo } from 'react'
import { useApp } from '../context/AppContext'
import { results as seedResults } from '../data/mockData'
import {
  getPendingReattempt,
  nextAttemptNumberFor,
} from '../lib/attemptDecisions'
import { levelOrder } from '../lib/levels'
import { useAttemptDecisions } from './useAttemptDecisions'
import { useStudentProgression } from './useStudentProgression'

/**
 * Returns every assessment explicitly assigned to the signed-in student, to
 * their batch/level, or marked for all levels. Visibility follows the admin
 * assignment rather than the test's level label, so a paper scheduled from the
 * admin workspace always reaches the students it was assigned to. Attempt
 * eligibility and level progression remain enforced by the API.
 *
 * Assessments from a level the student has already completed are marked done
 * so a previously passed level never appears as an active or in-progress test.
 */
export function useLevelAssignments() {
  const { studentAssignments, session, submissions } = useApp()
  const decisions = useAttemptDecisions()
  const progression = useStudentProgression()
  const currentOrder = Number(
    progression.currentLevel?.order ||
      levelOrder(session?.title || session?.level || '') ||
      0,
  )

  const assignments = useMemo(() => {
    const studentId = session?.id || ''
    const statusRank = (assignment) => {
      if (assignment.status === 'Completed') return 2
      return levelOrder(assignment.level) === currentOrder ? 0 : 1
    }
    // A submitted paper is done even while the test window is still open.
    // Seeded demo attempts count as submitted for the signed-in student too.
    const submittedTests = new Set(
      [...(submissions || []), ...(seedResults || [])]
        .filter((item) => !studentId || item.studentId === studentId)
        .map((item) => item.testId),
    )
    return studentAssignments
      .filter((assignment) => {
        const order = levelOrder(assignment.level)
        // Future-level papers never appear, even when an administrator
        // assigned one directly. Students see their current and completed
        // levels only.
        return !order || !currentOrder || order <= currentOrder
      })
      .map((assignment) => {
        const order = levelOrder(assignment.level)
        const submitted = submittedTests.has(assignment.testId)
        const pendingReattempt = getPendingReattempt(studentId, assignment.testId, decisions)
        const nextAttemptNumber = nextAttemptNumberFor(studentId, assignment.testId, {
          submissions,
          results: seedResults,
        })
        const reattemptMeta = {
          nextAttemptNumber,
          reattempt: Boolean(pendingReattempt),
          reattemptAvailable: Boolean(pendingReattempt),
          reattemptGrant: pendingReattempt || null,
          reattemptNote: pendingReattempt?.note || '',
        }

        let mapped
        if (!order) {
          mapped = submitted
            ? {
                ...assignment,
                status: 'Completed',
                submitted: true,
                urgent: false,
                starts: 'Submitted for review',
              }
            : assignment
        } else if (currentOrder && order < currentOrder) {
          // Anything below the authorised level is a completed level.
          mapped = {
            ...assignment,
            status: 'Completed',
            completed: true,
            submitted,
            urgent: false,
            starts: 'Level completed',
          }
        } else if (submitted) {
          mapped = {
            ...assignment,
            status: 'Completed',
            completed: false,
            submitted: true,
            urgent: false,
            starts: 'Submitted for review',
          }
        } else {
          mapped = assignment
        }

        const withMeta = { ...mapped, ...reattemptMeta }

        // A pending reattempt unlocks the paper again, even after submission
        // or after the level was previously marked complete.
        if (pendingReattempt) {
          return {
            ...withMeta,
            status: mapped.status === 'Completed' ? 'In progress' : mapped.status,
            completed: false,
            submitted: false,
            urgent: false,
            starts: 'Reattempt granted',
          }
        }
        return withMeta
      })
      .sort(
        (left, right) =>
          statusRank(left) - statusRank(right) ||
          (levelOrder(left.level) || 99) - (levelOrder(right.level) || 99),
      )
  }, [currentOrder, decisions, session?.id, studentAssignments, submissions])

  return {
    ...progression,
    assignments,
    allAssignments: studentAssignments,
  }
}

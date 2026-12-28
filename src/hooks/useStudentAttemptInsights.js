import { useMemo } from 'react'
import { useApp } from '../context/AppContext'
import { results as seedResults } from '../data/mockData'
import {
  collectStudentAttempts,
  getPendingReattempt,
  getReattemptSummary,
  nextAttemptNumberFor,
  resolveAttemptRelease,
} from '../lib/attemptDecisions'
import { useAttemptDecisions } from './useAttemptDecisions'

/**
 * Combines live submissions, seeded demo attempts and admin decisions into a
 * single per-test view for the student portal. Only released results and
 * student-visible comments are exposed to the student-facing surfaces.
 */
export function useStudentAttemptInsights() {
  const { session, submissions, tests } = useApp()
  const decisions = useAttemptDecisions()
  const studentId = session?.id || ''

  return useMemo(() => {
    const attempts = collectStudentAttempts({
      studentId,
      submissions,
      results: seedResults,
    })
    const cache = new Map()

    const getTestSummary = (testId) => {
      if (!testId) return null
      if (cache.has(testId)) return cache.get(testId)

      const test = tests.find((item) => item.id === testId) || null
      const testAttempts = attempts.filter((attempt) => attempt.testId === testId)
      const latestAttempt = testAttempts[0] || null
      const release = latestAttempt
        ? resolveAttemptRelease(latestAttempt, test, decisions)
        : null

      const comments = []
      const allComments = []
      testAttempts.forEach((attempt) => {
        const stored = decisions.attempts?.[attempt.id]?.comments
        if (!Array.isArray(stored)) return
        stored.forEach((comment) => {
          if (!comment) return
          if (comment.studentId && comment.studentId !== studentId) return
          allComments.push(comment)
          if (comment.visibility === 'student') comments.push(comment)
        })
      })
      const newestFirst = (left, right) =>
        new Date(right.createdAt || 0).getTime() - new Date(left.createdAt || 0).getTime()
      comments.sort(newestFirst)
      allComments.sort(newestFirst)

      const pendingReattempt = getPendingReattempt(studentId, testId, decisions)
      const reattemptSummary = getReattemptSummary(studentId, testId, decisions)
      const nextAttemptNumber = nextAttemptNumberFor(studentId, testId, {
        submissions,
        results: seedResults,
      })

      const summary = {
        testId,
        test,
        attempts: testAttempts,
        latestAttempt,
        release,
        comments,
        allComments,
        pendingReattempt,
        reattemptSummary,
        nextAttemptNumber,
      }
      cache.set(testId, summary)
      return summary
    }

    return { attempts, getTestSummary }
  }, [decisions, session?.id, studentId, submissions, tests])
}

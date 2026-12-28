import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  computeTimeTakenSeconds,
  formatTimeTaken,
  resolveTimeTakenSeconds,
} from '../src/lib/attemptTiming.js'
import { Attempt } from '../src/models/Attempt.js'
import { Result } from '../src/models/Result.js'

describe('attempt timing helpers', () => {
  it('computes whole seconds between server start and submission timestamps', () => {
    const startedAt = new Date('2026-12-01T09:00:00.000Z')
    const submittedAt = new Date('2026-12-01T09:00:09.400Z')
    assert.equal(computeTimeTakenSeconds(startedAt, submittedAt, 1800), 9)
    assert.equal(computeTimeTakenSeconds(startedAt, submittedAt, null), 9)
  })

  it('caps recorded time at the allowed duration and tolerates invalid input', () => {
    const startedAt = new Date('2026-12-01T09:00:00.000Z')
    const submittedAt = new Date('2026-12-01T09:45:00.000Z')
    assert.equal(computeTimeTakenSeconds(startedAt, submittedAt, 600), 600)
    assert.equal(computeTimeTakenSeconds(startedAt, submittedAt, 0), 2700)
    assert.equal(computeTimeTakenSeconds(startedAt, new Date('2026-12-01T08:59:59.000Z'), 600), 0)
    assert.equal(computeTimeTakenSeconds(null, submittedAt, 600), null)
    assert.equal(computeTimeTakenSeconds(startedAt, 'not-a-date', 600), null)
  })

  it('prefers explicit stored seconds then falls back to timestamp analysis', () => {
    assert.equal(resolveTimeTakenSeconds({ timeTakenSeconds: 42 }), 42)
    assert.equal(
      resolveTimeTakenSeconds({
        startedAt: '2026-12-01T09:00:00.000Z',
        submittedAt: '2026-12-01T09:01:05.000Z',
        durationSeconds: 1800,
      }),
      65,
    )
    assert.equal(resolveTimeTakenSeconds({ submittedAt: '2026-12-01T09:01:05.000Z' }), null)
    assert.equal(resolveTimeTakenSeconds(null), null)
  })

  it('formats time taken as Xm YYs', () => {
    assert.equal(formatTimeTaken(9), '0m 09s')
    assert.equal(formatTimeTaken(754), '12m 34s')
    assert.equal(formatTimeTaken(3661), '61m 01s')
    assert.equal(formatTimeTaken(null), '—')
  })

  it('persists timing fields on attempt and result schemas', () => {
    assert.ok(Attempt.schema.path('timeTakenSeconds'))
    assert.ok(Result.schema.path('startedAt'))
    assert.ok(Result.schema.path('timeTakenSeconds'))
  })
})

import { describe, expect, it } from 'vitest'
import { effectiveReviewStatus, reviewLabel } from './review'

describe('effectiveReviewStatus', () => {
  it('keeps current when no date is set', () => {
    expect(effectiveReviewStatus({ status: 'current', dueOn: null }, '2026-11-28')).toBe('current')
  })
  it('keeps current before the due date and on it', () => {
    expect(effectiveReviewStatus({ status: 'current', dueOn: '2026-12-01' }, '2026-11-28')).toBe('current')
    expect(effectiveReviewStatus({ status: 'current', dueOn: '2026-11-28' }, '2026-11-28')).toBe('current')
  })
  it('becomes needs_review after the due date', () => {
    expect(effectiveReviewStatus({ status: 'current', dueOn: '2026-11-27' }, '2026-11-28')).toBe('needs_review')
  })
  it('never upgrades outdated or needs_review', () => {
    expect(effectiveReviewStatus({ status: 'outdated', dueOn: '2030-01-01' }, '2026-11-28')).toBe('outdated')
    expect(effectiveReviewStatus({ status: 'needs_review', dueOn: null }, '2026-11-28')).toBe('needs_review')
  })
  it('labels statuses', () => {
    expect(reviewLabel('needs_review')).toBe('Needs review')
  })
})

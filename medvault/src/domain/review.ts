export type ReviewStatus = 'current' | 'needs_review' | 'outdated'

export interface ReviewInfo {
  status: ReviewStatus
  /** ISO date (YYYY-MM-DD) or null when no review date is set */
  dueOn: string | null
}

/** A record marked current becomes "needs review" once its review date has passed. */
export function effectiveReviewStatus(info: ReviewInfo, today: string): ReviewStatus {
  if (info.status === 'current' && info.dueOn !== null && info.dueOn < today) return 'needs_review'
  return info.status
}

export function reviewLabel(status: ReviewStatus): string {
  if (status === 'current') return 'Current'
  if (status === 'needs_review') return 'Needs review'
  return 'Outdated'
}

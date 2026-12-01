/** Pure business rules and concurrency helpers shared by application and tests. */
export { STATUS_TRANSITIONS, canTransitionStatus } from './request-workflow'

/** A monotonic sequence makes only the newest async result eligible to commit. */
export function createLatestRequestGuard() {
  let sequence = 0
  return {
    next: () => ++sequence,
    isLatest: (ticket: number) => ticket === sequence
  }
}

/** Prevents duplicate submissions, including rapid double clicks/Enter presses. */
export function createSubmissionLock() {
  let locked = false
  return async function runOnce<T>(operation: () => Promise<T>): Promise<T | undefined> {
    if (locked) return undefined
    locked = true
    try { return await operation() } finally { locked = false }
  }
}

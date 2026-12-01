import { describe, expect, it } from 'vitest'
import { createLatestRequestGuard, createSubmissionLock, STATUS_TRANSITIONS } from '../../shared/utils/reliability'

describe('regression: asynchronous search race', () => {
  it('allows only the newest response to update visible results', () => {
    const guard = createLatestRequestGuard()
    const oldRequest = guard.next()
    const newRequest = guard.next()
    expect(guard.isLatest(newRequest)).toBe(true)
    expect(guard.isLatest(oldRequest)).toBe(false)
  })
})

describe('regression: duplicate comment submission', () => {
  it('ignores a second submit while the first request is pending', async () => {
    const runOnce = createSubmissionLock()
    let calls = 0
    let release!: () => void
    const pending = new Promise<void>(resolve => { release = resolve })
    const first = runOnce(async () => { calls++; await pending; return 'saved' })
    const second = await runOnce(async () => { calls++; return 'duplicate' })
    expect(second).toBeUndefined()
    expect(calls).toBe(1)
    release()
    await expect(first).resolves.toBe('saved')
  })
})

describe('status business rules', () => {
  it('allows a valid transition and rejects an invalid transition', () => {
    expect(STATUS_TRANSITIONS['Новая']).toContain('Назначена')
    expect(STATUS_TRANSITIONS['Закрыта']).not.toContain('В работе')
  })
})

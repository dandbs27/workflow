import { describe, expect, it } from 'vitest'
import { canTransitionStatus, STATUS_TRANSITIONS } from '../../shared/utils/request-workflow'

describe('request workflow contract', () => {
  it('keeps the legal transition matrix complete for every status', () => {
    expect(Object.keys(STATUS_TRANSITIONS)).toHaveLength(7)
    expect(canTransitionStatus('Новая', 'Назначена')).toBe(true)
    expect(canTransitionStatus('Закрыта', 'В работе')).toBe(false)
  })

  it('does not allow a status to transition to itself unless explicitly listed', () => {
    for (const [from, destinations] of Object.entries(STATUS_TRANSITIONS)) {
      if (!destinations.includes(from as keyof typeof STATUS_TRANSITIONS)) {
        expect(canTransitionStatus(from as keyof typeof STATUS_TRANSITIONS, from as keyof typeof STATUS_TRANSITIONS)).toBe(false)
      }
    }
  })
})

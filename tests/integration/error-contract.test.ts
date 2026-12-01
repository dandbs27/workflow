import { describe, expect, it } from 'vitest'
import { getApiErrorCode, getMutationErrorMessage } from '../../shared/utils/apiErrors'

describe('API error recovery contracts', () => {
  it('treats 401 as an expired session', () => {
    const error = { statusCode: 401 }
    expect(getApiErrorCode(error)).toBe(401)
    expect(getMutationErrorMessage(error, 'изменить заявку')).toContain('Сессия завершилась')
  })
  it('explains 409 conflicts without hiding the server rejection', () => {
    const error = { statusCode: 409 }
    expect(getMutationErrorMessage(error, 'изменить статус')).toContain('(409)')
  })
  it('explains 500 and keeps the previous value', () => {
    const error = { statusCode: 500 }
    expect(getMutationErrorMessage(error, 'добавить комментарий')).toContain('(500)')
    expect(getMutationErrorMessage(error, 'добавить комментарий')).toContain('Предыдущее значение восстановлено')
  })
})

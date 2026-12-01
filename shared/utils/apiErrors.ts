export type ApiErrorCode = 401 | 409 | 500
export function getApiErrorCode(error: unknown): number | undefined {
  const value = error as { statusCode?: number; status?: number } | null
  return value?.statusCode ?? value?.status
}
export function getMutationErrorMessage(error: unknown, action: string): string {
  const code = getApiErrorCode(error)
  if (code === 401) return 'Сессия завершилась. Войдите снова, чтобы продолжить.'
  if (code === 409) return `Не удалось ${action}: данные заявки конфликтуют с текущим состоянием (409). Обновите страницу и повторите действие.`
  if (code === 500) return `Не удалось ${action}: временная ошибка сервера (500). Предыдущее значение восстановлено. Попробуйте ещё раз.`
  return `Не удалось ${action}. Предыдущее значение восстановлено. Проверьте соединение и повторите попытку.`
}

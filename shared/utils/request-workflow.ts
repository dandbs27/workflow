import type { RequestStatus } from '../types/domain'

/** Single source of truth for legal request status transitions. */
export const STATUS_TRANSITIONS: Record<RequestStatus, RequestStatus[]> = {
  'Новая': ['Назначена', 'Закрыта'],
  'Назначена': ['Новая', 'В работе', 'Ожидание', 'Закрыта'],
  'В работе': ['Назначена', 'Ожидание', 'Эскалирована', 'Решена'],
  'Ожидание': ['Назначена', 'В работе', 'Закрыта'],
  'Эскалирована': ['В работе', 'Решена'],
  'Решена': ['Закрыта', 'В работе'],
  'Закрыта': ['Решена']
}

export function canTransitionStatus(from: RequestStatus, to: RequestStatus): boolean {
  return STATUS_TRANSITIONS[from].includes(to)
}

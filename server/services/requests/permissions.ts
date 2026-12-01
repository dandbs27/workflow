import type { SessionUser } from '../../../shared/types/domain'

export interface RequestAccessRow { customer_id: number; assignee_id: number | null; created_by: number }

export function canReadRequest(user: SessionUser, row: RequestAccessRow): boolean {
  if (user.role === 'Admin' || user.role === 'Operator') return true
  if (user.role === 'Client') return row.customer_id === user.customerId
  return row.assignee_id === user.id || row.created_by === user.id
}

export function assertCanManageRequest(user: SessionUser, row: RequestAccessRow): void {
  if (user.role === 'Admin' || user.role === 'Operator') return
  if (user.role === 'Agent' && (row.assignee_id === user.id || row.created_by === user.id)) return
  throw createError({ statusCode: 403, statusMessage: 'У вас нет прав на изменение этой заявки' })
}

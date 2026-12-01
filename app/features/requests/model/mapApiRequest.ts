import type { ApiRequest } from '#shared/types/api'
import type { SupportRequest } from './types'

/** Normalize incomplete API records in one place so optional fields never break the UI. */
export function mapApiRequest(input: ApiRequest): SupportRequest {
  return {
    id: input.id,
    title: input.title?.trim() || 'Заявка без названия',
    company: input.company?.trim() || 'Клиент не указан',
    assignee: input.assignee?.trim() || 'Не назначен',
    status: input.status || 'Новая',
    priority: input.priority || 'Обычный',
    category: input.category?.trim() || 'Без категории',
    description: input.description?.trim() || 'Описание не предоставлено.',
    createdAt: input.createdAt || 'Дата не указана',
    dueAt: input.dueAt || 'Не установлен',
    escalationReason: input.escalationReason ?? null,
    comments: Array.isArray(input.comments) ? input.comments : [],
    timeline: Array.isArray(input.timeline) ? input.timeline : []
  }
}

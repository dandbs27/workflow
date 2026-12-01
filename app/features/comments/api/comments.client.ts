import type { ApiComment } from '#shared/types/domain'
export function fetchRequestComments(requestId: number | string) { return $fetch<ApiComment[]>(`/api/requests/${requestId}/comments`) }
export function createRequestComment(requestId: number | string, text: string) { return $fetch<ApiComment>(`/api/requests/${requestId}/comments`, { method: 'POST', body: { text } }) }

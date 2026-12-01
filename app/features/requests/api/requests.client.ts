import type { RequestsQuery, RequestsResponse } from '#shared/types/api'

/** HTTP boundary for request collections. UI and composables do not know endpoint details. */
export function fetchRequests(query: RequestsQuery, signal?: AbortSignal) {
  return $fetch<RequestsResponse>('/api/requests', { query, signal })
}

export function fetchRequest(id: number | string, signal?: AbortSignal) {
  return $fetch(`/api/requests/${id}`, { signal })
}

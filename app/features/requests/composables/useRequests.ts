import { computed, toValue } from 'vue'
import type { MaybeRefOrGetter } from 'vue'
import type { RequestsQuery, RequestsResponse } from '#shared/types/api'
import { fetchRequests } from '../api/requests.client'
import { mapApiRequest } from '../model/mapApiRequest'
import { createLatestRequestGuard } from '#shared/utils/reliability'

const emptyResponse = (): RequestsResponse => ({ items: [], total: 0, page: 1, limit: 10, totalPages: 0 })

/** Orchestrates collection state; transport details live in api/requests.client. */
export function useRequests(query: MaybeRefOrGetter<RequestsQuery> = {}) {
  const normalizedQuery = computed(() => toValue(query))
  const latest = createLatestRequestGuard()
  const { data, pending, error, refresh, status } = useAsyncData<RequestsResponse>(
    'workflow-requests-list',
    async (_nuxtApp, { signal }) => {
      const ticket = latest.next()
      const response = await fetchRequests(normalizedQuery.value, signal)
      return latest.isLatest(ticket) ? response : emptyResponse()
    },
    { watch: [normalizedQuery], default: emptyResponse, dedupe: 'cancel' }
  )
  const requests = computed(() => (data.value?.items ?? []).map(mapApiRequest))
  return { data, requests, pending, error, status, refresh }
}

import type { ApiCategory, ApiCustomer, ApiUser } from '~/types/api'

/** Shared reference data used by request forms and assignment controls. */
export function useApiLookups() {
  const users = useFetch<ApiUser[]>('/api/users', { default: () => [] })
  const customers = useFetch<ApiCustomer[]>('/api/customers', { default: () => [] })
  const categories = useFetch<ApiCategory[]>('/api/categories', { default: () => [] })
  return { users, customers, categories }
}

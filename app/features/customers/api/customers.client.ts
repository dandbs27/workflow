import type { ApiCustomer } from '#shared/types/domain'
export function fetchCustomers() { return $fetch<ApiCustomer[]>('/api/customers') }

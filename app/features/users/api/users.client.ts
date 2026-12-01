import type { ApiUser } from '#shared/types/domain'
export function fetchUsers() { return $fetch<ApiUser[]>('/api/users') }

export function fetchCurrentSession() { return $fetch('/api/auth/me') }
export function signOut() { return $fetch('/api/auth/logout', { method: 'POST' }) }

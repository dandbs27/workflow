export interface UserNotification {
  id: number
  requestId: number | null
  kind: 'assigned' | 'escalated' | 'sla_approaching'
  title: string
  body: string
  readAt: string | null
  createdAt: string
}
export async function markNotificationRead(id: number) {
  return $fetch(`/api/notifications/${id}`, { method: 'PATCH', body: { read: true } })
}

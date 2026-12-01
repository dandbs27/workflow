export type NotificationTone = 'success' | 'info' | 'warning' | 'error'
export interface AppNotification { id: string; message: string; tone: NotificationTone; createdAt: number }

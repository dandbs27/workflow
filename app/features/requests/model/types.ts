import type { Priority, RequestStatus, ApiComment, ApiTimelineEvent } from '#shared/types/domain'
export type { Priority, RequestStatus }
export interface RequestComment extends ApiComment {}
export interface TimelineEvent extends ApiTimelineEvent {}
export interface SupportRequest {
  id: number
  title: string
  company: string
  assignee: string
  status: RequestStatus
  priority: Priority
  category: string
  createdAt: string
  dueAt: string
  escalationReason?: string | null
  description: string
  comments: RequestComment[]
  timeline: TimelineEvent[]
}

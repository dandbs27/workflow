export const roles = ['Client','Operator','Agent','Admin'] as const
export type Role = typeof roles[number]
export const requestStatuses = ['Новая','Назначена','В работе','Ожидание','Эскалирована','Решена','Закрыта'] as const
export type RequestStatus = typeof requestStatuses[number]
export const priorities = ['Критический','Высокий','Обычный','Низкий'] as const
export type Priority = typeof priorities[number]
export interface SessionUser { id:number; name:string; email:string; role:Role; customerId:number|null; active:boolean }
export interface ApiComment { id:number; author:string; time:string; text:string }
export interface ApiTimelineEvent { id:number; time:string; text:string }
export interface ApiRequest { id:number; title:string; status:RequestStatus; priority:Priority; company:string; assignee:string; category:string; description:string; createdAt:string; dueAt:string; escalationReason?:string|null; comments?:ApiComment[]; timeline?:ApiTimelineEvent[] }
export interface ApiUser { id:number; name:string; email:string; role:Role; active:boolean }
export interface ApiCustomer { id:number; name:string; contactName:string|null; email:string|null }
export interface ApiCategory { id:number; name:string; description:string|null }

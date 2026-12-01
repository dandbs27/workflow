import type { Priority, RequestStatus, ApiRequest, ApiUser, ApiCustomer, ApiCategory } from './domain'
export type { ApiRequest, ApiUser, ApiCustomer, ApiCategory }
export type RequestSortField = 'createdAt' | 'title' | 'priority' | 'id'
export interface RequestsQuery { search?:string; status?:RequestStatus; priority?:Priority; assignee?:string; sort?:RequestSortField; order?:'asc'|'desc'; page?:number; limit?:number }
export interface RequestsResponse { items:ApiRequest[]; total:number; page:number; limit:number; totalPages:number }

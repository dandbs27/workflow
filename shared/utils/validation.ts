import { z } from 'zod'
import { priorities, requestStatuses } from '../types/domain'
export const loginSchema = z.object({ email:z.email().max(254), password:z.string().min(1).max(200) })
export const requestCreateSchema = z.object({ title:z.string().trim().min(3).max(160), description:z.string().trim().min(5).max(5000), customerId:z.number().int().positive(), categoryId:z.number().int().positive(), priority:z.enum(priorities).default('Обычный') })
export const requestPatchSchema = z.object({ status:z.enum(requestStatuses).optional(), priority:z.enum(priorities).optional(), assigneeId:z.number().int().positive().nullable().optional(), title:z.string().trim().min(3).max(160).optional(), description:z.string().trim().min(5).max(5000).optional() }).strict().refine(v=>Object.keys(v).length>0,'Нужно передать хотя бы одно поле')
export const commentSchema = z.object({ text:z.string().trim().min(1).max(4000) })
export const userCreateSchema = z.object({ name:z.string().trim().min(2).max(120), email:z.email().max(254), password:z.string().min(8).max(200), role:z.enum(['Client','Operator','Agent','Admin']), customerId:z.number().int().positive().nullable().optional() })
export const userPatchSchema = z.object({ active:z.boolean().optional(), role:z.enum(['Client','Operator','Agent','Admin']).optional(), name:z.string().trim().min(2).max(120).optional() }).strict().refine(v=>Object.keys(v).length>0)

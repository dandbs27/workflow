import { requireUser } from '../../utils/auth'; import { db } from '../../db/pool'
export default defineEventHandler(async event=>{const me=await requireUser(event);const q=await db().query('SELECT id,request_id AS "requestId",kind,title,body,read_at AS "readAt",created_at AS "createdAt" FROM notifications WHERE user_id=$1 ORDER BY created_at DESC LIMIT 100',[me.id]);return {items:q.rows}})

import { requireUser } from '../../utils/auth'
import { db } from '../../db/pool'
export default defineEventHandler(async event=>{const me=await requireUser(event);if(me.role==='Client')return [];const rows=await db().query(`SELECT id,name,email,role,active FROM users WHERE active=true AND ($1::boolean OR role='Agent') ORDER BY name`,[me.role==='Admin'||me.role==='Operator']);return rows.rows})

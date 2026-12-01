import { z } from 'zod'
import { requireUser, requireRole } from '../../utils/auth'
import { db } from '../../db/pool'
import { priorities } from '../../../shared/types/domain'
const schema = z.object({ policies: z.array(z.object({ priority: z.enum(priorities), minutes: z.number().int().min(1).max(525600) })).length(4) })
export default defineEventHandler(async event => {
  const me = await requireUser(event); requireRole(me, ['Admin'])
  const parsed = schema.safeParse(await readBody(event));
  if (!parsed.success || new Set(parsed.data?.policies.map(x => x.priority)).size !== 4) throw createError({ statusCode:400,statusMessage:'Укажите SLA для всех четырёх приоритетов' })
  const client = await db().connect()
  try { await client.query('BEGIN'); for (const p of parsed.data.policies) { await client.query('INSERT INTO sla_policies(priority,minutes,updated_by,updated_at) VALUES($1,$2,$3,now()) ON CONFLICT(priority) DO UPDATE SET minutes=EXCLUDED.minutes,updated_by=EXCLUDED.updated_by,updated_at=now()', [p.priority,p.minutes,me.id]) }
    await client.query(`UPDATE requests r SET due_at=r.created_at + (s.minutes * interval '1 minute') FROM sla_policies s WHERE s.priority=r.priority AND r.status NOT IN ('Решена','Закрыта') AND r.due_at > now() AND r.created_at + (s.minutes * interval '1 minute') > now()`)
    await client.query('COMMIT'); return { ok:true }
  } catch(e) { await client.query('ROLLBACK'); throw e } finally { client.release() }
})

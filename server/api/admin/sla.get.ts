import { requireUser, requireRole } from '../../utils/auth'
import { db } from '../../db/pool'
export default defineEventHandler(async event => {
  const me = await requireUser(event); requireRole(me, ['Admin'])
  const result = await db().query(`SELECT priority,minutes AS "minutes",updated_at AS "updatedAt" FROM sla_policies ORDER BY CASE priority WHEN 'Критический' THEN 1 WHEN 'Высокий' THEN 2 WHEN 'Обычный' THEN 3 ELSE 4 END`)
  return { items: result.rows }
})

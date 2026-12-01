import { requireUser, requireRole } from '../../utils/auth'
import { db } from '../../db/pool'
export default defineEventHandler(async event => {
  const me=await requireUser(event); requireRole(me,['Admin','Operator'])
  const [statuses,sla,workload] = await Promise.all([
    db().query('SELECT status,count(*)::int AS count FROM requests GROUP BY status ORDER BY status'),
    db().query(`SELECT count(*) FILTER (WHERE due_at < now() AND status NOT IN ('Решена','Закрыта'))::int AS overdue, count(*) FILTER (WHERE due_at >= now() AND due_at <= now()+interval '60 minutes' AND status NOT IN ('Решена','Закрыта'))::int AS approaching, count(*) FILTER (WHERE status NOT IN ('Решена','Закрыта'))::int AS active FROM requests`),
    db().query(`SELECT u.id,u.name,count(r.id)::int AS assigned,count(r.id) FILTER (WHERE r.status NOT IN ('Решена','Закрыта'))::int AS active FROM users u LEFT JOIN requests r ON r.assignee_id=u.id WHERE u.role='Agent' AND u.active=true GROUP BY u.id,u.name ORDER BY active DESC,u.name`)
  ])
  return { statuses:statuses.rows, sla:sla.rows[0], workload:workload.rows }
})

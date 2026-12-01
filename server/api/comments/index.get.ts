import { requireUser } from '../../utils/auth'
import { db } from '../../db/pool'
import { canReadRequest } from '../../services/requests/permissions'

export default defineEventHandler(async (event) => {
  const me = await requireUser(event)
  const requestId = Number(getQuery(event).requestId)
  if (!Number.isInteger(requestId) || requestId < 1) {
    throw createError({ statusCode: 400, statusMessage: 'Укажите корректный requestId' })
  }
  const request = await db().query('SELECT customer_id, assignee_id, created_by FROM requests WHERE id=$1', [requestId])
  if (!request.rowCount || !canReadRequest(me, request.rows[0])) {
    throw createError({ statusCode: 404, statusMessage: 'Заявка не найдена' })
  }
  const result = await db().query("SELECT c.id, u.name AS author, to_char(c.created_at,'HH24:MI') AS time, c.body AS text FROM comments c JOIN users u ON u.id=c.user_id WHERE c.request_id=$1 ORDER BY c.created_at", [requestId])
  return result.rows
})

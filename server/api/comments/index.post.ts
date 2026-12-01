import { z } from 'zod'
import { commentSchema } from '../../../shared/utils/validation'
import { requireUser } from '../../utils/auth'
import { db } from '../../db/pool'
import { canReadRequest } from '../../services/requests/permissions'

export default defineEventHandler(async (event) => {
  const me = await requireUser(event)
  const body = await readBody(event)
  const parsed = commentSchema.extend({ requestId: z.number().int().positive() }).safeParse(body)
  if (!parsed.success) throw createError({ statusCode: 400, statusMessage: 'Укажите заявку и комментарий от 1 до 4000 символов' })
  const request = await db().query('SELECT customer_id, assignee_id, created_by FROM requests WHERE id=$1', [parsed.data.requestId])
  if (!request.rowCount || !canReadRequest(me, request.rows[0])) throw createError({ statusCode: 404, statusMessage: 'Заявка не найдена' })
  const client = await db().connect()
  try {
    await client.query('BEGIN')
    const result = await client.query("INSERT INTO comments(request_id,user_id,body) VALUES($1,$2,$3) RETURNING id,to_char(created_at,'HH24:MI') AS time,body AS text", [parsed.data.requestId, me.id, parsed.data.text])
    await client.query('INSERT INTO request_events(request_id,user_id,message) VALUES($1,$2,$3)', [parsed.data.requestId, me.id, `${me.name} добавил(а) комментарий`])
    await client.query('COMMIT')
    setResponseStatus(event, 201)
    return { ...result.rows[0], author: me.name }
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally { client.release() }
})

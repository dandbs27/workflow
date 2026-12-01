import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { send } from 'h3'
import { requireUser } from '../../utils/auth'
import { db } from '../../db/pool'
import { canReadRequest } from '../../services/requests/permissions'

export default defineEventHandler(async event => {
  const me = await requireUser(event)
  const id = Number(getRouterParam(event, 'id'))
  if (!Number.isInteger(id) || id < 1) throw createError({ statusCode: 404, statusMessage: 'Файл не найден' })
  const result = await db().query(
    'SELECT a.*,r.customer_id,r.assignee_id,r.created_by FROM request_attachments a JOIN requests r ON r.id=a.request_id WHERE a.id=$1',
    [id]
  )
  const attachment = result.rows[0]
  if (!attachment || !canReadRequest(me, attachment)) throw createError({ statusCode: 404, statusMessage: 'Файл не найден' })
  const data = await readFile(join(process.cwd(), 'storage', 'attachments', attachment.storage_key)).catch(() => null)
  if (!data) throw createError({ statusCode: 404, statusMessage: 'Файл не найден' })
  setHeader(event, 'Content-Disposition', `attachment; filename*=UTF-8''${encodeURIComponent(attachment.original_name)}`)
  setHeader(event, 'X-Content-Type-Options', 'nosniff')
  setHeader(event, 'Cache-Control', 'private, no-store')
  return send(event, data, attachment.mime_type)
})

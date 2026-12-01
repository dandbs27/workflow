import { randomUUID } from 'node:crypto'
import { mkdir, unlink, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { requireUser } from '../../../../utils/auth'
import { db } from '../../../../db/pool'
import { canReadRequest } from '../../../../services/requests/permissions'
import { ATTACHMENT_POLICY, isAllowedAttachment } from '../../../../../shared/utils/operations'

export default defineEventHandler(async event => {
  const me = await requireUser(event)
  const id = Number(getRouterParam(event, 'id'))
  if (!Number.isInteger(id) || id < 1) throw createError({ statusCode: 400, statusMessage: 'Некорректный ID' })
  const form = await readMultipartFormData(event)
  const file = form?.find(part => part.name === 'file' && part.filename)
  if (!file?.data) throw createError({ statusCode: 400, statusMessage: 'Выберите файл' })
  if (!isAllowedAttachment(file.type || '', file.data.length, file.filename, file.data)) throw createError({ statusCode: 400, statusMessage: 'Недопустимый тип или размер файла (максимум 10 МБ)' })

  const client = await db().connect()
  let storagePath: string | null = null
  try {
    await client.query('BEGIN')
    const request = await client.query('SELECT customer_id,assignee_id,created_by FROM requests WHERE id=$1 FOR UPDATE', [id])
    if (!request.rowCount || !canReadRequest(me, request.rows[0])) throw createError({ statusCode: 404, statusMessage: 'Заявка не найдена' })
    const count = await client.query('SELECT count(*)::int AS count FROM request_attachments WHERE request_id=$1', [id])
    if (count.rows[0].count >= ATTACHMENT_POLICY.maxFilesPerRequest) throw createError({ statusCode: 409, statusMessage: 'К заявке можно прикрепить не более пяти файлов' })

    const storageKey = randomUUID()
    const directory = join(process.cwd(), 'storage', 'attachments')
    await mkdir(directory, { recursive: true })
    storagePath = join(directory, storageKey)
    await writeFile(storagePath, file.data, { flag: 'wx' })
    const originalName = (file.filename || 'attachment').replace(/[\\/\r\n]/g, '_').slice(0, 180)
    const result = await client.query(
      'INSERT INTO request_attachments(request_id,uploaded_by,original_name,storage_key,mime_type,size_bytes) VALUES($1,$2,$3,$4,$5,$6) RETURNING id',
      [id, me.id, originalName, storageKey, file.type, file.data.length]
    )
    await client.query('COMMIT')
    setResponseStatus(event, 201)
    return { id: result.rows[0].id }
  } catch (error) {
    await client.query('ROLLBACK')
    if (storagePath) await unlink(storagePath).catch(() => undefined)
    throw error
  } finally {
    client.release()
  }
})

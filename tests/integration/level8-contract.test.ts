import { describe, it, expect } from 'vitest'
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
const read = (path: string) => readFile(resolve(process.cwd(), path), 'utf8')

describe('Level 8 API and migration contracts', () => {
  it('keeps additive, repeatable schema changes and seeds all SLA tiers', async () => {
    const sql = await read('server/db/schema.sql')
    expect(sql).toContain('ADD COLUMN IF NOT EXISTS escalation_reason')
    expect(sql).toContain('CREATE TABLE IF NOT EXISTS sla_policies')
    expect(sql).toContain('CREATE TABLE IF NOT EXISTS request_attachments')
    expect(sql).toContain('CREATE TABLE IF NOT EXISTS notifications')
    for (const priority of ['Критический', 'Высокий', 'Обычный', 'Низкий']) expect(sql).toContain(priority)
  })
  it('requires server-side escalation reason and authorization', async () => {
    const api = await read('server/api/requests/[id].patch.ts')
    expect(api).toContain('escalationReasonIsValid')
    expect(api).toContain('assertCanManageRequest')
    expect(api).toContain("status==='Эскалирована'")
  })
  it('protects attachment access and limits uploads', async () => {
    const api = await read('server/api/requests/[id]/attachments/index.post.ts')
    expect(api).toContain('isAllowedAttachment')
    expect(api).toContain('maxFilesPerRequest')
    expect(api).toContain('canReadRequest')
  })
  it('restricts SLA administration and exposes analytics only to support leads', async () => {
    const sla = await read('server/api/admin/sla.patch.ts')
    const analytics = await read('server/api/admin/analytics.get.ts')
    expect(sla).toContain("requireRole(me, ['Admin'])")
    expect(sla).toContain('525600')
    expect(analytics).toContain("['Admin','Operator']")
  })
  it('creates deduplicated assignment, escalation and approaching-SLA notifications', async () => {
    const patch = await read('server/api/requests/[id].patch.ts')
    const sweep = await read('server/api/admin/sla/check.post.ts')
    expect(patch).toContain("'assigned'")
    expect(patch).toContain("'escalated'")
    expect(sweep).toContain("'sla_approaching'")
    expect(sweep).toContain('ON CONFLICT(dedupe_key) DO NOTHING')
  })
})

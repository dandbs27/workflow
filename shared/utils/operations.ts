import type { Priority } from '../types/domain'

export const DEFAULT_SLA_MINUTES: Record<Priority, number> = {
  'Критический': 240,
  'Высокий': 480,
  'Обычный': 1440,
  'Низкий': 4320
}

export const ATTACHMENT_POLICY = {
  maxFilesPerRequest: 5,
  maxFileBytes: 10 * 1024 * 1024,
  allowedMimeTypes: [
    'application/pdf',
    'image/png',
    'image/jpeg',
    'text/plain',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ] as const
}

export type AttachmentMime = typeof ATTACHMENT_POLICY.allowedMimeTypes[number]

export function isAllowedAttachment(mime: string, size: number, fileName?: string, bytes?: Uint8Array): boolean {
  if (!(ATTACHMENT_POLICY.allowedMimeTypes as readonly string[]).includes(mime)) return false
  if (!Number.isFinite(size) || size <= 0 || size > ATTACHMENT_POLICY.maxFileBytes) return false
  if (fileName) {
    const extension = fileName.toLowerCase().split('.').pop()
    const expected: Record<string, string[]> = {
      'application/pdf': ['pdf'], 'image/png': ['png'], 'image/jpeg': ['jpg', 'jpeg'],
      'text/plain': ['txt'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['docx']
    }
    if (!extension || !expected[mime]?.includes(extension)) return false
  }
  if (bytes) {
    const starts = (...signature: number[]) => signature.every((value, index) => bytes[index] === value)
    if (mime === 'application/pdf' && !starts(0x25, 0x50, 0x44, 0x46, 0x2d)) return false
    if (mime === 'image/png' && !starts(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)) return false
    if (mime === 'image/jpeg' && !starts(0xff, 0xd8, 0xff)) return false
    if (mime === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' && !starts(0x50, 0x4b, 0x03, 0x04)) return false
    if (mime === 'text/plain' && bytes.includes(0)) return false
  }
  return true
}

export function slaDueAt(now: Date, _priority: Priority, slaMinutes: number): Date {
  if (!Number.isInteger(slaMinutes) || slaMinutes < 1 || slaMinutes > 525600) throw new Error('SLA должен быть от 1 минуты до 365 дней')
  return new Date(now.getTime() + slaMinutes * 60_000)
}

export function escalationReasonIsValid(reason: unknown): reason is string {
  return typeof reason === 'string' && reason.trim().length >= 10 && reason.trim().length <= 1000
}

export function slaIsApproaching(dueAt: Date, now: Date, windowMinutes = 60): boolean {
  const remaining = dueAt.getTime() - now.getTime()
  return remaining > 0 && remaining <= windowMinutes * 60_000
}

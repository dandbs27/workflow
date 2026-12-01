import type { RequestAttachment } from '../model/types'

export async function listRequestAttachments(requestId: number) {
  return $fetch<{ items: RequestAttachment[] }>(`/api/requests/${requestId}/attachments`)
}

export async function uploadRequestAttachment(requestId: number, file: File) {
  const body = new FormData()
  body.append('file', file)
  return $fetch<{ id: number }>(`/api/requests/${requestId}/attachments`, { method: 'POST', body })
}

export function attachmentDownloadUrl(attachmentId: number) {
  return `/api/attachments/${attachmentId}`
}

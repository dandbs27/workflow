import { defineStore } from 'pinia'
import type { Priority, RequestStatus } from '~/features/requests/model/types'

export type UndoField = 'status' | 'priority'
export interface UndoEntry {
  requestId: number
  field: UndoField
  previous: RequestStatus | Priority
  next: RequestStatus | Priority
  createdAt: number
}

export const useRequestUiStore = defineStore('requestUi', {
  state: () => ({
    lastUndo: null as UndoEntry | null,
    notice: '' as string
  }),
  actions: {
    remember(entry: UndoEntry) {
      this.lastUndo = entry
      this.notice = `Изменение сохранено. Можно отменить: ${entry.field === 'status' ? 'статус' : 'приоритет'}.`
    },
    clearUndo() {
      this.lastUndo = null
    },
    setNotice(message: string) {
      this.notice = message
    },
    clearNotice() {
      this.notice = ''
    }
  }
})

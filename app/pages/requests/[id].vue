<script setup lang="ts">
import StatusBadge from '~/features/requests/ui/StatusBadge.vue'
import PriorityBadge from '~/features/requests/ui/PriorityBadge.vue'
import type { Priority, RequestStatus, SupportRequest } from '~/features/requests/model/types'
import type { ApiRequest } from '~/types/api'
import { mapApiRequest } from '~/features/requests/model/mapApiRequest'
import { canTransitionRequestStatus } from '~/features/requests/model/status-rules'
import { createSubmissionLock } from '#shared/utils/reliability'
import { getApiErrorCode, getMutationErrorMessage } from '#shared/utils/apiErrors'
import { attachmentDownloadUrl, listRequestAttachments, uploadRequestAttachment } from '~/features/attachments/api/attachments.client'
import type { RequestAttachment } from '~/features/attachments/model/types'

const route = useRoute()
const requestId = computed(() => String(route.params.id))
const { data, pending, error, refresh } = await useFetch<ApiRequest>(() => `/api/requests/${requestId.value}`, {
  watch: [requestId],
  retry: 0
})
if (error.value?.statusCode === 404) throw createError({ statusCode: 404, statusMessage: 'Заявка не найдена', fatal: true })
const item = ref<SupportRequest | null>(null)
watch(error, (cause) => {
  const code = getApiErrorCode(cause)
  if (code === 401) navigateTo('/login', { replace: true })
})
watch(data, (value) => { item.value = value ? mapApiRequest(value) : null }, { immediate: true })

const preferences = usePreferencesStore()
const requestUi = useRequestUiStore()
const lookups = useApiLookups()
const users = computed(() => (lookups.users.data.value ?? []).filter(user => user.role === 'Agent'))
const message = ref('')
const saving = ref(false)
const submitCommentOnce = createSubmissionLock()
const statuses: RequestStatus[] = ['Новая','Назначена','В работе','Ожидание','Эскалирована','Решена','Закрыта']
const priorities: Priority[] = ['Критический','Высокий','Обычный','Низкий']
const escalationReason = ref('')
const attachmentList = ref<RequestAttachment[]>([])
const attachmentNotice = ref('')
const loadAttachments = async () => { if(item.value) { const result = await listRequestAttachments(item.value.id); attachmentList.value=result.items } }
watch(item, () => { if(item.value && import.meta.client) loadAttachments().catch(()=>{}) }, {immediate:true})
async function escalateRequest(){ if(!item.value||!escalationReason.value.trim())return; saving.value=true; try { await $fetch(`/api/requests/${item.value.id}`,{method:'PATCH',body:{status:'Эскалирована',escalationReason:escalationReason.value}}); escalationReason.value=''; requestUi.setNotice('Заявка эскалирована.'); await refresh(); await refreshSharedData() } catch(cause){requestUi.setNotice(explainError(cause,'эскалировать заявку'))} finally{saving.value=false} }
async function uploadAttachment(event:Event){const input=event.target as HTMLInputElement;const file=input.files?.[0];if(!file||!item.value)return;try{await uploadRequestAttachment(item.value.id,file);attachmentNotice.value='Файл прикреплён.';await loadAttachments()}catch(cause){attachmentNotice.value=(cause as {data?:{statusMessage?:string}}).data?.statusMessage||'Не удалось прикрепить файл.'}finally{input.value=''}}

const explainError = (cause: unknown, action: string) => getMutationErrorMessage(cause, action)
const currentItem = () => {
  if (!item.value) throw new Error('Заявка ещё не загружена')
  return item.value
}
const refreshSharedData = async () => { await refreshNuxtData() }

async function changePriority(value: string) {
  if (!item.value || saving.value || !priorities.includes(value as Priority)) return
  const request = currentItem()
  const previous = request.priority
  const next = value as Priority
  if (previous === next) return

  request.priority = next
  saving.value = true
  requestUi.setNotice('Приоритет обновлён в интерфейсе. Сохраняем на сервере…')
  try {
    await $fetch(`/api/requests/${request.id}`, { method: 'PATCH', body: { priority: next } })
    requestUi.remember({ requestId: request.id, field: 'priority', previous, next, createdAt: Date.now() })
    requestUi.setNotice('Приоритет сохранён. Последнее изменение можно отменить.')
    await refresh()
    await refreshSharedData()
  } catch (cause) {
    request.priority = previous
    requestUi.setNotice(explainError(cause, 'изменить приоритет'))
  } finally {
    saving.value = false
  }
}

async function changeStatus(value: string) {
  if (!item.value || saving.value || !statuses.includes(value as RequestStatus)) return
  const request = currentItem()
  const previous = request.status
  const next = value as RequestStatus
  if (previous === next || !canTransitionRequestStatus(previous, next)) return
  request.status = next
  saving.value = true
  try {
    await $fetch(`/api/requests/${request.id}`, { method: 'PATCH', body: { status: next } })
    requestUi.remember({ requestId: request.id, field: 'status', previous, next, createdAt: Date.now() })
    requestUi.setNotice('Статус заявки обновлён. Последнее изменение можно отменить.')
    await refresh()
    await refreshSharedData()
  } catch (cause) {
    request.status = previous
    requestUi.setNotice(explainError(cause, 'изменить статус'))
  } finally {
    saving.value = false
  }
}

async function changeAssignee(value: string) {
  if (!item.value || saving.value) return
  const request = currentItem()
  const previous = request.assignee
  const next = value || 'Не назначен'
  if (previous === next) return
  request.assignee = next
  saving.value = true
  try {
    await $fetch(`/api/requests/${request.id}`, { method: 'PATCH', body: { assigneeId: next === 'Не назначен' ? null : Number(users.value.find((u) => u.name === next)?.id) } })
    requestUi.setNotice('Исполнитель обновлён.')
    await refresh()
    await refreshSharedData()
  } catch (cause) {
    request.assignee = previous
    requestUi.setNotice(explainError(cause, 'изменить исполнителя'))
  } finally {
    saving.value = false
  }
}

async function addComment() {
  if (!item.value || !message.value.trim() || saving.value) return
  await submitCommentOnce(async () => {
    if (!item.value || !message.value.trim()) return
    const request = currentItem()
    const text = message.value.trim()
    saving.value = true
    try {
      const comment = await $fetch<SupportRequest['comments'][number]>(`/api/requests/${request.id}/comments`, {
        method: 'POST',
        body: { text }
      })
      request.comments.push(comment)
      request.timeline.push({ id: Date.now(), time: comment.time, text: `${comment.author} добавил(а) комментарий` })
      message.value = ''
      requestUi.setNotice('Комментарий добавлен.')
      await refresh()
      await refreshSharedData()
    } catch (cause) {
      requestUi.setNotice(explainError(cause, 'добавить комментарий'))
    } finally {
      saving.value = false
    }
  })
}

async function undoLastChange() {
  const entry = requestUi.lastUndo
  if (!entry || !item.value || entry.requestId !== item.value.id || saving.value) return
  const request = currentItem()
  const field = entry.field
  const current = field === 'status' ? request.status : request.priority
  if (current !== entry.next) {
    requestUi.clearUndo()
    requestUi.setNotice('Отмена недоступна: заявка уже была изменена. Обновите данные.')
    return
  }
  if (field === 'status') request.status = entry.previous as RequestStatus
  else request.priority = entry.previous as Priority
  saving.value = true
  try {
    await $fetch(`/api/requests/${request.id}`, {
      method: 'PATCH',
      body: field === 'status' ? { status: entry.previous } : { priority: entry.previous }
    })
    requestUi.clearUndo()
    requestUi.setNotice('Последнее изменение отменено.')
    await refresh()
    await refreshSharedData()
  } catch (cause) {
    if (field === 'status') request.status = current as RequestStatus
    else request.priority = current as Priority
    requestUi.setNotice(explainError(cause, 'отменить изменение'))
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div v-if="pending" class="panel state-panel"><div class="request-skeleton"><i></i><i></i><i></i></div><p>Загружаем заявку…</p></div>
  <section v-else-if="error" class="panel state-panel" role="alert"><h2>Не удалось загрузить заявку</h2><p>Проверьте соединение и повторите запрос.</p><button class="btn btn-primary" @click="refresh()">Повторить запрос</button></section>
  <section v-else-if="item" class="request-detail">
    <NuxtLink to="/requests" class="back-link">← К списку заявок</NuxtLink>
    <section class="detail-heading"><div><span class="eyebrow">ЗАЯВКА #{{ item.id }}</span><h1>{{ item.title }}</h1><p class="muted">#{{ item.id }} · Создана {{ item.createdAt }}</p></div><div class="detail-badges"><StatusBadge :status="item.status" /><PriorityBadge :priority="item.priority" /></div></section>
    <div v-if="requestUi.notice" class="panel action-notice" role="status"><span>{{ requestUi.notice }}</span><button v-if="requestUi.lastUndo?.requestId === item.id" class="btn btn-outline" :disabled="saving" @click="undoLastChange">Undo · Отменить</button><button class="notice-close" aria-label="Скрыть сообщение" @click="requestUi.clearNotice()">×</button></div>
    <div class="detail-grid"><div class="detail-main">
      <section class="panel description-panel"><h2>Описание проблемы</h2><p>{{ item.description }}</p><p v-if="item.escalationReason" class="muted"><b>Причина эскалации:</b> {{item.escalationReason}}</p></section><section class="panel description-panel"><h2>Вложения</h2><ul><li v-for="file in attachmentList" :key="file.id"><a :href="attachmentDownloadUrl(file.id)">{{file.originalName}}</a> · {{Math.ceil(file.sizeBytes/1024)}} КБ</li></ul><label>Добавить файл (до 5 файлов, 10 МБ каждый)<input type="file" accept=".pdf,.png,.jpg,.jpeg,.txt,.docx" @change="uploadAttachment"></label><p v-if="attachmentNotice" role="status">{{attachmentNotice}}</p></section>
      <section class="panel comments-panel"><div class="section-heading"><h2>Комментарии · {{ item.comments.length }}</h2><span class="muted">Обсуждение заявки</span></div><article v-for="comment in item.comments" :key="comment.id" class="comment"><div class="comment-meta"><b>{{ comment.author }}</b><time>{{ comment.time }}</time></div><p>{{ comment.text }}</p></article><form class="comment-form" @submit.prevent="addComment"><label for="comment">Ваш комментарий</label><textarea id="comment" v-model="message" rows="3" placeholder="Напишите сообщение…" /><button class="btn btn-primary" :disabled="!message.trim() || saving">{{ saving ? 'Сохранение…' : 'Отправить комментарий' }}</button></form></section>
      <section v-if="preferences.showTimeline" class="panel timeline-panel"><h2>История заявки</h2><ol class="timeline"><li v-for="event in item.timeline" :key="event.id"><time>{{ event.time }}</time><span>{{ event.text }}</span></li></ol></section>
    </div><aside class="panel parameters"><h2>Параметры</h2><dl><dt>Клиент</dt><dd>{{ item.company }}</dd><dt>Категория</dt><dd>{{ item.category }}</dd><dt>Исполнитель</dt><dd><select :value="item.assignee" :disabled="saving" @change="changeAssignee(($event.target as HTMLSelectElement).value)"><option value="Не назначен">Не назначен</option><option v-for="user in users" :key="user.id" :value="user.name">{{ user.name }}</option></select></dd><dt>Приоритет</dt><dd><select :value="item.priority" :disabled="saving" @change="changePriority(($event.target as HTMLSelectElement).value)"><option v-for="p in priorities" :key="p">{{ p }}</option></select></dd><dt>Статус</dt><dd><select :value="item.status" :disabled="saving" @change="changeStatus(($event.target as HTMLSelectElement).value)"><option v-for="s in statuses" :key="s" :disabled="s === 'Эскалирована'">{{ s }}</option></select></dd><dt>Срок решения</dt><dd class="due-date">{{ item.dueAt }}</dd><dt>Эскалация</dt><dd><textarea v-model="escalationReason" rows="2" minlength="10" maxlength="1000" placeholder="Причина (не менее 10 символов)"/><button class="btn btn-outline full" :disabled="saving||escalationReason.trim().length<10||item.status==='Эскалирована'" @click="escalateRequest">Эскалировать заявку</button></dd></dl><button class="btn btn-outline full" :disabled="saving || requestUi.lastUndo?.requestId !== item.id" @click="undoLastChange">Undo · Последнее изменение</button></aside></div>
  </section>
  <section v-else class="panel state-panel"><h2>Заявка не найдена</h2><NuxtLink to="/requests">Вернуться к списку</NuxtLink></section>
</template>

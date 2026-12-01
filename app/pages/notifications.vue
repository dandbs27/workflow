<script setup lang="ts">
import { markNotificationRead, type UserNotification } from '~/features/notifications/api/notifications.client'
const {data,pending,error,refresh}=await useFetch<{items:UserNotification[]}>('/api/notifications')
async function markRead(n:UserNotification){await markNotificationRead(n.id);await refresh()}
</script>
<template><section class="page-heading"><div><span class="eyebrow">WORKFLOW</span><h1>Уведомления</h1><p class="muted">Назначения, эскалации и сроки SLA</p></div></section><div v-if="pending" class="panel state-panel">Загрузка…</div><div v-else-if="error" class="panel state-panel">Не удалось загрузить уведомления.</div><section v-else class="panel admin-panel"><article v-for="n in data?.items" :key="n.id" class="notification-row"><div><b>{{n.title}}</b><p>{{n.body}}</p><small>{{new Date(n.createdAt).toLocaleString('ru-RU')}}</small></div><div><NuxtLink v-if="n.requestId" :to="`/requests/${n.requestId}`" class="text-link">Открыть заявку</NuxtLink><button v-if="!n.readAt" class="btn btn-outline" @click="markRead(n)">Прочитано</button></div></article><p v-if="!data?.items.length" class="muted">Уведомлений пока нет.</p></section></template>

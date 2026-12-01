<script setup lang="ts">
import RequestTable from '~/features/requests/ui/RequestTable.vue'
import { useRequests } from '~/features/requests/composables/useRequests'
const { requests, pending, error, refresh } = useRequests({ page: 1, limit: 50, sort: 'createdAt', order: 'desc' })
const stats = computed(() => [
  { label: 'Новые заявки', value: requests.value.filter(r => r.status === 'Новая').length, hint: 'Ожидают назначения' },
  { label: 'В работе', value: requests.value.filter(r => r.status === 'В работе').length, hint: 'Назначены исполнителям' },
  { label: 'Ожидают ответа', value: requests.value.filter(r => r.status === 'Ожидание').length, hint: 'Нужна информация' },
  { label: 'Решены', value: requests.value.filter(r => r.status === 'Решена' || r.status === 'Закрыта').length, hint: 'За эту неделю' }
])
</script>
<template>
  <section class="page-heading"><div><span class="eyebrow">WORKFLOW / ОБЗОР</span><h1>Обзор</h1><p class="muted">Обзор работы поддержки</p></div><NuxtLink to="/requests" class="btn btn-primary">Все заявки <span>→</span></NuxtLink></section>
  <section class="stats-grid"><StatCard v-for="s in stats" :key="s.label" v-bind="s" /></section>
  <section class="section-block"><div class="section-heading"><div><h2>Последние заявки</h2><p class="muted">Заявки, которые требуют вашего внимания</p></div><NuxtLink to="/requests" class="text-link">Открыть список →</NuxtLink></div>
    <div v-if="pending" class="request-skeleton-list"><div v-for="n in 3" :key="n" class="request-skeleton panel"><i></i><i></i><i></i></div></div>
    <div v-else-if="error" class="panel state-panel" role="alert"><p>Не удалось загрузить данные. Попробуйте ещё раз.</p><button class="btn btn-outline" @click="refresh()">Повторить</button></div>
    <RequestTable v-else :items="requests.slice(0,5)" />
  </section>
</template>

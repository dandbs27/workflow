<script setup lang="ts">
import RequestTable from '~/features/requests/ui/RequestTable.vue'
import RequestModal from '~/features/requests/ui/RequestModal.vue'
import { useRequests } from '~/features/requests/composables/useRequests'
import type { Priority, RequestStatus } from '~/features/requests/model/types'
import type { RequestsQuery } from '~/types/api'

const preferences = usePreferencesStore()
const requestUi = useRequestUiStore()
const route = useRoute()
const router = useRouter()
const lookups = useApiLookups()
const categoryOptions = computed(() => lookups.categories.data.value ?? [])
const customerOptions = computed(() => lookups.customers.data.value ?? [])
const { data: sessionData } = await useFetch<{user:{role:string}}>('/api/auth/me')
const canCreate = computed(() => ['Client','Operator','Admin'].includes(sessionData.value?.user.role ?? ''))
const assigneeOptions = computed(() => [...new Set((lookups.users.data.value ?? []).filter(user => user.role === 'Agent').map(user => user.name))])
const statuses: RequestStatus[] = ['Новая', 'Назначена', 'В работе', 'Ожидание', 'Эскалирована', 'Решена', 'Закрыта']
const priorities: Priority[] = ['Критический', 'Высокий', 'Обычный', 'Низкий']
const sortFields: NonNullable<RequestsQuery['sort']>[] = ['createdAt', 'title', 'priority', 'id']
const readSingleQuery = (value: unknown) => Array.isArray(value) ? String(value[0] ?? '') : String(value ?? '')
const initialStatus = readSingleQuery(route.query.status)
const initialPriority = readSingleQuery(route.query.priority)
const initialAssignee = readSingleQuery(route.query.assignee)
const initialSort = readSingleQuery(route.query.sort) as RequestsQuery['sort']
const initialOrder = readSingleQuery(route.query.order)
const searchInput = ref(readSingleQuery(route.query.search))
const status = ref(statuses.includes(initialStatus as RequestStatus) ? initialStatus : 'Все статусы')
const priority = ref(priorities.includes(initialPriority as Priority) ? initialPriority : 'Все приоритеты')
const assignee = ref(initialAssignee || 'Все исполнители')
const sort = ref<NonNullable<RequestsQuery['sort']>>(initialSort && sortFields.includes(initialSort) ? initialSort : 'createdAt')
const order = ref<NonNullable<RequestsQuery['order']>>(initialOrder === 'asc' ? 'asc' : 'desc')
const page = ref(Math.max(1, Number(readSingleQuery(route.query.page)) || 1))
const limit = 8
const debouncedSearch = useDebounce(searchInput, 350)
const showModal = ref(false)

const apiQuery = computed<RequestsQuery>(() => ({
  search: debouncedSearch.value.trim() || undefined,
  status: status.value !== 'Все статусы' ? status.value as RequestStatus : undefined,
  priority: priority.value !== 'Все приоритеты' ? priority.value as Priority : undefined,
  assignee: assignee.value !== 'Все исполнители' ? assignee.value : undefined,
  sort: sort.value,
  order: order.value,
  page: page.value,
  limit,
}))
const { data, requests, pending, error, refresh } = useRequests(apiQuery)
const total = computed(() => data.value?.total ?? 0)
const totalPages = computed(() => data.value?.totalPages ?? 0)
watch(() => data.value?.page, (actualPage) => {
  if (actualPage && actualPage !== page.value) page.value = actualPage
})
const errorCode = computed(() => {
  const fetchError = error.value as { statusCode?: number; status?: number } | null
  return fetchError?.statusCode ?? fetchError?.status
})
watch(errorCode, (code) => { if (code === 401) navigateTo('/login', { replace: true }) })
const errorMessage = computed(() => errorCode.value === 429
  ? 'Слишком много запросов. Подождите немного и попробуйте снова.'
  : errorCode.value === 500
    ? 'Внутренняя ошибка сервера. Данные не потеряны — повторите запрос.'
    : 'Не удалось загрузить заявки. Проверьте соединение и попробуйте ещё раз.')

watch([debouncedSearch, status, priority, assignee, sort, order], () => { page.value = 1 })
watch([debouncedSearch, status, priority, assignee, sort, order, page], async () => {
  const query: Record<string, string> = {}
  if (debouncedSearch.value.trim()) query.search = debouncedSearch.value.trim()
  if (status.value !== 'Все статусы') query.status = status.value
  if (priority.value !== 'Все приоритеты') query.priority = priority.value
  if (assignee.value !== 'Все исполнители') query.assignee = assignee.value
  if (sort.value !== 'createdAt') query.sort = sort.value
  if (order.value !== 'desc') query.order = order.value
  if (page.value > 1) query.page = String(page.value)
  if (route.query.mockError) query.mockError = String(route.query.mockError)
  await router.replace({ query })
})
watch(() => route.query, (query) => {
  const incomingSearch = readSingleQuery(query.search)
  if (incomingSearch !== debouncedSearch.value && searchInput.value === debouncedSearch.value) {
    searchInput.value = incomingSearch
  }
  const nextStatus = readSingleQuery(query.status)
  const nextPriority = readSingleQuery(query.priority)
  const nextAssignee = readSingleQuery(query.assignee)
  const nextSort = readSingleQuery(query.sort) as RequestsQuery['sort']
  const nextOrder = readSingleQuery(query.order)
  status.value = statuses.includes(nextStatus as RequestStatus) ? nextStatus : 'Все статусы'
  priority.value = priorities.includes(nextPriority as Priority) ? nextPriority : 'Все приоритеты'
  assignee.value = nextAssignee || 'Все исполнители'
  sort.value = nextSort && sortFields.includes(nextSort) ? nextSort : 'createdAt'
  order.value = nextOrder === 'asc' ? 'asc' : 'desc'
  page.value = Math.max(1, Number(readSingleQuery(query.page)) || 1)
})

const retryRequest = async () => {
  if (route.query.mockError) {
    const cleanQuery = { ...route.query }
    delete cleanQuery.mockError
    await router.replace({ query: cleanQuery })
    await nextTick()
    return // The reactive useFetch query performs the retry after the test flag is removed.
  }
  await refresh()
}
const resetFilters = () => {
  searchInput.value = ''
  status.value = 'Все статусы'
  priority.value = 'Все приоритеты'
  assignee.value = 'Все исполнители'
  sort.value = 'createdAt'
  order.value = 'desc'
  page.value = 1
}
const onCreate = async (value: { title: string; categoryId: number; customerId: number; description: string; priority: Priority }) => {
  try { await $fetch('/api/requests', { method: 'POST', body: value }); showModal.value = false; requestUi.setNotice('Заявка создана.'); await refresh() }
  catch (cause) { const e = cause as {data?:{statusMessage?:string}}; requestUi.setNotice(e.data?.statusMessage || 'Не удалось создать заявку.') }
}
</script>

<template>
  <section class="page-heading">
    <div><span class="eyebrow">WORKFLOW / ОБРАЩЕНИЯ</span><h1>Заявки</h1><p class="muted">Все обращения команды в одном месте</p></div>
    <button v-if="canCreate" class="btn btn-primary" @click="showModal = true">＋ Создать заявку</button>
  </section>

  <div v-if="requestUi.notice" class="panel action-notice" role="status">
    <span>{{ requestUi.notice }}</span>
    <NuxtLink v-if="requestUi.lastUndo" :to="`/requests/${requestUi.lastUndo.requestId}`" class="btn btn-outline">Открыть заявку для Undo</NuxtLink>
    <button class="notice-close" aria-label="Скрыть сообщение" @click="requestUi.clearNotice()">×</button>
  </div>
  <section class="filters panel">
    <label class="search-field">Поиск<input v-model="searchInput" type="search" placeholder="Номер или название заявки" /></label>
    <label>Статус<select v-model="status"><option>Все статусы</option><option v-for="s in statuses" :key="s">{{ s }}</option></select></label>
    <label>Приоритет<select v-model="priority"><option>Все приоритеты</option><option v-for="p in priorities" :key="p">{{ p }}</option></select></label>
    <label>Назначение<select v-model="assignee"><option>Все исполнители</option><option>Не назначен</option><option v-for="name in assigneeOptions" :key="name" :value="name">{{ name }}</option></select></label>
    <label>Сортировка<select v-model="sort"><option value="createdAt">По дате</option><option value="title">По названию</option><option value="priority">По приоритету</option><option value="id">По номеру</option></select></label>
    <label>Порядок<select v-model="order"><option value="desc">По убыванию</option><option value="asc">По возрастанию</option></select></label>
    <button class="btn btn-ghost reset-btn" @click="resetFilters">Сбросить</button>
  </section>

  <div class="results-line"><span>Найдено: <b>{{ total }}</b></span><span>Страница {{ data?.page ?? page }} из {{ Math.max(1, totalPages) }}</span></div>
  <div v-if="pending" class="request-skeleton-list" aria-label="Загрузка заявок" aria-live="polite">
    <div v-for="n in 5" :key="n" class="request-skeleton panel"><i></i><i></i><i></i></div>
  </div>
  <section v-else-if="error" class="panel state-panel" role="alert">
    <h2>Не удалось загрузить данные</h2><p>{{ errorMessage }}</p>
    <button class="btn btn-primary" @click="retryRequest">Повторить запрос</button>
  </section>
  <section v-else-if="requests.length === 0" class="panel state-panel empty-state">
    <h2>Ничего не найдено</h2><p>Измените поисковый запрос или сбросьте фильтры.</p><button class="btn btn-outline" @click="resetFilters">Сбросить фильтры</button>
  </section>
  <template v-else>
    <div :class="`request-list-density-${preferences.density}`"><RequestTable :items="requests" /></div>
    <nav v-if="totalPages > 1" class="pagination" aria-label="Страницы заявок">
      <button class="btn btn-outline" :disabled="page <= 1" @click="page--">Назад</button>
      <span>Страница {{ page }} / {{ totalPages }}</span>
      <button class="btn btn-outline" :disabled="page >= totalPages" @click="page++">Далее</button>
    </nav>
  </template>
  <RequestModal v-if="showModal" :categories="categoryOptions" :customers="customerOptions" @close="showModal = false" @create="onCreate" />
</template>

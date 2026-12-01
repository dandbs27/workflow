<script setup lang="ts">
import type { ApiCategory } from '~/types/api'
import type { Priority } from '~/features/requests/model/types'

const props = defineProps<{ categories?: ApiCategory[]; customers?: { id:number; name:string }[] }>()
const emit = defineEmits<{
  close: []
  create: [value: { title: string; categoryId: number; customerId: number; description: string; priority: Priority }]
}>()
const fallbackCategories = ['Доступ и учётные записи', 'Программное обеспечение', 'Инфраструктура', 'Оборудование', 'Сеть и безопасность']
const categoryOptions = computed(() => props.categories?.length
  ? props.categories.map((category) => category.name)
  : fallbackCategories)
const title = ref('')
const category = ref('Доступ и учётные записи')
const customerId = ref<number>(props.customers?.[0]?.id ?? 1)
const description = ref('')
const priority = ref<Priority>('Обычный')

watch(categoryOptions, (options) => {
  if (options.length && !options.includes(category.value)) category.value = options[0]!
}, { immediate: true })

const submit = () => {
  if (!title.value.trim() || !description.value.trim()) return
  emit('create', {
    title: title.value.trim(),
    categoryId: props.categories?.find((item) => item.name === category.value)?.id ?? 1,
    customerId: customerId.value,
    description: description.value.trim(),
    priority: priority.value
  })
}
const onKey = (event: KeyboardEvent) => {
  if (event.key === 'Escape') emit('close')
}
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <div class="modal-backdrop" @click.self="emit('close')">
    <section class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <button class="modal-close" aria-label="Закрыть" @click="emit('close')">×</button>
      <h2 id="modal-title">Новая заявка</h2>
      <p class="muted">Опишите проблему — оператор назначит исполнителя.</p>
      <form @submit.prevent="submit">
        <label>Название<input v-model="title" autofocus placeholder="Например, не работает почта" required /></label>
        <label>Клиент<select v-model.number="customerId"><option v-for="customer in customers" :key="customer.id" :value="customer.id">{{ customer.name }}</option></select></label>
        <label>Категория<select v-model="category"><option v-for="option in categoryOptions" :key="option">{{ option }}</option></select></label>
        <label>Описание<textarea v-model="description" rows="4" placeholder="Опишите, что произошло…" required /></label>
        <label>Приоритет<select v-model="priority"><option>Критический</option><option>Высокий</option><option>Обычный</option><option>Низкий</option></select></label>
        <div class="modal-actions">
          <button type="button" class="btn btn-outline" @click="emit('close')">Отмена</button>
          <button class="btn btn-primary" type="submit">Создать заявку</button>
        </div>
      </form>
    </section>
  </div>
</template>

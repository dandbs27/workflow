<script setup lang="ts">
const props = defineProps<{ error: { statusCode?: number; statusMessage?: string; message?: string } }>()
const isNotFound = computed(() => props.error.statusCode === 404)
useHead({ title: computed(() => isNotFound.value ? 'Страница не найдена — WorkFlow' : 'Ошибка — WorkFlow') })
useSeoMeta({ robots: 'noindex, nofollow' })
</script>
<template>
  <div class="public-shell">
    <header class="public-header"><NuxtLink to="/" class="brand">WorkFlow</NuxtLink><NuxtLink to="/help" class="text-link">Центр помощи</NuxtLink></header>
    <main class="public-content error-page">
      <span class="eyebrow">{{ isNotFound ? '404 · НЕ НАЙДЕНО' : 'WORKFLOW · ОШИБКА' }}</span>
      <h1>{{ isNotFound ? 'Такой страницы нет' : 'Не удалось открыть страницу' }}</h1>
      <p class="lead">{{ isNotFound ? 'Возможно, ссылка устарела или адрес был введён с ошибкой.' : 'Попробуйте обновить страницу или вернуться на главную.' }}</p>
      <div class="error-actions"><NuxtLink to="/" class="btn btn-primary">На главную</NuxtLink><NuxtLink to="/help" class="btn btn-outline">Центр помощи</NuxtLink></div>
    </main>
    <footer class="app-footer"><span>WorkFlow © 2026</span><NuxtLink to="/faq">FAQ</NuxtLink></footer>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'public' })
const route = useRoute()
throw createError({ statusCode: 404, statusMessage: `Страница ${route.path} не найдена`, fatal: true })
</script>
<template><main class="public-content"><h1>Страница не найдена</h1><p>Проверьте адрес или вернитесь на главную.</p><NuxtLink to="/">На главную</NuxtLink></main></template>

<script setup lang="ts">
definePageMeta({ layout: 'public' })
usePageSeo({ title: 'Статьи и руководства — WorkFlow', description: 'Практические руководства по созданию заявок, назначению исполнителей и управлению доступом в WorkFlow.', path: '/articles' })
const articles = [
  { title: 'Как создать заявку в WorkFlow', description: 'Описание, категория, приоритет и отслеживание обращения.', href: '/articles/creating-requests' },
  { title: 'Назначение исполнителя и статусы', description: 'Ответственность команды и этапы жизненного цикла заявки.', href: '/articles/assignment-and-statuses' },
  { title: 'Роли и доступ в WorkFlow', description: 'Права клиентов, исполнителей, операторов и администраторов.', href: '/articles/roles-and-access' }
]
</script>
<template><main class="public-content"><span class="eyebrow">БАЗА ЗНАНИЙ</span><h1>Статьи и руководства</h1><p class="lead">Практические инструкции для повседневной работы.</p><section class="help-grid"><NuxtLink v-for="article in articles" :key="article.href" :to="article.href" class="panel help-card"><h2>{{ article.title }}</h2><p>{{ article.description }}</p><span class="text-link">Читать статью →</span></NuxtLink></section></main></template>

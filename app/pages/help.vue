<script setup lang="ts">
definePageMeta({ layout: 'public' })
usePageSeo({ title: 'Центр помощи — WorkFlow', description: 'Руководства по созданию заявок, назначению исполнителей, статусам и управлению рабочим процессом WorkFlow.', path: '/help' })
const topics = [
  { title: 'Работа с заявками', text: 'Создание обращения, заполнение описания, выбор категории и приоритета.', href: '/articles/creating-requests', tag: 'Для клиентов и операторов' },
  { title: 'Назначение и статусы', text: 'Как выбрать исполнителя и правильно обновлять состояние заявки.', href: '/articles/assignment-and-statuses', tag: 'Для команды' },
  { title: 'Роли и доступ', text: 'Чем отличаются права клиента, исполнителя, оператора и администратора.', href: '/articles/roles-and-access', tag: 'Для администраторов' }
]
</script>
<template><main class="public-content"><span class="eyebrow">БАЗА ЗНАНИЙ</span><h1>Центр помощи</h1><p class="lead">Пошаговые материалы для уверенной работы с WorkFlow.</p><section class="help-grid"><NuxtLink v-for="topic in topics" :key="topic.href" :to="topic.href" class="panel help-card"><span class="eyebrow">{{ topic.tag }}</span><h2>{{ topic.title }}</h2><p>{{ topic.text }}</p><span class="text-link">Читать руководство →</span></NuxtLink></section><p class="help-callout">Сначала ищете быстрый ответ? <NuxtLink to="/faq">Откройте FAQ →</NuxtLink></p></main></template>

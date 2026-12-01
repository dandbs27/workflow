<script setup lang="ts">import type { Priority } from '~/features/requests/model/types'; defineProps<{priority:Priority}>()</script>
<template><span class="priority" :class="'priority-'+priority.toLowerCase()"><span>{{ priority==='Критический'?'⚠':priority==='Высокий'?'⌃':priority==='Обычный'?'＝':'⌄' }}</span>{{ priority }}</span></template>

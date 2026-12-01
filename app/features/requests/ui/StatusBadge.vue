<script setup lang="ts">import type { RequestStatus } from '~/features/requests/model/types'; defineProps<{status:RequestStatus}>()</script>
<template><span class="status-badge" :class="'status-'+status.toLowerCase().replaceAll(' ','-')"><i></i>{{ status }}</span></template>

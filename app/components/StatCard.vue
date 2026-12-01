<script setup lang="ts">defineProps<{label:string;value:number|string;hint:string;accent?:string}>()</script>
<template><article class="stat-card"><span class="muted">{{ label }}</span><strong :class="accent">{{ value }}</strong><small>{{ hint }}</small></article></template>

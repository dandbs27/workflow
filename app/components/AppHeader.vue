<script setup lang="ts">
const router = useRouter()
async function logout(){ await $fetch("/api/auth/logout", { method: "POST" }); await clearNuxtData(); await router.replace("/login") }
const route = useRoute()
const { data: session } = await useFetch<{user:{role:string}}>('/api/auth/me')
const menuOpen = ref(false)
const links = computed(() => [{to:'/dashboard',label:'Обзор'},{to:'/requests',label:'Заявки'},{to:'/notifications',label:'Уведомления'}, ...(['Admin'].includes(session.value?.user.role ?? '') ? [{to:'/admin/sla',label:'SLA'}] : []), ...(['Admin','Operator'].includes(session.value?.user.role ?? '') ? [{to:'/admin/analytics',label:'Аналитика'}] : [])])
const closeMenu = () => { menuOpen.value = false }
onMounted(() => { const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') closeMenu() }; window.addEventListener('keydown', onKey); onBeforeUnmount(() => window.removeEventListener('keydown', onKey)) })
</script>
<template><header class="app-header"><NuxtLink to="/dashboard" class="brand">WorkFlow</NuxtLink><button class="mobile-menu" type="button" :aria-expanded="menuOpen" aria-label="Открыть меню" @click="menuOpen=!menuOpen">☰</button><nav class="main-nav" :class="{ 'is-open': menuOpen }"><NuxtLink v-for="link in links" :key="link.to" :to="link.to" :class="{active:route.path.startsWith(link.to)}" @click="closeMenu">{{ link.label }}</NuxtLink><NuxtLink to="/profile" class="user-chip" @click="closeMenu"><span class="avatar">АК</span><span>Анна Кузнецова</span></NuxtLink></nav><button class="btn btn-outline" type="button" @click="logout">Выйти</button></header></template>

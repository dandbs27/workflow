<script setup lang="ts">
const preferences = usePreferencesStore()
const { data: session } = await useFetch<{user:{name:string;email:string;role:string}}>('/api/auth/me')
const name = computed(() => session.value?.user.name ?? '')
const email = computed(() => session.value?.user.email ?? '')
const logout = async () => { await $fetch('/api/auth/logout', { method: 'POST' }); await clearNuxtData(); await navigateTo('/login', { replace: true }) }
</script>

<template>
  <section class="page-heading"><div><span class="eyebrow">WORKFLOW / АККАУНТ</span><h1>Профиль</h1><p class="muted">Ваши данные и настройки интерфейса</p></div></section>
  <div class="profile-grid">
    <section class="panel profile-card">
      <div class="profile-avatar">АК</div><h2>Личные данные</h2>
      <div>
        <label>Имя<input :value="name" readonly /></label>
        <label>Электронная почта<input :value="email" type="email" readonly /></label>
        <div class="role-line"><span class="muted">Роль</span><b>{{ session?.user.role }}</b></div>
        
      </div>
    </section>
    <section class="panel profile-card">
      <h2>Настройки интерфейса</h2>
      <label>Плотность списка
        <select :value="preferences.density" @change="preferences.setDensity(($event.target as HTMLSelectElement).value as 'comfortable' | 'compact')">
          <option value="comfortable">Комфортная</option><option value="compact">Компактная</option>
        </select>
      </label>
      <label class="preference-toggle"><input type="checkbox" :checked="preferences.showTimeline" @change="preferences.setShowTimeline(($event.target as HTMLInputElement).checked)" /> Показывать историю заявки</label>
      <p class="muted">Настройки сохраняются в браузере и восстанавливаются после обновления страницы.</p>
      <button class="btn btn-outline danger-btn" @click="logout">Выйти из аккаунта</button>
    </section>
  </div>
</template>

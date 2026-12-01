export default defineNuxtPlugin((nuxtApp) => {
  const preferences = usePreferencesStore()
  // Read browser storage only after Vue has completed hydration. The server and
  // the first client render therefore use the same deterministic defaults.
  nuxtApp.hook('app:mounted', () => {
    preferences.hydrate()
    watch(
      () => [preferences.density, preferences.showTimeline] as const,
      () => preferences.persist(),
      { deep: true }
    )
  })
})

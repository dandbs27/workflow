export default defineNuxtRouteMiddleware(async (to) => {
  // Public content routes must be crawlable and readable without a session.
  if (to.meta.layout === 'public' || to.path === '/' || to.path === '/login') return
  try {
    await useRequestFetch()('/api/auth/me')
  } catch {
    // Never allow cached private pages to be entered through client-side history.
    return navigateTo('/login', { replace: true })
  }
})

export default defineNuxtConfig({
  compatibilityDate: '2026-11-26',
  devtools: { enabled: true },
  modules: ['@pinia/nuxt'],
  css: ['~/assets/css/main.css'],
  typescript: { strict: true, typeCheck: true },
  runtimeConfig: { databaseUrl: process.env.DATABASE_URL || '', public: { siteUrl: process.env.NUXT_PUBLIC_SITE_URL || 'https://workflow.example' } },
  routeRules: {
    '/': { prerender: true },
    '/faq': { prerender: true },
    '/help': { prerender: true },
    '/articles': { prerender: true },
    '/articles/creating-requests': { prerender: true },
    '/articles/assignment-and-statuses': { prerender: true },
    '/articles/roles-and-access': { prerender: true },
    '/login': { ssr: true },
    '/dashboard': { ssr: true, headers: { 'cache-control': 'private, no-store' } },
    '/requests/**': { ssr: true, headers: { 'cache-control': 'private, no-store' } },
    '/profile': { ssr: true, headers: { 'cache-control': 'private, no-store' } },
    '/admin/**': { ssr: true, headers: { 'cache-control': 'private, no-store' } },
    '/notifications': { ssr: true, headers: { 'cache-control': 'private, no-store' } },
    '/api/**': { headers: { 'cache-control': 'no-store' } }
  },
  app: { head: { title: 'WorkFlow — поддержка без потерь', meta: [{ name: 'description', content: 'Система управления сервисными заявками WorkFlow' }] } }
})

const DEFAULT_SITE_URL = 'https://workflow.example'

export function usePageSeo(options: { title: string; description: string; path: string; type?: 'website' | 'article' }) {
  const config = useRuntimeConfig()
  const siteUrl = String(config.public.siteUrl || DEFAULT_SITE_URL).replace(/\/$/, '')
  const canonical = `${siteUrl}${options.path}`
  useSeoMeta({
    title: options.title,
    description: options.description,
    ogTitle: options.title,
    ogDescription: options.description,
    ogType: options.type || 'website',
    ogUrl: canonical,
    ogSiteName: 'WorkFlow',
    ogLocale: 'ru_RU',
    twitterCard: 'summary_large_image'
  })
  useHead({ link: [{ rel: 'canonical', href: canonical }] })
}

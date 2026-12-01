import { writeFileSync } from 'node:fs'
const base = (process.env.NUXT_PUBLIC_SITE_URL || 'https://workflow.example').replace(/\/$/, '')
const paths = [
  ['/', 'weekly', '1.0'], ['/faq', 'monthly', '0.7'], ['/help', 'monthly', '0.8'],
  ['/articles', 'monthly', '0.8'], ['/articles/creating-requests', 'monthly', '0.7'],
  ['/articles/assignment-and-statuses', 'monthly', '0.7'], ['/articles/roles-and-access', 'monthly', '0.7']
]
const urls = paths.map(([path, freq, priority]) => `  <url><loc>${base}${path}</loc><changefreq>${freq}</changefreq><priority>${priority}</priority></url>`).join('\n')
writeFileSync(new URL('../public/sitemap.xml', import.meta.url), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`)
writeFileSync(new URL('../public/robots.txt', import.meta.url), `User-agent: *\nAllow: /\nDisallow: /dashboard\nDisallow: /requests\nDisallow: /profile\n\nSitemap: ${base}/sitemap.xml\n`)
console.log(`Generated sitemap and robots.txt for ${base} (${paths.length} public URLs).`)

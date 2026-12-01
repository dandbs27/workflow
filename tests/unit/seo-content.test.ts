import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const root = process.cwd()
const read = (path: string) => readFileSync(resolve(root, path), 'utf8')

describe('public SSR and SEO regression checks', () => {
  it('keeps all public entry pages and article routes in the app', () => {
    for (const path of ['app/pages/index.vue', 'app/pages/faq.vue', 'app/pages/help.vue', 'app/pages/articles/index.vue', 'app/pages/articles/[slug].vue']) {
      expect(() => read(path)).not.toThrow()
    }
  })

  it('defines page-specific SEO metadata for every public content route', () => {
    for (const path of ['app/pages/index.vue', 'app/pages/faq.vue', 'app/pages/help.vue', 'app/pages/articles/index.vue', 'app/pages/articles/[slug].vue']) {
      const source = read(path)
      expect(source).toContain('usePageSeo')
      expect(source).toContain('description:')
      expect(source).toContain('path:')
    }
  })

  it('returns a real 404 for an unknown article slug', () => {
    expect(read('app/pages/articles/[slug].vue')).toContain('statusCode: 404')
  })

  it('does not read localStorage before the first client hydration completes', () => {
    const plugin = read('app/plugins/preferences.client.ts')
    expect(plugin).toContain("hook('app:mounted'")
    expect(plugin.indexOf("hook('app:mounted'")).toBeLessThan(plugin.indexOf('preferences.hydrate()'))
  })

  it('does not reintroduce a render-blocking remote font import', () => {
    expect(read('app/assets/css/main.css')).not.toMatch(/@import\s+url\(['"]https?:\/\//i)
  })

  it('includes all public article URLs in the generated sitemap source', () => {
    const generator = read('scripts/generate-sitemap.mjs')
    for (const slug of ['creating-requests', 'assignment-and-statuses', 'roles-and-access']) expect(generator).toContain(slug)
  })
})

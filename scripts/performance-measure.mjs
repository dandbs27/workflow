const base = (process.env.PERF_BASE_URL || 'http://127.0.0.1:3000').replace(/\/$/, '')
const paths = ['/', '/faq', '/help', '/articles', '/articles/creating-requests', '/articles/assignment-and-statuses', '/articles/roles-and-access']
const results = []
for (const path of paths) {
  const started = performance.now()
  const response = await fetch(`${base}${path}`, { headers: { 'accept-encoding': 'identity' } })
  const html = await response.text()
  const elapsed = performance.now() - started
  const title = html.match(/<title>([^<]+)<\/title>/i)?.[1] || '(missing title)'
  const h1 = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)?.[1]?.replace(/<[^>]+>/g, '').trim() || '(missing h1)'
  const canonical = html.match(/<link[^>]+rel="canonical"[^>]+href="([^"]+)"/i)?.[1] || '(missing canonical)'
  const assetRefs = [
    ...[...html.matchAll(/<script[^>]+src="([^"]+\.js(?:\?[^\"]*)?)"/gi)].map(match => match[1]),
    ...[...html.matchAll(/<link[^>]+rel="modulepreload"[^>]+href="([^"]+\.js(?:\?[^\"]*)?)"/gi)].map(match => match[1])
  ]
  const assets = [...new Set(assetRefs)]
  let initialJsBytes = 0
  for (const asset of assets) {
    const assetResponse = await fetch(new URL(asset, base))
    if (!assetResponse.ok) throw new Error(`Could not fetch JS asset ${asset}: HTTP ${assetResponse.status}`)
    initialJsBytes += Buffer.byteLength(await assetResponse.text())
  }
  const ok = response.status === 200 && !html.includes('__nuxt_error') && h1 !== '(missing h1)' && title !== '(missing title)' && canonical !== '(missing canonical)' && initialJsBytes <= 500_000
  results.push({ path, status: response.status, ttfbAndDownloadMs: Number(elapsed.toFixed(1)), htmlBytes: Buffer.byteLength(html), initialJsFiles: assets.length, initialJsBytes, title, h1, canonical, pass: ok })
}
console.table(results)
const failures = results.filter(r => !r.pass)
console.log(`\nSSR content checks: ${results.length - failures.length}/${results.length} passed; initial JS budget: <= 500,000 decoded bytes per page.`)
if (failures.length) process.exitCode = 1

import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
const root = process.cwd()
const ignored = new Set(['.git', 'node_modules', '.nuxt', '.output', 'storage', 'playwright-report', 'test-results'])
const forbiddenNames = /^(id_rsa|id_ed25519|.*\.(pem|p12|pfx|key))$/i
const secretPatterns = [
  /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,
  /gh[pousr]_[A-Za-z0-9_]{30,}/,
  /AKIA[0-9A-Z]{16}/,
  /xox[baprs]-[A-Za-z0-9-]{20,}/
]
const findings = []
function walk(dir) {
  for (const name of readdirSync(dir)) {
    if (ignored.has(name)) continue
    const path = join(dir, name)
    const rel = relative(root, path)
    const stat = statSync(path)
    if (stat.isDirectory()) walk(path)
    else {
      if ((name.startsWith('.env.') && name !== '.env.example') || name === '.env' || forbiddenNames.test(name)) findings.push(`${rel}: секретный файл не должен попадать в репозиторий`)
      if (stat.size > 2_000_000) continue
      const content = readFileSync(path, 'utf8')
      if (secretPatterns.some(pattern => pattern.test(content))) findings.push(`${rel}: обнаружен шаблон секретного значения`)
    }
  }
}
walk(root)
if (findings.length) {
  console.error('Secret scan failed:\n' + findings.join('\n'))
  process.exit(1)
}
console.log('Secret scan passed: no private-key files or recognized token patterns found. .env.example is allowed; real .env files are ignored.')

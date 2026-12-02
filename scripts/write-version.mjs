import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const sha = process.env.GITHUB_SHA
  || execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim()

const payload = {
  sha,
  builtAt: new Date().toISOString(),
  source: process.env.GITHUB_ACTIONS ? 'github-actions' : 'local',
}

const outDir = resolve(process.cwd(), 'dist')
mkdirSync(outDir, { recursive: true })
writeFileSync(resolve(outDir, 'version.json'), JSON.stringify(payload))
console.log(`[version] ${payload.sha} ${payload.builtAt}`)
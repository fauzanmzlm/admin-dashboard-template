// Makes the starter version: the shared parts of the template, plus the files in `starter`.
// Run it with `npm run starter`. It writes to `dist-starter`, and replaces what was there.
import { cpSync, readFileSync, rmSync, writeFileSync } from 'node:fs'

const out = 'dist-starter'
const shared = [
  'src/lib', 'src/ui', 'src/shell', 'src/pages/auth', 'src/pages/settings', 'src/pages/team', 'src/pages/theme.tsx', 'src/pages/notifications.tsx', 'src/pages/audit.tsx', 'src/main.tsx', 'src/app.tsx', 'src/malaysia.ts', 'src/languages', 'src/styles.css', 'src/theme.ts', 'scripts/find-words.mjs',
  'tests/theme.test.ts', 'tests/api.test.ts', 'tests/malaysia.test.ts', 'tests/setup.ts', 'vitest.config.ts', '.gitignore', 'playwright.config.ts', 'tsconfig.json', 'vite.config.ts',
]
rmSync(out, { recursive: true, force: true })
for (const path of shared) cpSync(path, `${out}/${path}`, { recursive: true })
// The assistant is only in the full version.
rmSync(`${out}/src/lib/assistant.ts`)
cpSync('starter', out, { recursive: true })

const { scripts, devDependencies, dependencies, engines, type } = JSON.parse(readFileSync('package.json', 'utf8'))
delete scripts.starter
delete scripts.licences
// Only the icon page in the full version lists every icon.
delete devDependencies['@phosphor-icons/core']
writeFileSync(`${out}/package.json`, `${JSON.stringify({ name: 'your-app', version: '0.1.0', private: true, type, engines, scripts, dependencies, devDependencies }, null, 2)}\n`)
console.log(`The starter version is in ${out}`)

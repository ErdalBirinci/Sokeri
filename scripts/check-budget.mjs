#!/usr/bin/env node
/**
 * The published site is a static page whose whole point is that it loads fast
 * and works offline, so its weight is a budget, not an accident. These numbers
 * are set a little above the current build and are meant to catch a regression
 * (a new dependency, an unoptimised screenshot) rather than to be aspirational.
 */
import { readdir, stat } from 'node:fs/promises'
import { extname, join, relative } from 'node:path'

const DIST = 'dist'
const KIB = 1024

const BUDGET = {
  // Raised from 1200 KiB when the PNG icon set (Apple touch, legacy favicon,
  // Android and maskable) was added: those files are 45 KiB of the total and
  // are cached once rather than per visit. The headroom this leaves is for
  // screenshot and copy changes, not for a new dependency.
  // Raised from 1250 KiB when SokeriID's three preview screenshots were added
  // (~134 KiB): the ceiling follows the tool count, and the headroom stays for
  // copy and image changes rather than for a new dependency.
  total: 1420 * KIB,
  scripts: 780 * KIB,
  asset: 512 * KIB,
  preview: 60 * KIB,
  // Raised from 340 KiB when SokeriID's three screenshots joined the other tools'
  // eleven: the gallery grows with every new tool, so the ceiling tracks it
  // rather than pretending the set stays the same size.
  previews: 480 * KIB,
  social: 300 * KIB,
  icon: 32 * KIB,
}

async function listFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true })
  const nested = await Promise.all(
    entries.map((entry) => {
      const path = join(dir, entry.name)
      return entry.isDirectory() ? listFiles(path) : Promise.resolve([path])
    }),
  )
  return nested.flat()
}

const files = await listFiles(DIST).catch(() => {
  console.error('No dist directory. Run `npm run build` first.')
  process.exit(1)
})

const measured = await Promise.all(
  files.map(async (file) => ({ path: relative(DIST, file).split('\\').join('/'), bytes: (await stat(file)).size })),
)
measured.sort((a, b) => b.bytes - a.bytes)

const sum = (list) => list.reduce((total, file) => total + file.bytes, 0)
const kib = (bytes) => `${(bytes / KIB).toFixed(1)} KiB`

const scripts = measured.filter((file) => ['.js', '.css'].includes(extname(file.path)))
const previews = measured.filter((file) => file.path.startsWith('preview/'))
const social = measured.filter((file) => file.path === 'og.jpg')
const icons = measured.filter((file) => /^(?:apple-touch-icon|favicon-32|icon-[\w-]+)\.png$/.test(file.path))

const failures = []
const check = (label, bytes, limit) => {
  if (bytes > limit) failures.push(`${label} is ${kib(bytes)}, over the ${kib(limit)} budget`)
}

console.log('Largest files in dist:')
for (const file of measured.slice(0, 8)) console.log(`  ${kib(file.bytes).padStart(10)}  ${file.path}`)
console.log(
  `\nTotal ${kib(sum(measured))} of ${kib(BUDGET.total)} · scripts ${kib(sum(scripts))} of ${kib(
    BUDGET.scripts,
  )} · previews ${kib(sum(previews))} of ${kib(BUDGET.previews)}`,
)

check('the whole site', sum(measured), BUDGET.total)
check('all scripts and styles', sum(scripts), BUDGET.scripts)
check('all preview images', sum(previews), BUDGET.previews)
for (const file of measured) {
  if (extname(file.path) === '.js' || extname(file.path) === '.css') check(file.path, file.bytes, BUDGET.asset)
}
for (const file of previews) check(file.path, file.bytes, BUDGET.preview)
for (const file of social) check(file.path, file.bytes, BUDGET.social)
for (const file of icons) check(file.path, file.bytes, BUDGET.icon)

if (failures.length) {
  console.error('\nBudget exceeded:')
  for (const failure of failures) console.error(`  - ${failure}`)
  process.exit(1)
}

console.log('\nEvery budget is met.')

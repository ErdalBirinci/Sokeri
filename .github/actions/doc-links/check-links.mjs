#!/usr/bin/env node
/**
 * Every link on the published pages, checked once: internal paths against the
 * built site (a typo in a relative href is invisible until someone clicks it)
 * and external URLs against the network (a tool's site or repository rename
 * leaves a dead link behind otherwise).
 *
 * No dependencies: this runs on a bare runner with Node's own fetch.
 */
import { readdir, readFile, stat } from 'node:fs/promises'
import { extname, join, relative } from 'node:path'

const args = process.argv.slice(2)
const option = (name, fallback) => {
  const index = args.indexOf(`--${name}`)
  return index === -1 ? fallback : args[index + 1]
}

const dir = option('dir', 'dist')
const base = option('base', '/SokeriLabs/')
const timeout = Number(option('timeout', '20000'))
const concurrency = Number(option('concurrency', '6'))
const ignored = new Set(option('ignore', '').split(',').filter(Boolean))

const asPosix = (path) => path.split('\\').join('/')

const SKIP_DIRECTORIES = new Set(['node_modules', 'dist-ssr', 'test-results', 'playwright-report'])

// A repository can be checked in place when it has no build step (a static
// site published from its own root), so the walk skips what a visitor can never
// request: hidden directories (.git, .github), dependencies and build caches.
async function listFiles(root) {
  const entries = await readdir(root, { withFileTypes: true })
  const nested = await Promise.all(
    entries
      .filter((entry) => !SKIP_DIRECTORIES.has(entry.name) && !entry.name.startsWith('.'))
      .map((entry) => {
        const path = join(root, entry.name)
        return entry.isDirectory() ? listFiles(path) : Promise.resolve([path])
      }),
  )
  return nested.flat()
}

const builtFiles = await listFiles(dir).catch(() => {
  console.error(`No ${dir} directory. Build the site first.`)
  process.exit(1)
})
const htmlFiles = builtFiles.filter((file) => extname(file) === '.html')
// The tools' live and repository links are data rendered by the page, so they
// only exist in the built script — reading it is what keeps those claims checked.
const scriptFiles = builtFiles.filter((file) => extname(file) === '.js')

if (htmlFiles.length === 0) {
  console.error(`No HTML found in ${dir}.`)
  process.exit(1)
}

/** The href/src values in one page, resolved to what the visitor would request. */
function linksIn(html) {
  const found = []
  // <link href> is metadata (stylesheet, icon, canonical), not something a
  // visitor follows. A canonical URL points at the deployed address of the very
  // page being checked, so it can only fail before that page is published.
  const body = html.replace(/<link\b[^>]*>/gi, '')
  for (const match of body.matchAll(/\b(?:href|src)\s*=\s*"([^"]*)"/g)) {
    const value = match[1].trim()
    if (!value || value.startsWith('#') || /^(?:data|mailto|tel|javascript):/i.test(value)) continue
    found.push(value)
  }
  return found
}

const internal = new Map()
const remote = new Set()

for (const file of htmlFiles) {
  const page = `/${asPosix(relative(dir, file))}`
  for (const link of linksIn(await readFile(file, 'utf8'))) {
    const url = new URL(link, `https://site.invalid${base}${page.replace(/^\//, '')}`)
    if (url.origin !== 'https://site.invalid') {
      if (!ignored.has(link) && !ignored.has(url.origin)) remote.add(url.href)
      continue
    }
    if (!url.pathname.startsWith(base)) {
      internal.set(url.pathname, [...(internal.get(url.pathname) ?? []), `${page} (${link})`])
      continue
    }
    internal.set(url.pathname, [...(internal.get(url.pathname) ?? []), page])
  }
}

for (const file of scriptFiles) {
  const text = await readFile(file, 'utf8')
  for (const match of text.matchAll(/https?:\/\/[^\s"'`)\\<>]+/g)) {
    const url = match[0].replace(/[.,;]+$/, '')
    // The scan is textual, so it also finds template literals and comments
    // (`http://localhost:${port}`). Those are not links: skip what does not
    // parse instead of failing the whole check.
    let parsed
    try {
      parsed = new URL(url)
    } catch {
      continue
    }
    // Example strings in a bundle ("https://a@b", an e-mail address used in a
    // test) parse as URLs but no visitor can click them: a public hostname
    // has a dot in it.
    if (!parsed.hostname.includes('.')) continue
    if (!ignored.has(url) && !ignored.has(parsed.origin)) remote.add(url)
  }
}

const exists = async (path) => {
  try {
    const info = await stat(path)
    return info.isFile() || info.isDirectory()
  } catch {
    return false
  }
}

const failures = []

for (const [pathname, pages] of internal) {
  const target = join(dir, pathname.slice(base.length))
  const candidates = pathname.endsWith('/')
    ? [join(target, 'index.html')]
    : [target, `${target}.html`, join(target, 'index.html')]
  let found = false
  for (const candidate of candidates) if (await exists(candidate)) found = true
  if (!found) failures.push(`${pathname} (linked from ${[...new Set(pages)].join(', ')}) does not exist`)
}

// A runner is a datacenter address, and some hosts answer it with a wall rather
// than a page: a 403, a 429 or a 503 from a rate limiter says nothing about
// whether the link works for a person. Those are reported and not failed; a
// 404 or a 410 is the server saying the page is gone, and that is a failure.
const BLOCKED_BY_HOST = new Set([401, 403, 405, 408, 429])
const transient = (status) => status >= 500

async function reachable(url) {
  for (let attempt = 1; attempt <= 2; attempt += 1) {
    try {
      const response = await fetch(url, {
        redirect: 'follow',
        signal: AbortSignal.timeout(timeout),
        headers: { 'user-agent': 'Sokeri link check (+https://erdalbirinci.github.io/SokeriLabs/)' },
      })
      await response.body?.cancel()
      if (response.status < 400) return null
      if (BLOCKED_BY_HOST.has(response.status) || transient(response.status)) {
        return { warning: `${url} answered ${response.status} to an automated client, so it was not verified` }
      }
      if (attempt === 2) return { failure: `${url} answered ${response.status}` }
    } catch (error) {
      if (attempt === 2) return { failure: `${url} could not be reached (${error.cause?.code ?? error.name})` }
    }
    await new Promise((resolve) => setTimeout(resolve, 1000 * attempt))
  }
  return { failure: `${url} could not be reached` }
}

const queue = [...remote]
const results = []
const worker = async () => {
  for (let next = queue.shift(); next; next = queue.shift()) results.push(await reachable(next))
}
await Promise.all(Array.from({ length: Math.min(concurrency, queue.length) }, worker))

const warnings = []
for (const result of results) {
  if (result?.failure) failures.push(result.failure)
  if (result?.warning) warnings.push(result.warning)
}

console.log(
  `${htmlFiles.length} pages · ${internal.size} internal paths · ${remote.size} external URLs checked`,
)

if (warnings.length) {
  console.log('\nNot verified (the host refuses automated clients):')
  for (const warning of warnings) console.log(`  - ${warning}`)
}

if (failures.length) {
  console.error('\nBroken links:')
  for (const failure of failures) console.error(`  - ${failure}`)
  process.exit(1)
}

console.log('Every link resolves.')

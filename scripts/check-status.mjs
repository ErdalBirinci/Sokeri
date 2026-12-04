#!/usr/bin/env node
/**
 * Each tool's site publishes status.json, and the project cards read it for the
 * version chip. A missing or malformed file does not break the page — the chip
 * simply disappears — so it can go unnoticed for weeks. This check asks every
 * published site for the file and compares it with what the page claims: the
 * tool's name, its live URL and a version string.
 *
 * It talks to the network, so it runs on the weekly schedule rather than on
 * every pull request.
 */
import { readFile } from 'node:fs/promises'

const SOURCE = 'src/data/projects.ts'

// Tools that do not publish a status.json yet, so their card has no version
// chip. They are named here rather than silently skipped: a 404 for any other
// tool still fails, because that means a published badge went missing.
const WITHOUT_STATUS = new Set(['SokeriID'])

// Each project object has one `name` before its `live` URL; the lazy match
// pairs them without needing a TypeScript parser.
const source = await readFile(SOURCE, 'utf8')
const projects = [...source.matchAll(/name: '([^']+)',[\s\S]*?live: '([^']+)'/g)].map((match) => ({
  name: match[1],
  live: match[2],
}))

// The regex is lazy, so it can stop early without saying so. Counting the ids
// independently proves every project object was paired with its live URL.
const expected = [...source.matchAll(/^ {4}id: '/gm)].length
if (projects.length !== expected) {
  console.error(`Expected ${expected} projects in ${SOURCE}, found ${projects.length}.`)
  process.exit(1)
}

const failures = []
const lines = []
let skipped = 0
const VERSION = /^\d+\.\d+\.\d+(?:[-+][0-9A-Za-z.-]+)?$/

async function check({ name, live }) {
  const url = new URL('status.json', live).href
  try {
    const response = await fetch(url, {
      cache: 'no-store',
      headers: { 'cache-control': 'no-cache' },
      signal: AbortSignal.timeout(15_000),
    })
    if (response.status === 404 && WITHOUT_STATUS.has(name)) {
      skipped += 1
      lines.push(`SKIP ${name.padEnd(16)} no status.json yet`)
      return
    }
    if (response.status !== 200) throw new Error(`HTTP ${response.status}`)

    const type = (response.headers.get('content-type') ?? '').split(';')[0].trim()
    if (type !== 'application/json') throw new Error(`content-type ${type || '(none)'}`)

    const status = await response.json()
    if (status.name !== name) throw new Error(`name is "${status.name}", expected "${name}"`)
    if (status.url !== live) throw new Error(`url is "${status.url}", expected "${live}"`)
    if (typeof status.version !== 'string' || !VERSION.test(status.version)) {
      throw new Error(`version is "${status.version}"`)
    }

    lines.push(`OK   ${name.padEnd(16)} ${status.version.padEnd(10)} ${url}`)
  } catch (error) {
    failures.push(`${name}: ${error.message}`)
  }
}

await Promise.all(projects.map(check))

for (const line of lines.sort()) console.log(line)
if (failures.length) {
  console.error('\nA published version badge is not readable:')
  for (const failure of failures.sort()) console.error(`  - ${failure}`)
  process.exit(1)
}
console.log(
  `\n${projects.length - skipped} of ${projects.length} status.json files report the name, URL and version the page shows.`,
)

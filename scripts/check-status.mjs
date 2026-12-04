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
const VERSION = /^\d+\.\d+\.\d+(?:[-+][0-9A-Za-z.-]+)?$/

async function check({ name, live }) {
  const url = new URL('status.json', live).href
  try {
    const response = await fetch(url, {
      cache: 'no-store',
      headers: { 'cache-control': 'no-cache' },
      signal: AbortSignal.timeout(15_000),
    })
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
  `\n${projects.length} status.json files report the name, URL and version the page shows.`,
)

#!/usr/bin/env node
/**
 * The README shows the site, and nothing else opens a browser to prove those
 * images still show what the site renders. They drifted once already: the
 * screenshots were captured before a layout change and stayed in the repository
 * for weeks.
 *
 * docs/screenshots/source.json records the site the images came from and a hash
 * of each image. This script fails when the site no longer matches, so "the
 * screenshots are current" is a check rather than a memory.
 *
 * The recorded hash covers what the page renders, not every published byte: the
 * favicon set, the manifest and the social card can change without moving a
 * pixel, and demanding a re-capture for them would train everyone to accept
 * without looking. It is also not a dist hash: a Windows checkout writes CRLF
 * into the copied HTML, so that could never be recorded once for everyone.
 *
 * After re-capturing the images, run `npm run screenshots:accept`.
 */
import { createHash } from 'node:crypto'
import { readdir, readFile, stat, writeFile } from 'node:fs/promises'
import { join, relative } from 'node:path'

// Everything that decides what the page renders: components, styles, data and
// fonts under src/, the entry HTML, the preview images drawn in the cards, and
// the two plain-HTML legal pages the README captures.
const SOURCES = ['index.html', 'src', 'public/preview', 'public/privacy.html', 'public/disclaimer.html']
const SHOTS = 'docs/screenshots'
const MANIFEST = join(SHOTS, 'source.json')
const README = 'README.md'

const accept = process.argv.includes('--write')
const toPosix = (path) => path.split('\\').join('/')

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

const sha256 = async (file) => createHash('sha256').update(await readFile(file)).digest('hex')

// A Windows checkout writes CRLF, so text is hashed with LF endings; images and
// fonts are hashed as bytes.
const TEXT_FILES = /\.(?:html|css|js|jsx|mjs|ts|tsx|json|xml|webmanifest|svg|txt)$/
const normalized = async (file) => {
  const bytes = await readFile(file)
  return TEXT_FILES.test(file) ? Buffer.from(bytes.toString('utf8').replace(/\r\n/g, '\n')) : bytes
}

async function sourceHash() {
  const files = (
    await Promise.all(
      SOURCES.map(async (source) =>
        (await stat(source)).isDirectory() ? listFiles(source) : [source],
      ),
    )
  )
    .flat()
    .map(toPosix)
    .sort()
  const hash = createHash('sha256')
  for (const file of files) {
    const bytes = await normalized(file)
    hash.update(file)
    hash.update(bytes)
  }
  return hash.digest('hex')
}

/** Every image the README embeds, as repository-relative paths. */
async function readmeImages() {
  const text = await readFile(README, 'utf8')
  const paths = new Set()
  for (const match of text.matchAll(/(?:src|href)="([^"]+\.(?:png|jpe?g|webp|gif|mp4))"/g)) {
    if (!/^https?:/.test(match[1])) paths.add(match[1])
  }
  return [...paths]
}

let sourceSha
try {
  sourceSha = await sourceHash()
} catch {
  console.error('The site sources are missing. Run this from the repository root.')
  process.exit(1)
}

const images = Object.fromEntries(
  await Promise.all(
    (await listFiles(SHOTS))
      .filter((file) => file !== MANIFEST)
      .sort()
      .map(async (file) => [toPosix(relative(SHOTS, file)), await sha256(file)]),
  ),
)

if (accept) {
  await writeFile(MANIFEST, `${JSON.stringify({ sourceSha, images }, null, 2)}\n`)
  console.log(`Recorded ${Object.keys(images).length} images against build ${sourceSha.slice(0, 12)}.`)
  process.exit(0)
}

let recorded
try {
  recorded = JSON.parse(await readFile(MANIFEST, 'utf8'))
} catch {
  console.error(`Missing ${MANIFEST}. Run \`npm run screenshots:accept\`.`)
  process.exit(1)
}

const problems = []

if (recorded.sourceSha !== sourceSha) {
  problems.push(
    `the site changed since the screenshots were captured (recorded ${recorded.sourceSha.slice(
      0,
      12,
    )}, build ${sourceSha.slice(0, 12)})`,
  )
}

for (const [name, hash] of Object.entries(recorded.images ?? {})) {
  if (!(name in images)) problems.push(`docs/screenshots/${name} is recorded but missing`)
  else if (images[name] !== hash) problems.push(`docs/screenshots/${name} changed since it was recorded`)
}
for (const name of Object.keys(images)) {
  if (!(name in (recorded.images ?? {}))) problems.push(`docs/screenshots/${name} is new and unrecorded`)
}

// Only the recorded directory is verified here; docs/media is a clip and its poster.
for (const image of await readmeImages()) {
  if (image.startsWith(`${SHOTS}/`) && !(toPosix(relative(SHOTS, image)) in images)) {
    problems.push(`${README} references ${image}, which is not in ${SHOTS}`)
  }
}

if (problems.length) {
  console.error('The README screenshots are out of date:')
  for (const problem of problems) console.error(`  - ${problem}`)
  console.error('\nRe-capture them from the current build, check them, then run `npm run screenshots:accept`.')
  process.exit(1)
}

console.log(`Screenshots match build ${sourceSha.slice(0, 12)} (${Object.keys(images).length} images).`)

#!/usr/bin/env node
/**
 * The favicon set is declared twice — once in index.html and once in the web
 * app manifest — and both are just strings until a browser asks for them. A
 * renamed or forgotten file is a silent 404 in a tab strip or on a home screen,
 * which is exactly what nobody looks at. This check runs after the build and
 * proves every declared icon exists, is a real PNG of the size it claims, and
 * that the Android install sizes and the Apple touch icon are all present.
 */
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

const DIST = 'dist'
const failures = []
const lines = []

const fail = (message) => failures.push(message)
const pass = (message) => lines.push(message)

const local = (src) => join(DIST, src.replace(/^\.?\//, ''))

async function bytesOf(src) {
  try {
    return await readFile(local(src))
  } catch {
    fail(`${src} is declared but not in ${DIST}/`)
    return null
  }
}

function pngSize(bytes) {
  if (bytes.length < 24 || bytes.subarray(1, 4).toString('ascii') !== 'PNG') return null
  return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) }
}

function declaredSize(value) {
  const match = /^(\d+)x(\d+)$/.exec(value ?? '')
  return match ? { width: Number(match[1]), height: Number(match[2]) } : null
}

async function checkIcon(src, declared, label) {
  const bytes = await bytesOf(src)
  if (!bytes) return
  if (bytes.length === 0) return fail(`${src} is empty`)

  const expected = declaredSize(declared)
  if (!expected) {
    if (!src.endsWith('.svg')) return fail(`${src} has no usable size ("${declared}")`)
    return pass(`${label}: ${src} (SVG, any size)`)
  }

  const actual = pngSize(bytes)
  if (!actual) return fail(`${src} claims ${declared} but is not a PNG`)
  if (actual.width !== expected.width || actual.height !== expected.height) {
    return fail(`${src} is ${actual.width}×${actual.height}, declared ${declared}`)
  }
  pass(`${label}: ${src} ${actual.width}×${actual.height}`)
}

const html = await readFile(join(DIST, 'index.html'), 'utf8')
const links = [...html.matchAll(/<link\b[^>]*\brel="(icon|apple-touch-icon)"[^>]*>/g)].map((match) => {
  const tag = match[0]
  return {
    rel: match[1],
    href: /href="([^"]+)"/.exec(tag)?.[1],
    sizes: /sizes="([^"]+)"/.exec(tag)?.[1],
  }
})

if (links.filter((link) => link.rel === 'icon').length === 0) fail('index.html declares no favicon')
if (!links.some((link) => link.rel === 'apple-touch-icon')) fail('index.html declares no apple-touch-icon')

for (const link of links) {
  if (!link.href) {
    fail(`a <link rel="${link.rel}"> has no href`)
    continue
  }
  if (/^(?:https?:|data:)/.test(link.href)) {
    fail(`${link.rel} points off-site: ${link.href}`)
    continue
  }
  await checkIcon(link.href, link.sizes, link.rel)
}

const manifest = JSON.parse(await readFile(join(DIST, 'manifest.webmanifest'), 'utf8'))
const icons = Array.isArray(manifest.icons) ? manifest.icons : []
if (icons.length === 0) fail('the manifest declares no icons')

for (const icon of icons) {
  if (!icon.src) {
    fail(`a manifest icon with purpose "${icon.purpose}" has no src`)
    continue
  }
  await checkIcon(icon.src, icon.sizes, `manifest ${icon.purpose ?? 'any'}`)
}

const has = (size, purpose) =>
  icons.some((icon) => icon.sizes === size && String(icon.purpose ?? 'any').split(' ').includes(purpose))
for (const [size, purpose] of [
  ['192x192', 'any'],
  ['512x512', 'any'],
  ['512x512', 'maskable'],
]) {
  if (!has(size, purpose)) fail(`the manifest has no ${size} ${purpose} icon`)
}
if (!links.some((link) => link.rel === 'apple-touch-icon' && link.sizes === '180x180')) {
  fail('the apple-touch-icon is not declared at 180x180')
}

for (const line of lines) console.log(line)
if (failures.length) {
  console.error('\nThe icon set is incomplete:')
  for (const failure of failures) console.error(`  - ${failure}`)
  process.exit(1)
}
console.log(`\n${links.length + icons.length} declared icons exist and match their sizes.`)

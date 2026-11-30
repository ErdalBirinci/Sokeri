#!/usr/bin/env node
/**
 * public/icon.svg is the mark, but three consumers cannot use it: iOS wants a
 * PNG apple-touch-icon, older browsers want a PNG favicon, and an Android
 * launcher wants PNG icons plus a maskable one whose mark survives an arbitrary
 * crop. This script redraws the same geometry at those sizes so the mark has one
 * source instead of four files edited by hand. Run it after changing the mark:
 * `npm run build:icons`.
 */
import { stat } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from '@playwright/test'

const PUBLIC = fileURLToPath(new URL('../public/', import.meta.url))

const BG = '#0C0E14'
const INK = '#F7F6F2'
const DOT = '#3FD9BD'
const RING = 'M32 8 L52.78 20 L52.78 44 L32 56 L11.22 44 L11.22 20 Z'
const RADIUS = 14 // the rounded square in public/icon.svg, in viewBox units

/**
 * The mark at 64 units. `padding` shrinks it around the centre: the ring's
 * outer stroke sits 26 units out, and Android's maskable safe zone is a circle
 * 80% of the icon wide (radius 25.6 units), so 0.9 keeps the whole stroke
 * inside it with room for the mask.
 */
function artwork(size, { rounded, padding = 1 }) {
  const transform =
    padding === 1 ? '' : ` transform="translate(32 32) scale(${padding}) translate(-32 -32)"`
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="${size}" height="${size}">
  <rect width="64" height="64"${rounded ? ` rx="${RADIUS}"` : ''} fill="${BG}" />
  <g${transform}>
    <path d="${RING}" fill="none" stroke="${INK}" stroke-width="4" stroke-linejoin="round" />
    <circle cx="32" cy="32" r="6.5" fill="${DOT}" />
  </g>
</svg>`
}

// Full-bleed icons stay opaque: iOS rounds the square itself and does not
// support transparency. The rounded ones keep transparent corners like the SVG.
const ICONS = [
  { file: 'apple-touch-icon.png', size: 180, rounded: false },
  { file: 'favicon-32.png', size: 32, rounded: true },
  { file: 'icon-192.png', size: 192, rounded: true },
  { file: 'icon-512.png', size: 512, rounded: true },
  { file: 'icon-maskable-512.png', size: 512, rounded: false, padding: 0.9 },
]

const browser = await chromium.launch()
try {
  for (const icon of ICONS) {
    const page = await browser.newPage({
      viewport: { width: icon.size, height: icon.size },
      deviceScaleFactor: 1,
    })
    await page.setContent(
      `<!doctype html><html><head><style>html,body{margin:0;background:transparent}svg{display:block}</style></head><body>${artwork(
        icon.size,
        icon,
      )}</body></html>`,
    )
    await page.screenshot({
      path: join(PUBLIC, icon.file),
      type: 'png',
      omitBackground: icon.rounded,
    })
    await page.close()
  }
} finally {
  await browser.close()
}

for (const icon of ICONS) {
  const { size } = await stat(join(PUBLIC, icon.file))
  console.log(`Wrote public/${icon.file}: ${icon.size}×${icon.size}, ${(size / 1024).toFixed(1)} KiB.`)
}

#!/usr/bin/env node
/**
 * The link preview is the brand's first impression in a chat or a feed, so it is
 * drawn as a card instead of cropped from a screenshot that goes stale.
 *
 * docs/brand/og-card.html is the 1200×630 artwork; this script renders it with
 * the same Chromium the end-to-end tests use and writes public/og.jpg. Run it
 * after changing the card: `npm run build:og`.
 */
import { stat } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { chromium } from '@playwright/test'

const card = fileURLToPath(new URL('../docs/brand/og-card.html', import.meta.url))
const output = fileURLToPath(new URL('../public/og.jpg', import.meta.url))

const browser = await chromium.launch()
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 })
  await page.goto(new URL('../docs/brand/og-card.html', import.meta.url).href, { waitUntil: 'load' })
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({ path: output, type: 'jpeg', quality: 90 })
} finally {
  await browser.close()
}

const { size } = await stat(output)
console.log(`Wrote public/og.jpg: 1200×630, ${(size / 1024).toFixed(1)} KiB.`)

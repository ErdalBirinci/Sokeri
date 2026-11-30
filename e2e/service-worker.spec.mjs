import { expect, test } from '@playwright/test';

/**
 * What the service worker keeps is what a returning visitor gets offline, and
 * two of its rules broke before: every navigation was stored under the scope
 * root, so opening privacy.html replaced the cached home page, and the cache
 * version was never rolled when the HTML changed.
 *
 *  - a page is keyed by its own path, with query and hash stripped;
 *  - the home page keeps being the home page after another page is visited.
 */

const CACHE_PREFIX = 'sokeri-labs-';
const BASE_PATH = '/SokeriLabs/';

/** This site's shell cache entries, as { path, search }. */
function readCache(page) {
  return page.evaluate(async (prefix) => {
    const entries = [];
    for (const key of (await caches.keys()).filter((name) => name.startsWith(prefix))) {
      const cache = await caches.open(key);
      for (const request of await cache.keys()) {
        const url = new URL(request.url);
        entries.push({ cache: key, path: url.pathname, search: url.search });
      }
    }
    return entries;
  }, CACHE_PREFIX);
}

/** The cached body of one path, or null. */
function cachedText(page, path) {
  return page.evaluate(async (target) => {
    const response = await caches.match(new URL(target, location.origin).href);
    return response ? response.text() : null;
  }, path);
}

/** Loads the site and waits until the worker controls the page. */
async function activateWorker(page) {
  await page.goto('./');
  await page.evaluate(async () => {
    await navigator.serviceWorker.register('./sw.js');
    await navigator.serviceWorker.ready;
  });
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);
}

test('the cache name comes from the build, not a hand-edited version', async ({ request }) => {
  const source = await (await request.get('./sw.js')).text();

  expect(source).not.toContain('__BUILD_HASH__');
  expect(source).toMatch(/sokeri-labs-[0-9a-f]{12}/);
});

test('visiting the privacy page does not replace the cached home page', async ({ page }) => {
  await activateWorker(page);

  await page.goto('./privacy.html?from=service-worker-test');
  await expect
    .poll(async () => (await readCache(page)).some((entry) => entry.path === `${BASE_PATH}privacy.html`))
    .toBe(true);

  const home = await cachedText(page, BASE_PATH);
  expect(home).not.toBeNull();
  expect(home).toContain('id="root"');
  expect(home).not.toContain('Privacy, legal and accessibility');
});

test('a cache-busting query string does not duplicate the page key', async ({ page }) => {
  await activateWorker(page);

  await page.goto('./?v=one');
  await page.goto('./?v=two');

  const cached = await readCache(page);
  expect(cached.filter((entry) => entry.path === BASE_PATH).length).toBe(1);
  expect(cached.filter((entry) => entry.search !== '')).toEqual([]);
});

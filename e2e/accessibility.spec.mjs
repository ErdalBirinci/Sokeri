import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

/**
 * The privacy notice promises the site is usable with a keyboard and readable
 * with a screen reader, and nothing else checks that. This runs the WCAG 2.1 A
 * and AA rules on both published pages and fails on the two severities that
 * mean a person is blocked, not merely inconvenienced.
 */
// Relative to the /SokeriLabs/ base path the preview server publishes under.
const pages = ['./', './disclaimer.html', './privacy.html'];

for (const path of pages) {
  test(`no serious accessibility violations on ${path}`, async ({ page }) => {
    await page.goto(path);

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();

    const blocking = results.violations
      .filter((violation) => violation.impact === 'serious' || violation.impact === 'critical')
      .map((violation) => `${violation.id}: ${violation.help} (${violation.nodes.length} node(s))`);

    expect(blocking).toEqual([]);
  });
}

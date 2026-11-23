import { expect, test, type Page } from '@playwright/test';
import { TOOLS } from '../../lib/tools';

/** Replace the content of the n-th CodeMirror editor on the page (inserted in one go, so auto-closing brackets don't interfere). */
async function typeInto(page: Page, text: string, index = 0) {
  const editor = page.locator('.cm-content').nth(index);
  await editor.click({ position: { x: 8, y: 8 } }); // top-left: the empty-state card sits in the middle
  await page.keyboard.press('ControlOrMeta+a');
  await page.keyboard.press('Delete');
  await page.keyboard.insertText(text);
}

const editorText = (page: Page, index = 0) =>
  page.locator('.cm-content').nth(index).evaluate((el) => Array.from(el.querySelectorAll('.cm-line')).map((l) => l.textContent).join('\n'));

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('jp.consent', 'denied'));
});

test('home page validates as you type and pinpoints errors', async ({ page }) => {
  await page.goto('/');
  await typeInto(page, '{"a": 1,}');
  await expect(page.locator('.status-pill')).toHaveText(/invalid/i);
  await expect(page.getByText(/Line 1, column/)).toBeVisible();
  await typeInto(page, '{"id": 12345678901234567890, "price": 1.10}');
  await expect(page.locator('.status-pill')).toHaveText(/valid/i);
});

test('formatting keeps big numbers exact', async ({ page }) => {
  await page.goto('/json-formatter');
  await typeInto(page, '{"id":12345678901234567890,"price":1.10}');
  await page.getByRole('button', { name: 'Format', exact: true }).click();
  await expect.poll(() => editorText(page)).toContain('"id": 12345678901234567890');
  expect(await editorText(page)).toContain('"price": 1.10');
});

test('JSON to CSV converts the sample', async ({ page }) => {
  await page.goto('/json-to-csv');
  await page.getByRole('button', { name: 'Sample' }).click();
  await expect(page.locator('.status-pill')).toHaveText('Converted');
  await expect.poll(() => editorText(page, 1)).toMatch(/^id,name,email/);
});

test('JSON Repair fixes LLM output', async ({ page }) => {
  await page.goto('/json-repair');
  await typeInto(page, "Here you go:\n```json\n{name: 'Ada', active: True,}\n```");
  await expect.poll(() => editorText(page, 1)).toContain('"name": "Ada"');
  expect(await editorText(page, 1)).toContain('"active": true');
});

test('table viewer sorts columns', async ({ page }) => {
  await page.goto('/json-table-viewer');
  await page.getByRole('button', { name: 'Sample' }).click();
  await expect(page.locator('.data-table tbody tr')).toHaveCount(4);
  const seats = page.getByRole('columnheader', { name: 'seats' }).getByRole('button');
  await seats.click();
  await seats.click(); // descending
  await expect(page.getByRole('columnheader', { name: 'seats' })).toHaveAttribute('aria-sort', 'descending');
  await expect(page.locator('.data-table tbody tr').first()).toContainText('Grace Hopper');
});

test('header dropdowns link to tools', async ({ page }) => {
  await page.goto('/about');
  await page.getByRole('button', { name: 'Generators' }).click();
  await page.locator('#menu-generators').getByRole('link', { name: /JSON to TypeScript/ }).click();
  await expect(page).toHaveURL(/\/json-to-typescript$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(TOOLS.find((t) => t.id === 'json-to-typescript')!.page.title);
});

test('unknown pages return 404', async ({ page }) => {
  const res = await page.goto('/definitely-not-a-tool');
  expect(res?.status()).toBe(404);
});

test.describe('every tool page renders', () => {
  for (const tool of TOOLS) {
    test(tool.id, async ({ page }) => {
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      const res = await page.goto(`/${tool.id}`);
      expect(res?.status()).toBe(200);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(tool.page.title);
      await expect(page.locator('.statusbar, .status').first()).toBeVisible();
      expect(errors).toEqual([]);
    });
  }
});

test.describe('blog', () => {
  test('index lists posts and each post renders', async ({ page }) => {
    await page.goto('/blog');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('JSON Guides & Tips');
    const links = await page.locator('.post-card h2 a').evaluateAll((els) =>
      els.map((a) => ({ href: a.getAttribute('href')!, title: a.textContent!.trim() })));
    expect(links.length).toBeGreaterThanOrEqual(4);
    for (const { href, title } of links) {
      const res = await page.goto(href);
      expect(res?.status(), href).toBe(200);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
      expect(await page.locator('.post-cta .tool-card').count()).toBeGreaterThan(0);
    }
  });

  test('RSS feed is served', async ({ request }) => {
    const res = await request.get('/blog/feed.xml');
    expect(res.status()).toBe(200);
    expect(await res.text()).toContain('<rss version="2.0"');
  });
});

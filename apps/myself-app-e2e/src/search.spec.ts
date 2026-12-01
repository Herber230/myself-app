import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';

/**
 * Site search on the export (ADR 0029): the Pagefind index the build writes,
 * asked from the bar's dialog in the page's language.
 */

const scriptRequests = (page: Page) => {
  const urls: string[] = [];
  page.on('request', request => urls.push(request.url()));
  return urls;
};

test('loads nothing of the index until search opens', async ({ page }) => {
  const urls = scriptRequests(page);
  await page.goto('/en/blog/');
  await expect(page.getByRole('button', { name: 'Search' })).toBeVisible();
  expect(urls.filter(url => url.includes('/pagefind/'))).toEqual([]);
});

test.describe('finds a page in its own language', () => {
  const cases = [
    {
      locale: 'en',
      label: 'Search',
      query: 'rxjs',
      kind: 'Post',
    },
    {
      locale: 'es',
      label: 'Buscar',
      query: 'pagefind',
      kind: 'Decisión',
    },
  ];
  for (const { locale, label, query, kind } of cases) {
    test(locale, async ({ page }) => {
      await page.goto(`/${locale}/blog/`);
      await page.getByRole('button', { name: label }).click();
      const dialog = page.getByRole('dialog', { name: label });
      await expect(dialog).toBeVisible();
      await dialog.getByRole('searchbox').fill(query);
      const hits = dialog.getByRole('listitem');
      await expect(hits.first()).toBeVisible();
      await expect(dialog.getByText(kind).first()).toBeVisible();
      const href = await hits.first().getByRole('link').getAttribute('href');
      expect(href).toMatch(new RegExp(`^/${locale}/`));
    });
  }
});

test('works from the keyboard alone', async ({ page }) => {
  await page.goto('/en/tech-radar/');
  await page.keyboard.press('/');
  const dialog = page.getByRole('dialog', { name: 'Search' });
  await expect(dialog.getByRole('searchbox')).toBeFocused();
  await page.keyboard.type('react');
  const first = dialog.getByRole('listitem').first().getByRole('link');
  await expect(first).toBeVisible();
  await page.keyboard.press('ArrowDown');
  await expect(first).toBeFocused();
  const href = await first.getAttribute('href');
  await page.keyboard.press('Enter');
  await page.waitForURL(href ?? '');

  await page.keyboard.press('ControlOrMeta+k');
  await expect(
    page.getByRole('dialog', { name: 'Search' }).getByRole('searchbox'),
  ).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog', { name: 'Search' })).toBeHidden();
});

test('says when nothing matches', async ({ page }) => {
  await page.goto('/en/');
  await page.keyboard.press('/');
  const dialog = page.getByRole('dialog', { name: 'Search' });
  await dialog.getByRole('searchbox').fill('qqqzzzxx');
  await expect(dialog.getByRole('status')).toHaveText(
    'Nothing matches “qqqzzzxx”.',
  );
});

test.describe('without scripting', () => {
  test.use({ javaScriptEnabled: false });

  test('offers no button that could not search', async ({ page }) => {
    await page.goto('/en/blog/');
    await expect(page.getByRole('button', { name: 'Search' })).toHaveCount(0);
  });
});

for (const theme of ['blue', 'light', 'dark']) {
  test(`the open dialog holds to WCAG 2.2 AA, ${theme}`, async ({ page }) => {
    await page.context().addCookies([
      {
        name: 'myself-app-theme',
        value: theme,
        domain: 'localhost',
        path: '/',
      },
    ]);
    await page.goto('/en/blog/');
    await page.keyboard.press('/');
    const dialog = page.getByRole('dialog', { name: 'Search' });
    await dialog.getByRole('searchbox').fill('entifix');
    await expect(dialog.getByRole('listitem').first()).toBeVisible();
    const results = await new AxeBuilder({ page })
      .include('dialog')
      .withTags([
        'wcag2a',
        'wcag2aa',
        'wcag21a',
        'wcag21aa',
        'wcag22a',
        'wcag22aa',
      ])
      .analyze();
    expect(results.violations.map(violation => violation.id)).toEqual([]);
  });
}

test.describe('on a phone', () => {
  test.use({ viewport: { width: 375, height: 667 } });

  test('searches from the menu, with nothing scrolling sideways', async ({
    page,
  }) => {
    await page.goto('/es/blog/');
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(375);
    await page.getByRole('banner').getByTitle('Menú').click();
    await page.getByRole('button', { name: 'Buscar' }).click();
    const dialog = page.getByRole('dialog', { name: 'Buscar' });
    await expect(dialog.getByRole('searchbox')).toBeFocused();
    await dialog.getByRole('searchbox').fill('entifix');
    await expect(dialog.getByRole('listitem').first()).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(375);
  });
});

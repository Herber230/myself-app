import { readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

import AxeBuilder from '@axe-core/playwright';
import { workspaceRoot } from '@nx/devkit';
import { expect, type Page, test } from '@playwright/test';

/**
 * Accessibility, held to WCAG 2.2 AA on every page the export writes (ADR 0028).
 *
 * - **axe on every page**, in the default theme: the export is walked, so a
 *   page added later is checked without being listed here.
 * - **axe on one page per template in each other theme**: a palette is CSS
 *   over the same markup, so one page per layout finds its contrast failures.
 * - **a keyboard walk** per template: every stop is visible and shows a focus
 *   indicator.
 * - **reduced motion** per template: nothing loops once a visitor asks the
 *   page to hold still.
 *
 * There is no baseline file and no exception list: a finding is fixed, or the
 * rule is argued out of the gate in ADR 0028.
 */

const OUT = join(workspaceRoot, 'apps/myself-app/out');

/** WCAG 2.0–2.2, levels A and AA, as axe tags them. */
const WCAG_AA = [
  'wcag2a',
  'wcag2aa',
  'wcag21a',
  'wcag21aa',
  'wcag22a',
  'wcag22aa',
];

/** The cookie a chosen theme is kept in (`THEME_COOKIE`). */
const THEME_COOKIE = 'myself-app-theme';

/** Every exported page, as the path a visitor asks for. */
function exportedPages(dir = OUT): string[] {
  const pages: string[] = [];
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) {
      if (entry === '_next') continue;
      pages.push(...exportedPages(path));
    } else if (entry === 'index.html') {
      pages.push(
        `/${relative(OUT, dir).split(sep).join('/')}/`.replace('//', '/'),
      );
    }
  }
  return pages.sort();
}

/**
 * `/` is a meta refresh to `/en/`, which is checked in its own right; the
 * not-found page is served for any missing path.
 */
const PAGES = [...exportedPages().filter(path => path !== '/'), '/missing/'];

/** One page per layout, in each locale. */
const TEMPLATES = [
  '/en/',
  '/es/',
  '/en/cv/',
  '/es/cv/backend/',
  '/en/cv/ats/',
  '/en/tech-radar/',
  '/es/tech-radar/react/',
  '/en/blog/',
  '/es/blog/books/',
  '/en/projects/myself-app/',
  '/en/projects/entifix/adr/0001/',
  '/en/beyond-code/',
  '/for/spooky/',
  '/for/spooky/one-month/',
  '/for/spooky/two-months/',
  '/missing/',
];

async function settle(page: Page, path: string) {
  await page.goto(path);
  await page.waitForLoadState('load');
  // Fonts change line boxes, and an entrance fades text in: a contrast check
  // reads the page as it ends up, not halfway through its first second.
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(
      document
        .getAnimations()
        .filter(
          animation =>
            animation.timeline === document.timeline &&
            animation.effect?.getComputedTiming().iterations !== Infinity,
        )
        .map(animation => animation.finished.catch(() => undefined)),
    );
  });
}

async function violations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(WCAG_AA).analyze();
  return results.violations.map(violation => ({
    rule: violation.id,
    impact: violation.impact,
    targets: violation.nodes.map(node => node.target.join(' ')).slice(0, 5),
  }));
}

test.describe.configure({ mode: 'parallel' });

test('the walk finds the export', () => {
  expect(PAGES.length).toBeGreaterThan(200);
  for (const template of TEMPLATES) expect(PAGES).toContain(template);
});

test.describe('every page, in the default theme', () => {
  for (const path of PAGES) {
    test(path, async ({ page }) => {
      await settle(page, path);
      expect(await violations(page)).toEqual([]);
    });
  }
});

/** The shared pages under `/for/` have a look of their own and no theme. */
const THEMED = TEMPLATES.filter(path => !path.startsWith('/for/'));

for (const theme of ['light', 'dark']) {
  test.describe(`one page per template, ${theme}`, () => {
    for (const path of THEMED) {
      test(path, async ({ page }) => {
        await page.context().addCookies([
          {
            name: THEME_COOKIE,
            value: theme,
            domain: 'localhost',
            path: '/',
          },
        ]);
        await settle(page, path);
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
        expect(await violations(page)).toEqual([]);
      });
    }
  });
}

/** How far a walk goes: past any page's header and into its content. */
const MAX_STOPS = 60;

test.describe('the keyboard reaches every control, visibly', () => {
  for (const path of TEMPLATES) {
    test(path, async ({ page }) => {
      await settle(page, path);
      const seen = new Set<string>();
      const problems: string[] = [];
      for (let stop = 0; stop < MAX_STOPS; stop++) {
        await page.keyboard.press('Tab');
        const focused = await page.evaluate(() => {
          const element = document.activeElement as HTMLElement | null;
          if (!element || element === document.body) return null;
          // Scrolled into view by the browser already; this is what it shows.
          const style = getComputedStyle(element);
          const box = element.getBoundingClientRect();
          return {
            key: [
              element.tagName,
              element.getAttribute('href') ?? '',
              element.getAttribute('aria-label') ?? '',
              element.textContent?.trim().slice(0, 40) ?? '',
              Math.round(box.x),
              Math.round(box.y + window.scrollY),
            ].join('|'),
            visible:
              box.width > 0 &&
              box.height > 0 &&
              style.visibility !== 'hidden' &&
              box.bottom > 0 &&
              box.top < window.innerHeight,
          };
        });
        if (focused === null || seen.has(focused.key)) break;
        seen.add(focused.key);
        if (!focused.visible) {
          problems.push(`hidden: ${focused.key}`);
          continue;
        }
        // An indicator is whatever focus changes on screen: the control's own
        // outline, a ring on the card its link stretches over, a thicker
        // stroke. So compare the viewport with and without focus.
        // No transition in between: the ring is compared, not its fade.
        await page.emulateMedia({ reducedMotion: 'reduce' });
        const withFocus = await page.screenshot({ animations: 'disabled' });
        const restore = await page.evaluateHandle(() => {
          const element = document.activeElement as HTMLElement;
          element.blur();
          return element;
        });
        const withoutFocus = await page.screenshot({ animations: 'disabled' });
        // Back to where the walk was, with the keyboard's focus-visible.
        await restore.evaluate(element => element.focus());
        await page.emulateMedia({ reducedMotion: null });
        if (withFocus.equals(withoutFocus)) {
          problems.push(`no indicator: ${focused.key}`);
        }
      }
      // A page may hold no control at all: the one-month page is a letter.
      expect(problems).toEqual([]);
    });
  }
});

test.describe('reduced motion stops what moves on its own', () => {
  for (const path of TEMPLATES) {
    test(path, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await settle(page, path);
      const looping = await page.evaluate(() =>
        document
          .getAnimations()
          .filter(
            animation =>
              animation.playState === 'running' &&
              animation.timeline === document.timeline &&
              animation.effect?.getComputedTiming().iterations === Infinity,
          )
          .map(animation =>
            animation instanceof CSSAnimation
              ? animation.animationName
              : String(animation.id),
          ),
      );
      expect(looping).toEqual([]);
    });
  }
});

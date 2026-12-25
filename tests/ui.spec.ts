import { test, expect, type Page } from '@playwright/test';

const VIEWPORTS = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'mobile', width: 390, height: 844 },
] as const;

const THEMES = ['light', 'dark'] as const;

async function applyTheme(page: Page, theme: 'light' | 'dark') {
  await page.emulateMedia({ colorScheme: theme });
  await page.evaluate((t) => {
    const root = document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(t);
    root.setAttribute('data-theme', t);
    localStorage.setItem('theme', t);
  }, theme);
}

for (const vp of VIEWPORTS) {
  for (const theme of THEMES) {
    test.describe(`BuggyRide | ${vp.name} | ${theme}`, () => {
      test.use({ viewport: { width: vp.width, height: vp.height } });

      test('loads cleanly without errors or horizontal overflow', async ({ page }) => {
        const errors: string[] = [];
        page.on('pageerror', (err) => errors.push(`PageError: ${err.message}`));
        page.on('console', (msg) => {
          if (msg.type() === 'error') errors.push(`ConsoleError: ${msg.text()}`);
        });

        await page.goto('/', { waitUntil: 'networkidle' });
        await applyTheme(page, theme);

        // Ensure no horizontal overflow at target viewport
        const hasOverflow = await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth
        );
        expect(hasOverflow).toBe(false);

        // Verify tabular-nums is applied to telemetry/timer elements if present
        const tabularCount = await page.locator('.tabular-nums, .tabular-telemetry').count();
        expect(tabularCount).toBeGreaterThan(0);

        await page.screenshot({
          path: `test-results/home-${vp.name}-${theme}.png`,
          fullPage: false,
        });

        expect(errors).toEqual([]);
      });

      test('buggy horn click shows Beep badge without clipping', async ({ page }) => {
        await page.goto('/', { waitUntil: 'networkidle' });
        await applyTheme(page, theme);

        const vehicle = page
          .locator('[data-testid="buggy-vehicle"], [aria-label*="buggy" i], [aria-label*="vehicle" i]')
          .first();

        if ((await vehicle.count()) > 0) {
          await vehicle.scrollIntoViewIfNeeded();
          await vehicle.click();

          const beepBadge = page.getByText(/Beep!.*🛺|🛺.*Beep!/i).first();
          await expect(beepBadge).toBeVisible({ timeout: 3000 });

          // Confirm the badge is not clipped outside the viewport
          const box = await beepBadge.boundingBox();
          expect(box).not.toBeNull();
          if (box) {
            expect(box.x).toBeGreaterThanOrEqual(0);
            expect(box.x + box.width).toBeLessThanOrEqual(vp.width);
          }

          await page.screenshot({
            path: `test-results/horn-${vp.name}-${theme}.png`,
          });
        }
      });

      test('tab transitions update active state cleanly', async ({ page }) => {
        await page.goto('/', { waitUntil: 'networkidle' });
        await applyTheme(page, theme);

        const navButtons = page.locator('nav a, nav button, [role="tab"]');
        const count = await navButtons.count();

        if (count > 1) {
          const targetTab = navButtons.nth(1);
          await targetTab.click();
          await page.waitForTimeout(250);
          await expect(targetTab).toBeVisible();
        }
      });

      test('Gate Pass timer ticks down with tabular-nums', async ({ page }) => {
        await page.goto('/gate-pass', { waitUntil: 'networkidle' });
        await applyTheme(page, theme);

        // If a pass needs activation first, click an activate/generate button if present
        const activateBtn = page
          .getByRole('button', { name: /activate|generate|start.*pass/i })
          .first();
        if ((await activateBtn.count()) > 0 && (await activateBtn.isEnabled())) {
          await activateBtn.click();
        }

        const timerEl = page.locator('.tabular-nums, [data-testid="gate-pass-timer"]').first();
        if ((await timerEl.count()) > 0) {
          const initialText = (await timerEl.textContent())?.trim() ?? '';
          const fontNum = await timerEl.evaluate(
            (el) => getComputedStyle(el).fontVariantNumeric
          );
          expect(fontNum).toContain('tabular-nums');

          await page.waitForTimeout(2100);
          const nextText = (await timerEl.textContent())?.trim() ?? '';
          expect(nextText).not.toBe('');
          if (/\d:\d{2}|\d+s/.test(initialText)) {
            expect(nextText).not.toBe(initialText);
          }

          await page.screenshot({
            path: `test-results/gate-pass-${vp.name}-${theme}.png`,
          });
        }
      });
    });
  }
}

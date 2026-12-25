# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: ui.spec.ts >> BuggyRide | desktop | dark >> buggy horn click shows Beep badge without clipping
- Location: tests\ui.spec.ts:54:7

# Error details

```
Error: locator.scrollIntoViewIfNeeded: Element is not attached to the DOM
Call log:
  - attempting scroll into view action
    - waiting for element to be stable

```

# Page snapshot

```yaml
- generic [ref=e4]:
  - generic [ref=e5]:
    - button "Back to Home" [ref=e6] [cursor=pointer]
    - group "Theme switcher" [ref=e10]:
      - 'button "Theme: Light" [ref=e11] [cursor=pointer]'
      - 'button "Theme: Dark" [ref=e18] [cursor=pointer]'
      - 'button "Theme: System (Auto: Dark)" [ref=e21] [cursor=pointer]'
  - generic [ref=e25]:
    - generic [ref=e26]:
      - generic [ref=e27]:
        - generic [ref=e28]:
          - generic [ref=e36]:
            - generic [ref=e37]: BuggyRide
            - text: Campus Mobility Network
          - generic [ref=e38]: Gate 1 · Haldwani
        - generic [ref=e39]:
          - heading "Two wheels. One campus. No empty seats." [level=1] [ref=e40]
          - paragraph [ref=e41]: Strictly restricted to verified university students, department faculty, and campus gate security patrol.
        - generic [ref=e46]:
          - generic [ref=e47]:
            - generic [ref=e48]: Quick-exit pass
            - generic [ref=e49]: GP-2419
          - paragraph [ref=e50]: 15:00
          - paragraph [ref=e51]: Forgot helmet · Outer two-wheeler lot
          - generic [ref=e52]:
            - generic [ref=e53]: Aarav Sharma · 21041042
            - generic [ref=e54]: Gate 1
        - generic [ref=e61]:
          - generic [ref=e62]: What you get
          - list [ref=e66]:
            - listitem [ref=e67]:
              - generic [ref=e73]:
                - strong [ref=e74]: Spare helmet, always.
                - text: Bike and buggy pooling with ISI spare helmets and ₹30–₹60 UPI splits.
            - listitem [ref=e75]:
              - generic [ref=e79]:
                - strong [ref=e80]: 15-minute gate pass.
                - text: Left your helmet on the bike? Get a ticking QR pass for Gate 1.
            - listitem [ref=e81]:
              - generic [ref=e85]:
                - strong [ref=e86]: Guard and buddy sync.
                - text: Security sees every exit, and your ride buddies see your route.
      - generic [ref=e87]:
        - generic [ref=e88]: Amrapali University · Kaladhungi Road
        - generic [ref=e92]: Gate 1
    - generic [ref=e94]:
      - generic [ref=e95]:
        - generic [ref=e96]:
          - button "Sign In" [ref=e97] [cursor=pointer]
          - button "Create Account" [ref=e98] [cursor=pointer]
        - generic [ref=e99]:
          - generic [ref=e100]: "I am a:"
          - generic [ref=e101]:
            - button "Commuter / Student" [ref=e102] [cursor=pointer]
            - button "Driver / Partner" [ref=e103] [cursor=pointer]
            - button "Gate Security" [ref=e104] [cursor=pointer]
      - generic [ref=e105]:
        - generic [ref=e106]:
          - generic [ref=e107]: Email Address
          - textbox "name@amrapali.ac.in" [required] [ref=e112]
        - generic [ref=e113]:
          - generic [ref=e114]:
            - generic [ref=e115]: Password
            - button "Forgot Password?" [ref=e116] [cursor=pointer]
          - generic [ref=e117]:
            - textbox "••••••••••••" [required] [ref=e121]
            - button [ref=e122] [cursor=pointer]
        - button "Sign in with Email Magic Link" [ref=e127] [cursor=pointer]
        - button "Sign in to BuggyRide" [ref=e128] [cursor=pointer]
        - button "Continue with University Google Workspace (.edu)" [ref=e130] [cursor=pointer]
```

# Test source

```ts
  1   | import { test, expect, type Page } from '@playwright/test';
  2   | 
  3   | const VIEWPORTS = [
  4   |   { name: 'desktop', width: 1440, height: 900 },
  5   |   { name: 'mobile', width: 390, height: 844 },
  6   | ] as const;
  7   | 
  8   | const THEMES = ['light', 'dark'] as const;
  9   | 
  10  | async function applyTheme(page: Page, theme: 'light' | 'dark') {
  11  |   await page.emulateMedia({ colorScheme: theme });
  12  |   await page.evaluate((t) => {
  13  |     const root = document.documentElement;
  14  |     root.classList.remove('light', 'dark');
  15  |     root.classList.add(t);
  16  |     root.setAttribute('data-theme', t);
  17  |     localStorage.setItem('theme', t);
  18  |   }, theme);
  19  | }
  20  | 
  21  | for (const vp of VIEWPORTS) {
  22  |   for (const theme of THEMES) {
  23  |     test.describe(`BuggyRide | ${vp.name} | ${theme}`, () => {
  24  |       test.use({ viewport: { width: vp.width, height: vp.height } });
  25  | 
  26  |       test('loads cleanly without errors or horizontal overflow', async ({ page }) => {
  27  |         const errors: string[] = [];
  28  |         page.on('pageerror', (err) => errors.push(`PageError: ${err.message}`));
  29  |         page.on('console', (msg) => {
  30  |           if (msg.type() === 'error') errors.push(`ConsoleError: ${msg.text()}`);
  31  |         });
  32  | 
  33  |         await page.goto('/', { waitUntil: 'networkidle' });
  34  |         await applyTheme(page, theme);
  35  | 
  36  |         // Ensure no horizontal overflow at target viewport
  37  |         const hasOverflow = await page.evaluate(
  38  |           () => document.documentElement.scrollWidth > window.innerWidth
  39  |         );
  40  |         expect(hasOverflow).toBe(false);
  41  | 
  42  |         // Verify tabular-nums is applied to telemetry/timer elements if present
  43  |         const tabularCount = await page.locator('.tabular-nums, .tabular-telemetry').count();
  44  |         expect(tabularCount).toBeGreaterThan(0);
  45  | 
  46  |         await page.screenshot({
  47  |           path: `test-results/home-${vp.name}-${theme}.png`,
  48  |           fullPage: false,
  49  |         });
  50  | 
  51  |         expect(errors).toEqual([]);
  52  |       });
  53  | 
  54  |       test('buggy horn click shows Beep badge without clipping', async ({ page }) => {
  55  |         await page.goto('/', { waitUntil: 'networkidle' });
  56  |         await applyTheme(page, theme);
  57  | 
  58  |         const vehicle = page
  59  |           .locator('[data-testid="buggy-vehicle"], [aria-label*="buggy" i], [aria-label*="vehicle" i]')
  60  |           .first();
  61  | 
  62  |         if ((await vehicle.count()) > 0) {
> 63  |           await vehicle.scrollIntoViewIfNeeded();
      |                         ^ Error: locator.scrollIntoViewIfNeeded: Element is not attached to the DOM
  64  |           await vehicle.click();
  65  | 
  66  |           const beepBadge = page.getByText(/Beep!.*🛺|🛺.*Beep!/i).first();
  67  |           await expect(beepBadge).toBeVisible({ timeout: 3000 });
  68  | 
  69  |           // Confirm the badge is not clipped outside the viewport
  70  |           const box = await beepBadge.boundingBox();
  71  |           expect(box).not.toBeNull();
  72  |           if (box) {
  73  |             expect(box.x).toBeGreaterThanOrEqual(0);
  74  |             expect(box.x + box.width).toBeLessThanOrEqual(vp.width);
  75  |           }
  76  | 
  77  |           await page.screenshot({
  78  |             path: `test-results/horn-${vp.name}-${theme}.png`,
  79  |           });
  80  |         }
  81  |       });
  82  | 
  83  |       test('tab transitions update active state cleanly', async ({ page }) => {
  84  |         await page.goto('/', { waitUntil: 'networkidle' });
  85  |         await applyTheme(page, theme);
  86  | 
  87  |         const navButtons = page.locator('nav a, nav button, [role="tab"]');
  88  |         const count = await navButtons.count();
  89  | 
  90  |         if (count > 1) {
  91  |           const targetTab = navButtons.nth(1);
  92  |           await targetTab.click();
  93  |           await page.waitForTimeout(250);
  94  |           await expect(targetTab).toBeVisible();
  95  |         }
  96  |       });
  97  | 
  98  |       test('Gate Pass timer ticks down with tabular-nums', async ({ page }) => {
  99  |         await page.goto('/gate-pass', { waitUntil: 'networkidle' });
  100 |         await applyTheme(page, theme);
  101 | 
  102 |         // If a pass needs activation first, click an activate/generate button if present
  103 |         const activateBtn = page
  104 |           .getByRole('button', { name: /activate|generate|start.*pass/i })
  105 |           .first();
  106 |         if ((await activateBtn.count()) > 0 && (await activateBtn.isEnabled())) {
  107 |           await activateBtn.click();
  108 |         }
  109 | 
  110 |         const timerEl = page.locator('.tabular-nums, [data-testid="gate-pass-timer"]').first();
  111 |         if ((await timerEl.count()) > 0) {
  112 |           const initialText = (await timerEl.textContent())?.trim() ?? '';
  113 |           const fontNum = await timerEl.evaluate(
  114 |             (el) => getComputedStyle(el).fontVariantNumeric
  115 |           );
  116 |           expect(fontNum).toContain('tabular-nums');
  117 | 
  118 |           await page.waitForTimeout(2100);
  119 |           const nextText = (await timerEl.textContent())?.trim() ?? '';
  120 |           expect(nextText).not.toBe('');
  121 |           if (/\d:\d{2}|\d+s/.test(initialText)) {
  122 |             expect(nextText).not.toBe(initialText);
  123 |           }
  124 | 
  125 |           await page.screenshot({
  126 |             path: `test-results/gate-pass-${vp.name}-${theme}.png`,
  127 |           });
  128 |         }
  129 |       });
  130 |     });
  131 |   }
  132 | }
  133 | 
```
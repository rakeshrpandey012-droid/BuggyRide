import base64
import subprocess
import time
import urllib.request
from playwright.sync_api import sync_playwright

proc = subprocess.Popen(
    "npx vite preview --port 4173 --host 127.0.0.1",
    shell=True,
    stdout=subprocess.DEVNULL,
    stderr=subprocess.DEVNULL,
)
for _ in range(30):
    try:
        urllib.request.urlopen("http://127.0.0.1:4173/", timeout=1)
        break
    except Exception:
        time.sleep(0.5)

try:
    with sync_playwright() as p:
        b = p.chromium.launch(channel="chrome", headless=True)

        # Desktop 1440px
        ctx_d = b.new_context(viewport={"width": 1440, "height": 900}, device_scale_factor=1)
        page_d = ctx_d.new_page()
        cdp_d = ctx_d.new_cdp_session(page_d)
        page_d.goto("http://127.0.0.1:4173/?demo=true", wait_until="networkidle")
        time.sleep(4.5)
        if page_d.locator("button:text-is('Student'):visible").count() > 0:
            page_d.locator("button:text-is('Student'):visible").first.click()
            time.sleep(2.5)
        if page_d.locator("button:has-text('Back to Home'):visible").count() > 0:
            page_d.locator("button:has-text('Back to Home'):visible").first.click()
            page_d.wait_for_selector("h1", timeout=15000)
            time.sleep(1.2)
        if page_d.locator("button:has-text('राइड्स'):visible").count() > 0:
            page_d.locator("button:has-text('EN'):visible").first.click()
            time.sleep(0.8)
        overflow_d = page_d.evaluate("document.documentElement.scrollWidth - window.innerWidth")
        print("Desktop 1440px horizontal overflow (px):", overflow_d)
        res_d = cdp_d.send("Page.captureScreenshot", {"format": "png", "fromSurface": True})
        with open("report_assets/verify_desktop_1440.png", "wb") as f:
            f.write(base64.b64decode(res_d["data"]))
        ctx_d.close()

        # Mobile 375px
        ctx_m = b.new_context(viewport={"width": 375, "height": 812}, device_scale_factor=1, is_mobile=True)
        page_m = ctx_m.new_page()
        cdp_m = ctx_m.new_cdp_session(page_m)
        page_m.goto("http://127.0.0.1:4173/?demo=true", wait_until="networkidle")
        time.sleep(2.5)
        if page_m.locator("button:text-is('Student'):visible").count() > 0:
            page_m.locator("button:text-is('Student'):visible").first.click()
            time.sleep(2.5)
        overflow_m = page_m.evaluate("document.documentElement.scrollWidth - window.innerWidth")
        print("Mobile 375px horizontal overflow (px):", overflow_m)
        res_m = cdp_m.send("Page.captureScreenshot", {"format": "png", "fromSurface": True})
        with open("report_assets/verify_mobile_375.png", "wb") as f:
            f.write(base64.b64decode(res_m["data"]))
        ctx_m.close()

        b.close()
finally:
    proc.terminate()

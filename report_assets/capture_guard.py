import base64
import time
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome", headless=True)
    ctx = b.new_context(
        viewport={"width": 1366, "height": 820},
        device_scale_factor=1,
        geolocation={"latitude": 29.2225, "longitude": 79.4395, "accuracy": 10},
        permissions=["geolocation", "camera"],
    )
    page = ctx.new_page()
    page.set_default_timeout(15000)
    cdp = ctx.new_cdp_session(page)
    page.goto("https://buggy-ride-erey.vercel.app/?demo=true", wait_until="networkidle")
    time.sleep(2.5)
    page.locator("button:text-is('Guard'):visible").first.click()
    time.sleep(2.5)
    try:
        if page.locator("button:has-text('राइड्स'):visible").count() > 0:
            page.locator("button:has-text('EN'):visible").first.click()
            time.sleep(0.8)
    except Exception:
        pass
    page.locator("button:has-text('Guard Portal'):visible").first.click()
    time.sleep(2.5)
    res = cdp.send("Page.captureScreenshot", {"format": "png", "fromSurface": True})
    with open("report_assets/fig_6_5_guard_portal.png", "wb") as f:
        f.write(base64.b64decode(res["data"]))
    print("Saved fig_6_5_guard_portal.png")
    b.close()

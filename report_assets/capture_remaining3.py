import base64
import os
import time
from playwright.sync_api import sync_playwright

OUT_DIR = os.path.dirname(os.path.abspath(__file__))
BASE_URL = "https://buggy-ride-erey.vercel.app/?demo=true"


def snap(cdp, filename):
    res = cdp.send("Page.captureScreenshot", {"format": "png", "fromSurface": True})
    path = os.path.join(OUT_DIR, filename)
    with open(path, "wb") as f:
        f.write(base64.b64decode(res["data"]))
    print("Saved:", filename)


def ensure_english(page):
    try:
        hindi_nav = page.locator("nav button:has-text('राइड्स'), header button:has-text('राइड्स')").first
        if hindi_nav.is_visible(timeout=1500):
            toggle = page.locator("button:has-text('EN')").first
            if toggle.is_visible(timeout=1500):
                toggle.click()
                time.sleep(0.8)
    except Exception:
        pass


def main():
    with sync_playwright() as p:
        browser = p.chromium.launch(channel="chrome", headless=True)

        # --- Session 1: Student for fig_6_2 and fig_6_6 ---
        ctx1 = browser.new_context(
            viewport={"width": 1366, "height": 820},
            device_scale_factor=1,
            geolocation={"latitude": 29.2225, "longitude": 79.4395, "accuracy": 10},
            permissions=["geolocation"],
        )
        page = ctx1.new_page()
        page.set_default_timeout(15000)
        cdp = ctx1.new_cdp_session(page)

        page.goto(BASE_URL, wait_until="networkidle")
        time.sleep(2.5)
        page.locator("button:has-text('Student')").last.click()
        time.sleep(2.5)
        ensure_english(page)

        # Click green 'Explore Rides' or top-right 'Ride' button to go straight to FindAndOfferRides
        page.locator("button:has-text('Explore Rides'):visible, nav button:has-text('Rides'):visible").first.click()
        time.sleep(2.5)
        print("Nav buttons after Rides:", page.locator("nav button:visible").all_inner_texts())
        page.evaluate("window.scrollTo(0, 0)")
        time.sleep(0.8)
        # Click Offer Ride button
        for txt in ["Offer Ride", "Offer a Ride", "Post a Ride"]:
            btn = page.locator(f"button:has-text('{txt}'):visible").first
            if btn.is_visible(timeout=1500):
                btn.click()
                time.sleep(1.2)
                break
        # Scroll so Spare Helmet toggle is visible
        try:
            hl = page.locator("text=spare helmet").first
            if hl.count() > 0:
                hl.scroll_into_view_if_needed()
                time.sleep(0.6)
        except Exception:
            pass
        snap(cdp, "fig_6_2_post_ride_helmet.png")

        # Close the Offer Ride modal before navigating to Buddies
        page.keyboard.press("Escape")
        time.sleep(0.6)
        # Fallback close button if Escape didn't close it
        close_btn = page.locator("div[role='dialog'] button[aria-label='Close'], div[role='dialog'] button:has-text('Cancel')").first
        if close_btn.is_visible(timeout=500):
            close_btn.click()
            time.sleep(0.5)

        # Go to Buddies (now visible in non-Home navbar)
        page.locator("button:has-text('Buddies'):visible").first.click()
        time.sleep(2.5)
        page.evaluate("window.scrollTo(0, 0)")
        time.sleep(0.8)
        snap(cdp, "fig_6_6_buddy_chat_sos.png")
        ctx1.close()

        # --- Session 2: Guard for fig_6_5 ---
        ctx2 = browser.new_context(
            viewport={"width": 1366, "height": 820},
            device_scale_factor=1,
            geolocation={"latitude": 29.2225, "longitude": 79.4395, "accuracy": 10},
            permissions=["geolocation", "camera"],
        )
        page2 = ctx2.new_page()
        page2.set_default_timeout(15000)
        cdp2 = ctx2.new_cdp_session(page2)

        page2.goto(BASE_URL, wait_until="networkidle")
        time.sleep(2.5)
        page2.locator("button:has-text('Guard')").last.click()
        time.sleep(2.5)
        ensure_english(page2)
        page2.locator("button:has-text('Guard Portal'):visible").first.click()
        time.sleep(2.5)
        page2.evaluate("window.scrollTo(0, 0)")
        time.sleep(0.8)
        snap(cdp2, "fig_6_5_guard_portal.png")
        ctx2.close()

        browser.close()
        print("Done capturing remaining 3 screenshots!")


if __name__ == "__main__":
    main()

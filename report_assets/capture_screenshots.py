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


def dismiss_preloader_and_popups(page):
    time.sleep(2.5)
    for sel in ["button[aria-label='Dismiss']", "button:has-text('Dismiss')", "button:has-text('Skip')"]:
        try:
            btn = page.locator(sel).first
            if btn.is_visible(timeout=500):
                btn.click()
        except Exception:
            pass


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


def click_nav(page, label_options):
    for lbl in label_options:
        try:
            loc = page.locator(f"nav button:has-text('{lbl}'), header button:has-text('{lbl}')").first
            if loc.is_visible(timeout=1500):
                loc.click()
                time.sleep(1.5)
                return True
        except Exception:
            pass
    for lbl in label_options:
        try:
            loc = page.locator(f"button:has-text('{lbl}')").first
            if loc.is_visible(timeout=1500):
                loc.click()
                time.sleep(1.5)
                return True
        except Exception:
            pass
    return False


def main():
    with sync_playwright() as p:
        browser = p.chromium.launch(
            channel="chrome",
            headless=True,
            args=[
                "--use-gl=angle",
                "--use-angle=swiftshader",
                "--enable-webgl",
                "--ignore-gpu-blocklist",
                "--use-fake-ui-for-media-stream",
                "--use-fake-device-for-media-stream",
            ],
        )
        context = browser.new_context(
            viewport={"width": 1366, "height": 820},
            device_scale_factor=1,
            geolocation={"latitude": 29.2225, "longitude": 79.4395, "accuracy": 10},
            permissions=["geolocation", "camera", "microphone"],
        )
        page = context.new_page()
        page.set_default_timeout(15000)
        cdp = context.new_cdp_session(page)

        print("Opening:", BASE_URL)
        page.goto(BASE_URL, wait_until="networkidle")
        dismiss_preloader_and_popups(page)

        # Login as Student via Instant Demo Access
        try:
            student_btn = page.locator("button:has-text('Student')").last
            if student_btn.is_visible(timeout=3000):
                student_btn.click()
                time.sleep(2.5)
        except Exception as e:
            print("Demo student login warn:", e)

        ensure_english(page)

        # 1. fig_6_3_3d_showroom.png (Home -> scroll to Exploded3DShowcase)
        click_nav(page, ["Home"])
        time.sleep(1.5)
        try:
            # Scroll down progressively so ScrollTrigger reveals Exploded3DShowcase
            for y in [1200, 2400, 3600, 4800]:
                page.evaluate(f"window.scrollTo(0, {y})")
                time.sleep(0.4)
            el = page.locator("text=3D").last
            if el.count() > 0:
                el.scroll_into_view_if_needed()
                time.sleep(1.5)
            else:
                canvas = page.locator("canvas").last
                if canvas.count() > 0:
                    canvas.scroll_into_view_if_needed()
                    time.sleep(1.5)
        except Exception as e:
            print("3D scroll warn:", e)
        snap(cdp, "fig_6_3_3d_showroom.png")

        # 2. fig_6_1_campus_map.png (Live Map -> Interactive Haldwani & Amrapali University Map)
        click_nav(page, ["Live Map"])
        time.sleep(2.0)
        try:
            page.evaluate("window.scrollTo(0, 560)")
            time.sleep(2.5)  # wait for Leaflet tiles & ScrollTrigger
        except Exception:
            pass
        snap(cdp, "fig_6_1_campus_map.png")

        # 3. fig_6_2_post_ride_helmet.png (Rides -> Offer a Ride)
        click_nav(page, ["Rides"])
        time.sleep(1.5)
        page.evaluate("window.scrollTo(0, 0)")
        time.sleep(0.5)
        for tab_txt in ["Offer Ride", "Offer a Ride", "Post a Ride", "Post Ride"]:
            try:
                btn = page.locator(f"button:has-text('{tab_txt}')").first
                if btn.is_visible(timeout=1500):
                    btn.click()
                    time.sleep(1.2)
                    break
            except Exception:
                pass
        try:
            helmet_lbl = page.locator("text=spare helmet").first
            if helmet_lbl.count() > 0:
                helmet_lbl.scroll_into_view_if_needed()
                time.sleep(0.6)
        except Exception:
            pass
        snap(cdp, "fig_6_2_post_ride_helmet.png")

        # 4. fig_6_6_buddy_chat_sos.png (Buddies page)
        click_nav(page, ["Buddies"])
        time.sleep(2.0)
        page.evaluate("window.scrollTo(0, 0)")
        time.sleep(0.8)
        snap(cdp, "fig_6_6_buddy_chat_sos.png")

        # 5. fig_6_5_guard_portal.png (Guard Portal -> Sign In as Gate Security -> Guard Demo)
        click_nav(page, ["Guard Portal"])
        time.sleep(1.5)
        try:
            sign_btn = page.locator("button:has-text('Sign In as Gate Security')").first
            if sign_btn.is_visible(timeout=2000):
                sign_btn.click()
                time.sleep(1.5)
                guard_demo = page.locator("button:has-text('Guard')").last
                if guard_demo.is_visible(timeout=2000):
                    guard_demo.click()
                    time.sleep(2.5)
                    ensure_english(page)
                    click_nav(page, ["Guard Portal"])
                    time.sleep(2.0)
        except Exception as e:
            print("Guard login warn:", e)
        page.evaluate("window.scrollTo(0, 0)")
        time.sleep(1.0)
        snap(cdp, "fig_6_5_guard_portal.png")

        browser.close()
        print("Updated screenshots captured!")


if __name__ == "__main__":
    main()

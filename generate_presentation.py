import os
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN
from pptx.enum.shapes import MSO_SHAPE

def create_presentation():
    prs = Presentation()
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)
    blank_layout = prs.slide_layouts[6]

    # Color Palette Definitions
    COLOR_BG_DARK = RGBColor(0x0F, 0x17, 0x2A)       # #0F172A Deep Navy
    COLOR_BG_LIGHT = RGBColor(0xF8, 0xFA, 0xFC)      # #F8FAFC Warm Off-White / Slate 50
    COLOR_CARD_BG = RGBColor(0xFF, 0xFF, 0xFF)       # Pure White card
    COLOR_CARD_BORDER = RGBColor(0xE2, 0xE8, 0xF0)   # Slate 200 border
    COLOR_EMERALD = RGBColor(0x05, 0x96, 0x69)       # #059669 Primary Accent
    COLOR_EMERALD_BG = RGBColor(0xEC, 0xFD, 0xF5)    # Emerald light tint
    COLOR_AMBER = RGBColor(0xD9, 0x77, 0x06)         # #D97706 Warning/Notice
    COLOR_AMBER_BG = RGBColor(0xFF, 0xFB, 0xEB)      # Amber light tint
    COLOR_SLATE_800 = RGBColor(0x1E, 0x29, 0x3B)    # Slate 800 body dark
    COLOR_SLATE_700 = RGBColor(0x33, 0x41, 0x55)    # Slate 700 text
    COLOR_SLATE_500 = RGBColor(0x64, 0x74, 0x8B)    # Slate 500 subtitle/muted
    COLOR_SLATE_400 = RGBColor(0x94, 0xA3, 0xB8)    # Slate 400 caption
    COLOR_WHITE = RGBColor(0xFF, 0xFF, 0xFF)
    COLOR_BLUE_BG = RGBColor(0xF0, 0xF9, 0xFF)
    COLOR_BLUE_LINE = RGBColor(0x02, 0x84, 0xC7)

    FONT_HEADING = "Segoe UI"
    FONT_BODY = "Segoe UI"

    def set_slide_background(slide, color):
        bg = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, 0, 0, Inches(13.333), Inches(7.5))
        bg.fill.solid()
        bg.fill.fore_color.rgb = color
        bg.line.fill.background()
        return bg

    def add_header(slide, title, category=None, dark=False, slide_num=None):
        top_offset = Inches(0.4)
        if category:
            cat_box = slide.shapes.add_textbox(Inches(0.8), top_offset, Inches(10), Inches(0.35))
            tf = cat_box.text_frame
            tf.word_wrap = True
            tf.margin_left = tf.margin_top = tf.margin_right = tf.margin_bottom = 0
            p = tf.paragraphs[0]
            p.text = category.upper()
            p.font.name = FONT_HEADING
            p.font.size = Pt(10)
            p.font.bold = True
            p.font.color.rgb = COLOR_EMERALD if not dark else RGBColor(0x34, 0xD3, 0x99)
            top_offset += Inches(0.28)

        title_box = slide.shapes.add_textbox(Inches(0.8), top_offset, Inches(10.5), Inches(0.75))
        tf = title_box.text_frame
        tf.word_wrap = True
        tf.margin_left = tf.margin_top = tf.margin_right = tf.margin_bottom = 0
        p = tf.paragraphs[0]
        p.text = title
        p.font.name = FONT_HEADING
        p.font.size = Pt(24)
        p.font.bold = True
        p.font.color.rgb = COLOR_WHITE if dark else COLOR_SLATE_800

        # Optional slide number & footer tag
        if slide_num is not None:
            foot_box = slide.shapes.add_textbox(Inches(11.5), Inches(7.05), Inches(1.0), Inches(0.3))
            ftf = foot_box.text_frame
            ftf.margin_left = ftf.margin_top = ftf.margin_right = ftf.margin_bottom = 0
            fp = ftf.paragraphs[0]
            fp.text = f"{slide_num:02d} / 13"
            fp.font.name = FONT_BODY
            fp.font.size = Pt(10)
            fp.font.color.rgb = COLOR_SLATE_400 if not dark else COLOR_SLATE_500
            fp.alignment = PP_ALIGN.RIGHT

            brand_box = slide.shapes.add_textbox(Inches(0.8), Inches(7.05), Inches(6.0), Inches(0.3))
            btf = brand_box.text_frame
            btf.margin_left = btf.margin_top = btf.margin_right = btf.margin_bottom = 0
            bp = btf.paragraphs[0]
            bp.text = "BuggyWala — B.Tech CSE 7th Sem Capstone | Amrapali Group of Institutes"
            bp.font.name = FONT_BODY
            bp.font.size = Pt(9.5)
            bp.font.color.rgb = COLOR_SLATE_400 if not dark else COLOR_SLATE_500

    def add_card(slide, left, top, width, height, bg_color=COLOR_CARD_BG, border_color=COLOR_CARD_BORDER):
        card = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, left, top, width, height)
        card.fill.solid()
        card.fill.fore_color.rgb = bg_color
        if border_color:
            card.line.color.rgb = border_color
            card.line.width = Pt(1)
        else:
            card.line.fill.background()
        return card

    # ==========================================
    # SLIDE 1: Title Slide (Dark Navy)
    # ==========================================
    s1 = prs.slides.add_slide(blank_layout)
    set_slide_background(s1, COLOR_BG_DARK)

    # Top Pill Badge
    badge = s1.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), Inches(0.7), Inches(5.8), Inches(0.38))
    badge.fill.solid()
    badge.fill.fore_color.rgb = RGBColor(0x1E, 0x29, 0x3B)
    badge.line.color.rgb = RGBColor(0x33, 0x41, 0x55)
    badge.line.width = Pt(1)
    tf = badge.text_frame
    tf.margin_left = Inches(0.15)
    tf.margin_top = Inches(0.04)
    p = tf.paragraphs[0]
    p.text = "Amrapali Group of Institutes, Haldwani | Dept. of CSE"
    p.font.name = FONT_BODY
    p.font.size = Pt(11)
    p.font.bold = True
    p.font.color.rgb = RGBColor(0x34, 0xD3, 0x99)

    # Main Project Title
    title_box = s1.shapes.add_textbox(Inches(0.8), Inches(1.3), Inches(11.5), Inches(1.1))
    tf = title_box.text_frame
    tf.word_wrap = True
    tf.margin_left = tf.margin_top = tf.margin_right = tf.margin_bottom = 0
    p = tf.paragraphs[0]
    p.text = "BuggyWala"
    p.font.name = FONT_HEADING
    p.font.size = Pt(46)
    p.font.bold = True
    p.font.color.rgb = COLOR_WHITE

    # Subtitle
    sub_box = s1.shapes.add_textbox(Inches(0.8), Inches(2.45), Inches(11.5), Inches(0.9))
    tf = sub_box.text_frame
    tf.word_wrap = True
    tf.margin_left = tf.margin_top = tf.margin_right = tf.margin_bottom = 0
    p = tf.paragraphs[0]
    p.text = "A Verified Community Carpool Platform with Live-GPS Ride Matching, PIN-Verified Pickup, Capped Fuel-Cost Sharing & SOS Safety Features"
    p.font.name = FONT_BODY
    p.font.size = Pt(15)
    p.font.color.rgb = RGBColor(0xCB, 0xD5, 0xE1)

    # Live Demo pill
    demo_box = s1.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), Inches(3.5), Inches(4.3), Inches(0.42))
    demo_box.fill.solid()
    demo_box.fill.fore_color.rgb = RGBColor(0x06, 0x4E, 0x3B)
    demo_box.line.color.rgb = RGBColor(0x05, 0x96, 0x69)
    demo_box.line.width = Pt(1)
    tf = demo_box.text_frame
    tf.margin_left = Inches(0.18)
    tf.margin_top = Inches(0.06)
    p = tf.paragraphs[0]
    p.text = "LIVE PROTOTYPE: https://buggy-wala.vercel.app/"
    p.font.name = FONT_BODY
    p.font.size = Pt(11)
    p.font.bold = True
    p.font.color.rgb = RGBColor(0xA7, 0xF3, 0xD0)

    # Separator Line
    sep = s1.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0.8), Inches(4.25), Inches(11.733), Inches(0.02))
    sep.fill.solid()
    sep.fill.fore_color.rgb = RGBColor(0x33, 0x41, 0x55)
    sep.line.fill.background()

    # Bottom Grid: Guide on left, Team on right
    # Project Guide Card
    guide_card = add_card(s1, Inches(0.8), Inches(4.5), Inches(3.6), Inches(2.3), bg_color=RGBColor(0x1E, 0x29, 0x3B), border_color=RGBColor(0x33, 0x41, 0x55))
    tf = guide_card.text_frame
    tf.margin_left = Inches(0.3)
    tf.margin_top = Inches(0.25)
    p = tf.paragraphs[0]
    p.text = "PROJECT GUIDE"
    p.font.name = FONT_HEADING
    p.font.size = Pt(11)
    p.font.bold = True
    p.font.color.rgb = RGBColor(0x94, 0xA3, 0xB8)

    p2 = tf.add_paragraph()
    p2.text = "Dr. Anujha Mishra"
    p2.font.name = FONT_HEADING
    p2.font.size = Pt(18)
    p2.font.bold = True
    p2.font.color.rgb = COLOR_WHITE
    p2.space_before = Pt(8)

    p3 = tf.add_paragraph()
    p3.text = "Department of Computer Science & Engineering\nAmrapali Group of Institutes"
    p3.font.name = FONT_BODY
    p3.font.size = Pt(11.5)
    p3.font.color.rgb = RGBColor(0x94, 0xA3, 0xB8)
    p3.space_before = Pt(6)

    # Team Members Card
    team_card = add_card(s1, Inches(4.7), Inches(4.5), Inches(7.8), Inches(2.3), bg_color=RGBColor(0x1E, 0x29, 0x3B), border_color=RGBColor(0x33, 0x41, 0x55))
    tf = team_card.text_frame
    tf.margin_left = Inches(0.3)
    tf.margin_top = Inches(0.25)
    p = tf.paragraphs[0]
    p.text = "PRESENTED BY (B.TECH CSE, 7TH SEMESTER | NOV 2026)"
    p.font.name = FONT_HEADING
    p.font.size = Pt(11)
    p.font.bold = True
    p.font.color.rgb = RGBColor(0x94, 0xA3, 0xB8)

    # Team members in 2 columns inside card using text boxes
    members_left = [
        ("Kunal Bisht", "230030101027"),
        ("Rakesh Pandey", "230030101048"),
        ("Gaurav Joshi", "230030101019")
    ]
    members_right = [
        ("Mayank Danu", "230030101033"),
        ("Abhishek Chamiyal", "230030101003")
    ]

    for idx, (name, roll) in enumerate(members_left):
        mb = s1.shapes.add_textbox(Inches(5.0), Inches(5.0 + idx * 0.52), Inches(3.5), Inches(0.45))
        mtf = mb.text_frame
        mtf.margin_left = mtf.margin_top = mtf.margin_right = mtf.margin_bottom = 0
        p = mtf.paragraphs[0]
        p.text = f"{name} "
        p.font.name = FONT_BODY
        p.font.size = Pt(13)
        p.font.bold = True
        p.font.color.rgb = COLOR_WHITE
        run = p.add_run()
        run.text = f"({roll})"
        run.font.size = Pt(11.5)
        run.font.bold = False
        run.font.color.rgb = RGBColor(0x34, 0xD3, 0x99)

    for idx, (name, roll) in enumerate(members_right):
        mb = s1.shapes.add_textbox(Inches(8.7), Inches(5.0 + idx * 0.52), Inches(3.5), Inches(0.45))
        mtf = mb.text_frame
        mtf.margin_left = mtf.margin_top = mtf.margin_right = mtf.margin_bottom = 0
        p = mtf.paragraphs[0]
        p.text = f"{name} "
        p.font.name = FONT_BODY
        p.font.size = Pt(13)
        p.font.bold = True
        p.font.color.rgb = COLOR_WHITE
        run = p.add_run()
        run.text = f"({roll})"
        run.font.size = Pt(11.5)
        run.font.bold = False
        run.font.color.rgb = RGBColor(0x34, 0xD3, 0x99)


    # ==========================================
    # SLIDE 2: The Problem We Observed
    # ==========================================
    s2 = prs.slides.add_slide(blank_layout)
    set_slide_background(s2, COLOR_BG_LIGHT)
    add_header(s2, "Commuter Inefficiencies on Haldwani & Campus Corridors", "Context & Problem Statement", slide_num=2)

    # 3 Distinct Problem Cards with specific real-world campus context
    problems = [
        {
            "num": "01",
            "title": "Half-Empty Daily Commutes",
            "tag": "Capacity Wastage",
            "tag_color": COLOR_AMBER,
            "tag_bg": COLOR_AMBER_BG,
            "bullets": [
                "Students & faculty travel from Haldwani, Kathgodam & Lalkuan to Amrapali Institute with empty seats.",
                "Two-wheelers and private cars travel along identical routes while transit-dependent peers wait for irregular local transport.",
                "Increases individual fuel expense and campus gate congestion during morning peak hours (8:30–9:30 AM)."
            ]
        },
        {
            "num": "02",
            "title": "Pickup Uncertainty & Coordination Chaos",
            "tag": "Coordination Gap",
            "tag_color": COLOR_EMERALD,
            "tag_bg": COLOR_EMERALD_BG,
            "bullets": [
                "Riders rely on chaotic WhatsApp batches with 200+ unorganized messages and missed coordination.",
                "Zero real-time visibility: Campus gates, blocks, and roadside pickup stops lack live location sharing.",
                "Vehicle mismatches and delayed meetups lead to abandoned ride plans and missed 1st-period lectures."
            ]
        },
        {
            "num": "03",
            "title": "Trust, Safety & Fair Cost Deficits",
            "tag": "Safety & Financial Risk",
            "tag_color": RGBColor(0xDC, 0x26, 0x26),
            "tag_bg": RGBColor(0xFE, 0xF2, 0xF2),
            "bullets": [
                "No community verification (.ac.in or institutional ID) leaves commuters riding with unverified strangers.",
                "Arbitrary, unfair cost splits cause friction; no structured distance-based fuel calculation exists.",
                "Absence of safety rails: female students lack women-only options, with zero SOS or live emergency link sharing."
            ]
        }
    ]

    card_w = Inches(3.68)
    card_h = Inches(5.1)
    card_gap = Inches(0.38)
    start_x = Inches(0.8)

    for i, pdata in enumerate(problems):
        x = start_x + i * (card_w + card_gap)
        card = add_card(s2, x, Inches(1.5), card_w, card_h)
        
        # Tag pill
        tag_shape = s2.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, x + Inches(0.3), Inches(1.8), Inches(2.2), Inches(0.32))
        tag_shape.fill.solid()
        tag_shape.fill.fore_color.rgb = pdata["tag_bg"]
        tag_shape.line.color.rgb = pdata["tag_color"]
        tag_shape.line.width = Pt(1)
        ttf = tag_shape.text_frame
        ttf.margin_left = Inches(0.12)
        ttf.margin_top = Inches(0.04)
        tp = ttf.paragraphs[0]
        tp.text = pdata["tag"].upper()
        tp.font.name = FONT_HEADING
        tp.font.size = Pt(9.5)
        tp.font.bold = True
        tp.font.color.rgb = pdata["tag_color"]

        # Number watermark
        num_box = s2.shapes.add_textbox(x + card_w - Inches(1.1), Inches(1.6), Inches(0.8), Inches(0.6))
        ntf = num_box.text_frame
        ntf.margin_right = Inches(0.1)
        np = ntf.paragraphs[0]
        np.text = pdata["num"]
        np.font.name = FONT_HEADING
        np.font.size = Pt(26)
        np.font.bold = True
        np.font.color.rgb = COLOR_SLATE_400
        np.alignment = PP_ALIGN.RIGHT

        # Title
        t_box = s2.shapes.add_textbox(x + Inches(0.3), Inches(2.25), card_w - Inches(0.6), Inches(0.7))
        ttf = t_box.text_frame
        ttf.word_wrap = True
        ttf.margin_left = ttf.margin_top = ttf.margin_right = ttf.margin_bottom = 0
        tp = ttf.paragraphs[0]
        tp.text = pdata["title"]
        tp.font.name = FONT_HEADING
        tp.font.size = Pt(17)
        tp.font.bold = True
        tp.font.color.rgb = COLOR_SLATE_800

        # Bullet list
        b_box = s2.shapes.add_textbox(x + Inches(0.3), Inches(3.05), card_w - Inches(0.6), Inches(3.3))
        btf = b_box.text_frame
        btf.word_wrap = True
        btf.margin_left = btf.margin_top = btf.margin_right = btf.margin_bottom = 0
        for b_idx, bullet in enumerate(pdata["bullets"]):
            p = btf.paragraphs[0] if b_idx == 0 else btf.add_paragraph()
            p.text = f"• {bullet}"
            p.font.name = FONT_BODY
            p.font.size = Pt(13)
            p.font.color.rgb = COLOR_SLATE_700
            p.space_after = Pt(10)


    # ==========================================
    # SLIDE 3: What BuggyWala Solves (Objectives O1-O6)
    # ==========================================
    s3 = prs.slides.add_slide(blank_layout)
    set_slide_background(s3, COLOR_BG_LIGHT)
    add_header(s3, "Engineering Objectives & Solution Architecture", "Project Objectives (O1 – O6)", slide_num=3)

    objectives = [
        ("O1", "Live GPS Discovery", "Detect device coordinates and visualize nearby available rides, campus gates, shops, and transit stops in under 3 taps."),
        ("O2", "Community-First Matching", "Filter and rank rides by verified institute (.ac.in domain, institutional badge) within a configurable 500m to 2km detour radius."),
        ("O3", "10-Min Request Workflow", "Seat booking state machine with direct driver accept/decline; automatically times out after 10 idle minutes to avoid hanging requests."),
        ("O4", "PIN-Verified Pickup", "Cryptographically generated 4-digit PIN per passenger; hides private phone numbers until physical pickup is authenticated."),
        ("O5", "Capped Fuel Cost Split", "Automated per-kilometer fair fuel sharing formula (max ₹5/km cap, ₹0 platform commission, strict 14 trips/week driver limit)."),
        ("O6", "Safety Suite & Bilingual UI", "Restricted women-only ride flag, live emergency /t/<token> tracking link, one-tap 112 SOS caller, and English/Hindi language toggle.")
    ]

    grid_w = Inches(3.68)
    grid_h = Inches(2.4)
    grid_gap_x = Inches(0.38)
    grid_gap_y = Inches(0.28)

    for idx, (code, title, desc) in enumerate(objectives):
        row = idx // 3
        col = idx % 3
        gx = Inches(0.8) + col * (grid_w + grid_gap_x)
        gy = Inches(1.5) + row * (grid_h + grid_gap_y)

        card = add_card(s3, gx, gy, grid_w, grid_h)

        # Code Badge
        cb = s3.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, gx + Inches(0.25), gy + Inches(0.25), Inches(0.65), Inches(0.35))
        cb.fill.solid()
        cb.fill.fore_color.rgb = COLOR_EMERALD_BG
        cb.line.color.rgb = COLOR_EMERALD
        cb.line.width = Pt(1)
        ctf = cb.text_frame
        ctf.margin_left = Inches(0.05)
        ctf.margin_top = Inches(0.05)
        cp = ctf.paragraphs[0]
        cp.text = code
        cp.font.name = FONT_HEADING
        cp.font.size = Pt(12)
        cp.font.bold = True
        cp.font.color.rgb = COLOR_EMERALD
        cp.alignment = PP_ALIGN.CENTER

        # Title
        tb = s3.shapes.add_textbox(gx + Inches(1.05), gy + Inches(0.25), grid_w - Inches(1.3), Inches(0.4))
        ttf = tb.text_frame
        ttf.word_wrap = True
        ttf.margin_left = ttf.margin_top = ttf.margin_right = ttf.margin_bottom = 0
        tp = ttf.paragraphs[0]
        tp.text = title
        tp.font.name = FONT_HEADING
        tp.font.size = Pt(15)
        tp.font.bold = True
        tp.font.color.rgb = COLOR_SLATE_800

        # Description
        db = s3.shapes.add_textbox(gx + Inches(0.25), gy + Inches(0.8), grid_w - Inches(0.5), Inches(1.4))
        dtf = db.text_frame
        dtf.word_wrap = True
        dtf.margin_left = dtf.margin_top = dtf.margin_right = dtf.margin_bottom = 0
        dp = dtf.paragraphs[0]
        dp.text = desc
        dp.font.name = FONT_BODY
        dp.font.size = Pt(12)
        dp.font.color.rgb = COLOR_SLATE_700


    # ==========================================
    # SLIDE 4: Project Scope (In Scope vs Out of Scope)
    # ==========================================
    s4 = prs.slides.add_slide(blank_layout)
    set_slide_background(s4, COLOR_BG_LIGHT)
    add_header(s4, "Project Boundaries: Implementation Scope & Delimitations", "Engineering Boundaries", slide_num=4)

    in_scope_items = [
        ("Responsive Web Architecture", "Cross-device Next.js web application supporting mobile and desktop with Home, Search, Post, Requests, My Rides, Safety, and Profile views."),
        ("Browser GPS & OpenStreetMap", "Live client-side geolocation, nearby stops/shop pin layers, and distance calculations via OpenStreetMap without paid vendor locks."),
        ("Community Auth & Verification", "College community isolation via .ac.in institutional emails, corporate domains, and phone-based OTP verification."),
        ("PIN Verification & In-Ride Chat", "Secure 4-digit numeric verification handshake between rider and driver; privacy-first in-ride messaging channel."),
        ("Capped Cost Sharing Engine", "Statutory non-commercial fuel reimbursement model strictly capped at maximum 14 driver trips/week to ensure legal compliance.")
    ]

    out_scope_items = [
        ("Native Mobile Binaries", "No compiled APK/IPA binaries for iOS App Store or Google Play Store in this phase; standard mobile PWA web delivery utilized."),
        ("In-App Payment Gateway / Wallet", "Zero financial intermediation, digital wallets, or merchant commissions to prevent commercial taxi licensing violations."),
        ("Commercial Taxi / For-Profit Driving", "Explicitly excludes gig-economy drivers, surge algorithms, commission cuts, or profit generation of any kind."),
        ("Physical Campus Gate Hardware", "No hardware RFID barriers, optical boom-gate sensors, or microcontroller installations at campus entry gates."),
        ("Automated Turn-by-Turn Navigation", "No custom voice-guided road turn navigation engine; relies on external native map handlers for driver route playback.")
    ]

    col_w = Inches(5.65)
    col_h = Inches(5.1)

    # In Scope Card (Emerald top accent)
    card_in = add_card(s4, Inches(0.8), Inches(1.5), col_w, col_h)
    # Header strip inside card
    strip_in = s4.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0.8), Inches(1.5), col_w, Inches(0.55))
    strip_in.fill.solid()
    strip_in.fill.fore_color.rgb = COLOR_EMERALD_BG
    strip_in.line.color.rgb = COLOR_EMERALD
    strip_in.line.width = Pt(1)
    stf = strip_in.text_frame
    stf.margin_left = Inches(0.3)
    stf.margin_top = Inches(0.12)
    sp = stf.paragraphs[0]
    sp.text = "IN SCOPE (DELIVERED IN VERSION 1.0)"
    sp.font.name = FONT_HEADING
    sp.font.size = Pt(12)
    sp.font.bold = True
    sp.font.color.rgb = COLOR_EMERALD

    for idx, (title, desc) in enumerate(in_scope_items):
        item_box = s4.shapes.add_textbox(Inches(1.1), Inches(2.2 + idx * 0.88), col_w - Inches(0.6), Inches(0.8))
        itf = item_box.text_frame
        itf.word_wrap = True
        itf.margin_left = itf.margin_top = itf.margin_right = itf.margin_bottom = 0
        p = itf.paragraphs[0]
        p.text = f"✓  {title}: "
        p.font.name = FONT_HEADING
        p.font.size = Pt(12.5)
        p.font.bold = True
        p.font.color.rgb = COLOR_SLATE_800
        run = p.add_run()
        run.text = desc
        run.font.name = FONT_BODY
        run.font.size = Pt(11.5)
        run.font.bold = False
        run.font.color.rgb = COLOR_SLATE_700

    # Out of Scope Card (Amber/Slate top accent)
    card_out = add_card(s4, Inches(6.88), Inches(1.5), col_w, col_h)
    strip_out = s4.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(6.88), Inches(1.5), col_w, Inches(0.55))
    strip_out.fill.solid()
    strip_out.fill.fore_color.rgb = COLOR_AMBER_BG
    strip_out.line.color.rgb = COLOR_AMBER
    strip_out.line.width = Pt(1)
    stf = strip_out.text_frame
    stf.margin_left = Inches(0.3)
    stf.margin_top = Inches(0.12)
    sp = stf.paragraphs[0]
    sp.text = "OUT OF SCOPE (DELIBERATE DESIGN BOUNDARIES)"
    sp.font.name = FONT_HEADING
    sp.font.size = Pt(12)
    sp.font.bold = True
    sp.font.color.rgb = COLOR_AMBER

    for idx, (title, desc) in enumerate(out_scope_items):
        item_box = s4.shapes.add_textbox(Inches(7.18), Inches(2.2 + idx * 0.88), col_w - Inches(0.6), Inches(0.8))
        itf = item_box.text_frame
        itf.word_wrap = True
        itf.margin_left = itf.margin_top = itf.margin_right = itf.margin_bottom = 0
        p = itf.paragraphs[0]
        p.text = f"✕  {title}: "
        p.font.name = FONT_HEADING
        p.font.size = Pt(12.5)
        p.font.bold = True
        p.font.color.rgb = COLOR_SLATE_800
        run = p.add_run()
        run.text = desc
        run.font.name = FONT_BODY
        run.font.size = Pt(11.5)
        run.font.bold = False
        run.font.color.rgb = COLOR_SLATE_700


    # ==========================================
    # SLIDE 5: Agile Methodology (8-Week Sprint Plan)
    # ==========================================
    s5 = prs.slides.add_slide(blank_layout)
    set_slide_background(s5, COLOR_BG_LIGHT)
    add_header(s5, "Iterative Agile Delivery: 8-Week Capstone Engineering Plan", "Development Methodology", slide_num=5)

    sprints = [
        {
            "badge": "SPRINT 1 (WEEKS 1–2)",
            "title": "Foundation & UX Architecture",
            "points": [
                "Detailed stakeholder interview with Haldwani commuters & campus students.",
                "Wireframe modeling for mobile-first layout (Home, Post, Search screens).",
                "Next.js App Router setup with Tailwind CSS utility styling.",
                "Bilingual internationalization setup (English / Hindi toggle system)."
            ]
        },
        {
            "badge": "SPRINT 2 (WEEKS 3–4)",
            "title": "Mapping & Geospatial Indexing",
            "points": [
                "HTML5 Geolocation API integration with coordinate validation.",
                "Leaflet.js interactive maps with custom OpenStreetMap tile server.",
                "Campus reference points: Institutes, local shops, bus stops layer.",
                "Haversine detour filtering (0.5 km, 1.0 km, 2.0 km bounds)."
            ]
        },
        {
            "badge": "SPRINT 3 (WEEKS 5–6)",
            "title": "State Engine & PIN Handshake",
            "points": [
                "Seat request pipeline: Pending -> Accepted / Declined lifecycle.",
                "10-minute automated timeout garbage collector for unresponded requests.",
                "4-digit OTP-style cryptographic PIN generator per passenger seat.",
                "Distance-based fuel sharing formula with statutory rate caps."
            ]
        },
        {
            "badge": "SPRINT 4 (WEEKS 7–8)",
            "title": "Safety Suite & Production Release",
            "points": [
                "Emergency /t/<token> live tracking page accessible without login.",
                "Direct 112 emergency calling link and gender-restricted ride toggle.",
                "Blind two-way rating engine (visible only after >= 3 reviews / 72 hours).",
                "Continuous Integration & Vercel deployment with live smoke testing."
            ]
        }
    ]

    sp_w = Inches(2.72)
    sp_h = Inches(5.1)
    sp_gap = Inches(0.28)

    # Connecting workflow arrow line across top
    line_conn = s5.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(1.5), Inches(1.68), Inches(9.8), Inches(0.04))
    line_conn.fill.solid()
    line_conn.fill.fore_color.rgb = COLOR_CARD_BORDER
    line_conn.line.fill.background()

    for idx, sp in enumerate(sprints):
        sx = Inches(0.8) + idx * (sp_w + sp_gap)
        card = add_card(s5, sx, Inches(1.5), sp_w, sp_h)

        # Step Indicator Circle
        circ = s5.shapes.add_shape(MSO_SHAPE.OVAL, sx + Inches(0.2), Inches(1.7), Inches(0.4), Inches(0.4))
        circ.fill.solid()
        circ.fill.fore_color.rgb = COLOR_EMERALD if idx == 3 else COLOR_SLATE_800
        circ.line.fill.background()
        ctf = circ.text_frame
        ctf.margin_left = ctf.margin_top = ctf.margin_right = ctf.margin_bottom = 0
        cp = ctf.paragraphs[0]
        cp.text = str(idx + 1)
        cp.font.name = FONT_HEADING
        cp.font.size = Pt(12)
        cp.font.bold = True
        cp.font.color.rgb = COLOR_WHITE
        cp.alignment = PP_ALIGN.CENTER

        # Badge
        bb = s5.shapes.add_textbox(sx + Inches(0.7), Inches(1.72), sp_w - Inches(0.8), Inches(0.35))
        btf = bb.text_frame
        btf.margin_left = btf.margin_top = btf.margin_right = btf.margin_bottom = 0
        bp = btf.paragraphs[0]
        bp.text = sp["badge"]
        bp.font.name = FONT_HEADING
        bp.font.size = Pt(10)
        bp.font.bold = True
        bp.font.color.rgb = COLOR_EMERALD

        # Title
        tb = s5.shapes.add_textbox(sx + Inches(0.2), Inches(2.25), sp_w - Inches(0.4), Inches(0.65))
        ttf = tb.text_frame
        ttf.word_wrap = True
        ttf.margin_left = ttf.margin_top = ttf.margin_right = ttf.margin_bottom = 0
        tp = ttf.paragraphs[0]
        tp.text = sp["title"]
        tp.font.name = FONT_HEADING
        tp.font.size = Pt(14)
        tp.font.bold = True
        tp.font.color.rgb = COLOR_SLATE_800

        # Points
        pb = s5.shapes.add_textbox(sx + Inches(0.2), Inches(3.0), sp_w - Inches(0.4), Inches(3.4))
        ptf = pb.text_frame
        ptf.word_wrap = True
        ptf.margin_left = ptf.margin_top = ptf.margin_right = ptf.margin_bottom = 0
        for p_idx, pt_text in enumerate(sp["points"]):
            p = ptf.paragraphs[0] if p_idx == 0 else ptf.add_paragraph()
            p.text = f"• {pt_text}"
            p.font.name = FONT_BODY
            p.font.size = Pt(12)
            p.font.color.rgb = COLOR_SLATE_700
            p.space_after = Pt(8)


    # ==========================================
    # SLIDE 6: Core Matching & Cost-Sharing Logic
    # ==========================================
    s6 = prs.slides.add_slide(blank_layout)
    set_slide_background(s6, COLOR_BG_LIGHT)
    add_header(s6, "Algorithmic Detour Matching & Legal Fuel-Share Logic", "Core Engineering Logic", slide_num=6)

    # Left Column: Mathematical Models
    card_math = add_card(s6, Inches(0.8), Inches(1.5), Inches(5.65), Inches(5.1))
    
    # Haversine Box inside Left Card
    h_box = add_card(s6, Inches(1.1), Inches(1.8), Inches(5.05), Inches(2.1), bg_color=COLOR_BLUE_BG, border_color=COLOR_BLUE_LINE)
    htf = h_box.text_frame
    htf.margin_left = Inches(0.25)
    htf.margin_top = Inches(0.18)
    p = htf.paragraphs[0]
    p.text = "1. HAVERSINE DETOUR MATCHING"
    p.font.name = FONT_HEADING
    p.font.size = Pt(12)
    p.font.bold = True
    p.font.color.rgb = COLOR_BLUE_LINE

    p2 = htf.add_paragraph()
    p2.text = "d = 2R · arcsin(√(sin²(Δφ/2) + cos(φ1)cos(φ2)sin²(Δλ/2)))"
    p2.font.name = "Consolas"
    p2.font.size = Pt(12)
    p2.font.bold = True
    p2.font.color.rgb = COLOR_SLATE_800
    p2.space_before = Pt(6)

    p3 = htf.add_paragraph()
    p3.text = "• Radius of Earth R = 6,371 km\n• Rider pickup is valid iff Detour ≤ Driver Radius (0.5, 1.0, or 2.0 km)\n• Strict platform-enforced hard ceiling of 3.0 km"
    p3.font.name = FONT_BODY
    p3.font.size = Pt(11)
    p3.font.color.rgb = COLOR_SLATE_700
    p3.space_before = Pt(6)

    # Cost Share Box inside Left Card
    c_box = add_card(s6, Inches(1.1), Inches(4.1), Inches(5.05), Inches(2.2), bg_color=COLOR_EMERALD_BG, border_color=COLOR_EMERALD)
    ctf = c_box.text_frame
    ctf.margin_left = Inches(0.25)
    ctf.margin_top = Inches(0.18)
    p = ctf.paragraphs[0]
    p.text = "2. EQUITABLE FUEL SHARE COMPUTATION"
    p.font.name = FONT_HEADING
    p.font.size = Pt(12)
    p.font.bold = True
    p.font.color.rgb = COLOR_EMERALD

    p2 = ctf.add_paragraph()
    p2.text = "Rider Share = (rv × Distance) / Total Commuters (N)"
    p2.font.name = "Consolas"
    p2.font.size = Pt(12)
    p2.font.bold = True
    p2.font.color.rgb = COLOR_SLATE_800
    p2.space_before = Pt(6)

    p3 = ctf.add_paragraph()
    p3.text = "• Rate rv: ₹4.5/km (Two-Wheelers), ₹9.0/km (Four-Wheelers)\n• Example: 2.0 km campus trip ÷ 2 riders = ₹4.5 per rider\n• Legally non-commercial: max ₹5.00/km hard cap displayed upfront"
    p3.font.name = FONT_BODY
    p3.font.size = Pt(11)
    p3.font.color.rgb = COLOR_SLATE_700
    p3.space_before = Pt(6)

    # Right Column: Operational Rules & Constraints
    card_rules = add_card(s6, Inches(6.88), Inches(1.5), Inches(5.65), Inches(5.1))
    rtf = card_rules.text_frame
    rtf.margin_left = Inches(0.35)
    rtf.margin_top = Inches(0.3)
    p = rtf.paragraphs[0]
    p.text = "OPERATIONAL CONSTRAINTS & COMPLIANCE RULES"
    p.font.name = FONT_HEADING
    p.font.size = Pt(12)
    p.font.bold = True
    p.font.color.rgb = COLOR_SLATE_500

    rules = [
        ("Community-Priority Ranking", "Search queries rank rides first by verified institution match (.ac.in / Amrapali domain), then by minimum detour distance, and finally by departure timestamp."),
        ("10-Minute Timeout Invariant", "Ride requests expire automatically if the driver does not accept within 10 minutes, liberating riders to book alternative campus rides without locking state."),
        ("10^4 Combinatoric PIN Space", "Secure 4-digit numeric code generated uniquely per passenger seat; requires physical verification before driver can transition ride to 'IN_TRANSIT'."),
        ("14 Trips/Week Statutory Limit", "To prevent commercial taxi operations and comply with MV Act guidelines, driver profiles are hard-capped at 14 trips per calendar week."),
        ("Blind 72-Hour Rating Protocol", "Reviews and star ratings remain hidden until both parties rate each other, or until 72 hours expire, mitigating retaliatory feedback loops.")
    ]

    for idx, (title, desc) in enumerate(rules):
        p = rtf.add_paragraph()
        p.text = f"• {title}: "
        p.font.name = FONT_HEADING
        p.font.size = Pt(12.5)
        p.font.bold = True
        p.font.color.rgb = COLOR_SLATE_800
        p.space_before = Pt(8)
        run = p.add_run()
        run.text = desc
        run.font.name = FONT_BODY
        run.font.size = Pt(11.5)
        run.font.bold = False
        run.font.color.rgb = COLOR_SLATE_700


    # ==========================================
    # SLIDE 7: User Journeys (Rider, Driver & Safety Flow)
    # ==========================================
    s7 = prs.slides.add_slide(blank_layout)
    set_slide_background(s7, COLOR_BG_LIGHT)
    add_header(s7, "End-to-End User Journeys: Rider, Driver & Safety Workflows", "User Experience Flows", slide_num=7)

    flows = [
        {
            "actor": "RIDER WORKFLOW",
            "bg": COLOR_BLUE_BG,
            "line": COLOR_BLUE_LINE,
            "steps": ["Sign in & Verify (.ac.in)", "Auto-Detect GPS & Route", "Request Seat (10m TTL)", "Receive 4-Digit PIN", "Share PIN at Pickup", "Live Trip Link & SOS 112"]
        },
        {
            "actor": "DRIVER WORKFLOW",
            "bg": COLOR_EMERALD_BG,
            "line": COLOR_EMERALD,
            "steps": ["Post Route & Detour (0.5–2km)", "Set Women-Only / Public", "Accept / Decline (10m)", "Input Rider PIN at Gate", "Complete Fair Shared Ride", "Submit Commuter Review"]
        },
        {
            "actor": "SAFETY WORKFLOW",
            "bg": COLOR_AMBER_BG,
            "line": COLOR_AMBER,
            "steps": ["Generate /t/<token> Link", "Share via WhatsApp/SMS", "Zero-Login Track View", "One-Tap 112 Emergency Call", "Mutual Block & Blacklist", "Blind 72h Mutual Rating"]
        }
    ]

    row_h = Inches(1.5)
    row_gap = Inches(0.28)

    for r_idx, flow in enumerate(flows):
        ry = Inches(1.5) + r_idx * (row_h + row_gap)
        card = add_card(s7, Inches(0.8), ry, Inches(11.733), row_h)

        # Actor badge on left
        ab = s7.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(1.0), ry + Inches(0.2), Inches(2.2), Inches(1.1))
        ab.fill.solid()
        ab.fill.fore_color.rgb = flow["bg"]
        ab.line.color.rgb = flow["line"]
        ab.line.width = Pt(1)
        atf = ab.text_frame
        atf.margin_left = Inches(0.15)
        atf.margin_top = Inches(0.3)
        ap = atf.paragraphs[0]
        ap.text = flow["actor"]
        ap.font.name = FONT_HEADING
        ap.font.size = Pt(12)
        ap.font.bold = True
        ap.font.color.rgb = flow["line"]
        ap.alignment = PP_ALIGN.CENTER

        # 6 Steps across
        step_w = Inches(1.38)
        step_gap = Inches(0.16)
        start_step_x = Inches(3.4)

        for s_idx, stext in enumerate(flow["steps"]):
            sx = start_step_x + s_idx * (step_w + step_gap)
            sb = s7.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, sx, ry + Inches(0.2), step_w, Inches(1.1))
            sb.fill.solid()
            sb.fill.fore_color.rgb = COLOR_CARD_BG
            sb.line.color.rgb = COLOR_CARD_BORDER
            sb.line.width = Pt(1)
            stf = sb.text_frame
            stf.margin_left = Inches(0.08)
            stf.margin_top = Inches(0.12)
            stf.word_wrap = True
            
            p1 = stf.paragraphs[0]
            p1.text = f"STEP {s_idx + 1}"
            p1.font.name = FONT_HEADING
            p1.font.size = Pt(8.5)
            p1.font.bold = True
            p1.font.color.rgb = flow["line"]

            p2 = stf.add_paragraph()
            p2.text = stext
            p2.font.name = FONT_BODY
            p2.font.size = Pt(10.5)
            p2.font.bold = True
            p2.font.color.rgb = COLOR_SLATE_800
            p2.space_before = Pt(3)

            # Arrow between steps
            if s_idx < len(flow["steps"]) - 1:
                arr = s7.shapes.add_textbox(sx + step_w, ry + Inches(0.5), step_gap, Inches(0.3))
                atf2 = arr.text_frame
                atf2.margin_left = atf2.margin_top = atf2.margin_right = atf2.margin_bottom = 0
                ap2 = atf2.paragraphs[0]
                ap2.text = "→"
                ap2.font.name = FONT_HEADING
                ap2.font.size = Pt(14)
                ap2.font.bold = True
                ap2.font.color.rgb = COLOR_SLATE_400
                ap2.alignment = PP_ALIGN.CENTER


    # ==========================================
    # SLIDE 8: System Architecture (DFD Level-1)
    # ==========================================
    s8 = prs.slides.add_slide(blank_layout)
    set_slide_background(s8, COLOR_BG_LIGHT)
    add_header(s8, "Data Flow Architecture: Level-1 DFD Decomposition", "System Architecture", slide_num=8)

    # 3 Layers: External Entities (Top), Core Processes (Middle), Data Stores (Bottom)
    # Layer 1: External Entities (Top)
    ent_w = Inches(2.4)
    ent_h = Inches(0.9)
    ent_gap = Inches(0.7)
    entities = ["Rider (Commuter)", "Driver (Vehicle Owner)", "GPS & Map Providers", "Trusted Emergency Contact"]
    ent_x_start = Inches(0.8)

    for i, ent in enumerate(entities):
        ex = ent_x_start + i * (ent_w + ent_gap)
        eb = s8.shapes.add_shape(MSO_SHAPE.RECTANGLE, ex, Inches(1.5), ent_w, ent_h)
        eb.fill.solid()
        eb.fill.fore_color.rgb = COLOR_SLATE_800
        eb.line.fill.background()
        etf = eb.text_frame
        etf.margin_top = Inches(0.2)
        p = etf.paragraphs[0]
        p.text = "ENTITY"
        p.font.name = FONT_HEADING
        p.font.size = Pt(9)
        p.font.bold = True
        p.font.color.rgb = RGBColor(0x94, 0xA3, 0xB8)
        p.alignment = PP_ALIGN.CENTER
        p2 = etf.add_paragraph()
        p2.text = ent
        p2.font.name = FONT_HEADING
        p2.font.size = Pt(12)
        p2.font.bold = True
        p2.font.color.rgb = COLOR_WHITE
        p2.alignment = PP_ALIGN.CENTER

    # Connective Flow Label Banner
    flow_banner = s8.shapes.add_textbox(Inches(0.8), Inches(2.55), Inches(11.733), Inches(0.3))
    ftf = flow_banner.text_frame
    ftf.margin_left = ftf.margin_top = ftf.margin_right = ftf.margin_bottom = 0
    fp = ftf.paragraphs[0]
    fp.text = "↓  Authentication Requests, Route Postings, Geolocation Coordinates & Status Webhooks  ↓"
    fp.font.name = FONT_BODY
    fp.font.size = Pt(10.5)
    fp.font.bold = True
    fp.font.color.rgb = COLOR_EMERALD
    fp.alignment = PP_ALIGN.CENTER

    # Layer 2: Core Processes (Middle)
    proc_w = Inches(2.7)
    proc_h = Inches(1.4)
    proc_gap = Inches(0.31)
    processes = [
        ("1.0 Auth & Identity", "Validates .ac.in institute email & phone OTP; assigns trust badges."),
        ("2.0 Ride Post & Matching", "Calculates Haversine distance & ranks drivers within 2.0 km detour."),
        ("3.0 Request & PIN Engine", "Enforces 10-min timeout, issues 4-digit PIN & coordinates chat."),
        ("4.0 Cost & Safety Handler", "Computes ₹4.5/km split, manages SOS 112 & /t/<token> public link.")
    ]

    for i, (pname, pdesc) in enumerate(processes):
        px = Inches(0.8) + i * (proc_w + proc_gap)
        pb = s8.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, px, Inches(2.95), proc_w, proc_h)
        pb.fill.solid()
        pb.fill.fore_color.rgb = COLOR_EMERALD_BG
        pb.line.color.rgb = COLOR_EMERALD
        pb.line.width = Pt(1.5)
        ptf = pb.text_frame
        ptf.margin_left = Inches(0.18)
        ptf.margin_top = Inches(0.15)
        ptf.word_wrap = True
        p = ptf.paragraphs[0]
        p.text = pname
        p.font.name = FONT_HEADING
        p.font.size = Pt(12)
        p.font.bold = True
        p.font.color.rgb = COLOR_EMERALD
        p2 = ptf.add_paragraph()
        p2.text = pdesc
        p2.font.name = FONT_BODY
        p2.font.size = Pt(10)
        p2.font.color.rgb = COLOR_SLATE_700
        p2.space_before = Pt(4)

    # Connective Flow Label Banner 2
    flow_banner2 = s8.shapes.add_textbox(Inches(0.8), Inches(4.5), Inches(11.733), Inches(0.3))
    ftf2 = flow_banner2.text_frame
    ftf2.margin_left = ftf2.margin_top = ftf2.margin_right = ftf2.margin_bottom = 0
    fp2 = ftf2.paragraphs[0]
    fp2.text = "↕  Read / Write Operational State, Active Coordinates & Commuter Ledgers  ↕"
    fp2.font.name = FONT_BODY
    fp2.font.size = Pt(10.5)
    fp2.font.bold = True
    fp2.font.color.rgb = COLOR_SLATE_500
    fp2.alignment = PP_ALIGN.CENTER

    # Layer 3: Data Stores (Bottom)
    stores = [
        ("D1: Users", "Profiles, college verification, badges"),
        ("D2: Rides", "Waypoints, detour radius, departure"),
        ("D3: Requests", "Booking states, 4-digit PINs, TTL"),
        ("D4: Safety & Ratings", "Incident reports, blind ratings, SOS"),
        ("D5: Communities", "Campus geofences & email domains")
    ]
    ds_w = Inches(2.14)
    ds_h = Inches(1.3)
    ds_gap = Inches(0.25)

    for i, (dname, ddesc) in enumerate(stores):
        dx = Inches(0.8) + i * (ds_w + ds_gap)
        db = s8.shapes.add_shape(MSO_SHAPE.RECTANGLE, dx, Inches(4.9), ds_w, ds_h)
        db.fill.solid()
        db.fill.fore_color.rgb = COLOR_CARD_BG
        db.line.color.rgb = COLOR_CARD_BORDER
        db.line.width = Pt(1.5)
        dtf = db.text_frame
        dtf.margin_left = Inches(0.15)
        dtf.margin_top = Inches(0.15)
        dtf.word_wrap = True
        p = dtf.paragraphs[0]
        p.text = dname
        p.font.name = FONT_HEADING
        p.font.size = Pt(11.5)
        p.font.bold = True
        p.font.color.rgb = COLOR_SLATE_800
        p2 = dtf.add_paragraph()
        p2.text = ddesc
        p2.font.name = FONT_BODY
        p2.font.size = Pt(10)
        p2.font.color.rgb = COLOR_SLATE_500
        p2.space_before = Pt(4)


    # ==========================================
    # SLIDE 9: Booking & PIN Verification Flowchart
    # ==========================================
    s9 = prs.slides.add_slide(blank_layout)
    set_slide_background(s9, COLOR_BG_LIGHT)
    add_header(s9, "State-Machine Flow: Ride Request & Cryptographic PIN Handshake", "Decision Flowchart", slide_num=9)

    # 5 Major Sequential Stages with Branching Decisions
    steps_fc = [
        {
            "num": "PHASE 1",
            "title": "Search & Rank",
            "box": "Rider opens Search\nBrowser Geolocation detects (lat, lon)\nHaversine computes Detour ≤ r",
            "decision": "Seats Free & Detour ≤ r?",
            "no": "List empty / Expand radius"
        },
        {
            "num": "PHASE 2",
            "title": "Request Lock",
            "box": "Rider submits Seat Request\nAtomic state: PENDING\n10-Minute Timer Initialized",
            "decision": "Driver Accepts in 10 Min?",
            "no": "Auto-Cancel (Timeout TTL)"
        },
        {
            "num": "PHASE 3",
            "title": "PIN Generation",
            "box": "Unique 4-digit PIN generated\nRider receives PIN in app\nDirect phone numbers masked",
            "decision": "Driver At Pickup Location?",
            "no": "In-app coordinate chat"
        },
        {
            "num": "PHASE 4",
            "title": "Physical Handshake",
            "box": "Rider verbally shares 4-digit PIN\nDriver enters PIN on driver screen\nServer matches Rider PIN",
            "decision": "Entered PIN == Stored PIN?",
            "no": "Access Denied / Fraud Flag"
        },
        {
            "num": "PHASE 5",
            "title": "Trip & Closure",
            "box": "State -> IN_TRANSIT\nShare /t/<token> live tracking\nSOS 112 emergency caller active",
            "decision": "Destination Reached?",
            "no": "Ride completes; Blind rating"
        }
    ]

    fc_w = Inches(2.18)
    fc_gap = Inches(0.2)

    for i, step in enumerate(steps_fc):
        fx = Inches(0.8) + i * (fc_w + fc_gap)
        
        # Step header badge
        badge = s9.shapes.add_textbox(fx, Inches(1.5), fc_w, Inches(0.3))
        btf = badge.text_frame
        btf.margin_left = btf.margin_top = btf.margin_right = btf.margin_bottom = 0
        bp = btf.paragraphs[0]
        bp.text = f"{step['num']}: {step['title'].upper()}"
        bp.font.name = FONT_HEADING
        bp.font.size = Pt(10)
        bp.font.bold = True
        bp.font.color.rgb = COLOR_EMERALD

        # Action Box
        ab = add_card(s9, fx, Inches(1.85), fc_w, Inches(1.8), bg_color=COLOR_CARD_BG, border_color=COLOR_CARD_BORDER)
        atf = ab.text_frame
        atf.margin_left = Inches(0.15)
        atf.margin_top = Inches(0.15)
        atf.word_wrap = True
        lines = step["box"].split("\n")
        for l_idx, line in enumerate(lines):
            p = atf.paragraphs[0] if l_idx == 0 else atf.add_paragraph()
            p.text = f"• {line}"
            p.font.name = FONT_BODY
            p.font.size = Pt(10.5)
            p.font.color.rgb = COLOR_SLATE_800
            p.space_after = Pt(3)

        # Arrow Down
        arr_dn = s9.shapes.add_textbox(fx, Inches(3.7), fc_w, Inches(0.25))
        dtf = arr_dn.text_frame
        dtf.margin_left = dtf.margin_top = dtf.margin_right = dtf.margin_bottom = 0
        dp = dtf.paragraphs[0]
        dp.text = "↓"
        dp.font.name = FONT_HEADING
        dp.font.size = Pt(14)
        dp.font.bold = True
        dp.font.color.rgb = COLOR_SLATE_400
        dp.alignment = PP_ALIGN.CENTER

        # Decision Diamond / Hex Shape (Simulated with distinct colored pill)
        dec_box = add_card(s9, fx, Inches(4.0), fc_w, Inches(1.15), bg_color=COLOR_AMBER_BG, border_color=COLOR_AMBER)
        dtf2 = dec_box.text_frame
        dtf2.margin_left = Inches(0.12)
        dtf2.margin_top = Inches(0.12)
        dtf2.word_wrap = True
        dp2 = dtf2.paragraphs[0]
        dp2.text = f"Check:\n{step['decision']}"
        dp2.font.name = FONT_HEADING
        dp2.font.size = Pt(11)
        dp2.font.bold = True
        dp2.font.color.rgb = COLOR_AMBER
        dp2.alignment = PP_ALIGN.CENTER

        # Fallback / Error Box Below
        err_box = add_card(s9, fx, Inches(5.3), fc_w, Inches(1.1), bg_color=RGBColor(0xFE, 0xF2, 0xF2), border_color=RGBColor(0xDC, 0x26, 0x26))
        etf = err_box.text_frame
        etf.margin_left = Inches(0.12)
        etf.margin_top = Inches(0.12)
        etf.word_wrap = True
        ep = etf.paragraphs[0]
        ep.text = f"If NO / Timeout:\n{step['no']}"
        ep.font.name = FONT_BODY
        ep.font.size = Pt(10)
        ep.font.bold = True
        ep.font.color.rgb = RGBColor(0xDC, 0x26, 0x26)
        ep.alignment = PP_ALIGN.CENTER

        # Horizontal connecting arrow between stages
        if i < len(steps_fc) - 1:
            arr_rt = s9.shapes.add_textbox(fx + fc_w, Inches(2.6), fc_gap, Inches(0.3))
            rtf = arr_rt.text_frame
            rtf.margin_left = rtf.margin_top = rtf.margin_right = rtf.margin_bottom = 0
            rp = rtf.paragraphs[0]
            rp.text = "→"
            rp.font.name = FONT_HEADING
            rp.font.size = Pt(16)
            rp.font.bold = True
            rp.font.color.rgb = COLOR_EMERALD
            rp.alignment = PP_ALIGN.CENTER


    # ==========================================
    # SLIDE 10: Tech Stack & Resource Requirements
    # ==========================================
    s10 = prs.slides.add_slide(blank_layout)
    set_slide_background(s10, COLOR_BG_LIGHT)
    add_header(s10, "Technology Stack & Engineering Resource Specifications", "Technology Architecture", slide_num=10)

    # Clean structured 5-row table
    table_card = add_card(s10, Inches(0.8), Inches(1.5), Inches(11.733), Inches(5.1))
    
    rows_data = [
        ("Layer / Subsystem", "Primary Technologies Used", "Implementation Rationale & Engineering Capabilities"),
        ("Frontend Application", "Next.js 14 (React), TypeScript, Tailwind CSS, Lucide Icons", "Server-Side Rendering (SSR) & dynamic hydration; type-safe contract interfaces; responsive UI with instant English/Hindi bilingual toggle."),
        ("Maps & Geolocation", "HTML5 Geolocation API, Leaflet.js, OpenStreetMap Tiles", "Client-side browser positioning without proprietary Google Maps billing; custom layer markers for Amrapali gates, bus stops & shops."),
        ("Core Algorithmic Engines", "Haversine Engine, Capped Cost Calculator, PIN Tokenizer", "Sub-millisecond detour math; deterministic fare ceiling enforcement (₹4.5/km two-wheelers); 10^4 random space 4-digit PIN verification."),
        ("Authentication & Database", "NextAuth / Hosted DB, Institutional Domain Validator, Phone-OTP", "Zero unauthorized driver accounts; community isolation through student/staff email verification (.ac.in); session state tokenization."),
        ("Deployment & Hardware Targets", "Vercel Edge, Git/GitHub, Mobile Chrome & Safari (Android 9+ / iOS 14+)", "Continuous delivery from repository; lightweight memory footprint (<5MB initial bundle); zero mobile app store download friction.")
    ]

    t_top = Inches(1.7)
    row_heights = [Inches(0.55), Inches(0.82), Inches(0.82), Inches(0.82), Inches(0.82), Inches(0.82)]

    for r_idx, (c1, c2, c3) in enumerate(rows_data):
        curr_y = t_top + sum([row_heights[k] for k in range(r_idx)])
        is_header = (r_idx == 0)

        # Row background strip for alternating contrast
        strip = s10.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(1.0), curr_y, Inches(11.333), row_heights[r_idx])
        strip.fill.solid()
        if is_header:
            strip.fill.fore_color.rgb = COLOR_SLATE_800
            strip.line.fill.background()
        elif r_idx % 2 == 1:
            strip.fill.fore_color.rgb = RGBColor(0xF8, 0xFA, 0xFC)
            strip.line.color.rgb = COLOR_CARD_BORDER
            strip.line.width = Pt(0.5)
        else:
            strip.fill.fore_color.rgb = COLOR_CARD_BG
            strip.line.color.rgb = COLOR_CARD_BORDER
            strip.line.width = Pt(0.5)

        # Col 1
        b1 = s10.shapes.add_textbox(Inches(1.2), curr_y + Inches(0.1), Inches(2.6), row_heights[r_idx] - Inches(0.15))
        tf1 = b1.text_frame
        tf1.margin_left = tf1.margin_top = tf1.margin_right = tf1.margin_bottom = 0
        tf1.word_wrap = True
        p1 = tf1.paragraphs[0]
        p1.text = c1
        p1.font.name = FONT_HEADING
        p1.font.size = Pt(11 if is_header else 12)
        p1.font.bold = True
        p1.font.color.rgb = COLOR_WHITE if is_header else COLOR_SLATE_800

        # Col 2
        b2 = s10.shapes.add_textbox(Inches(4.0), curr_y + Inches(0.1), Inches(3.4), row_heights[r_idx] - Inches(0.15))
        tf2 = b2.text_frame
        tf2.margin_left = tf2.margin_top = tf2.margin_right = tf2.margin_bottom = 0
        tf2.word_wrap = True
        p2 = tf2.paragraphs[0]
        p2.text = c2
        p2.font.name = FONT_HEADING if is_header else FONT_BODY
        p2.font.size = Pt(11 if is_header else 11.5)
        p2.font.bold = is_header
        p2.font.color.rgb = COLOR_WHITE if is_header else (COLOR_EMERALD if not is_header else COLOR_WHITE)

        # Col 3
        b3 = s10.shapes.add_textbox(Inches(7.6), curr_y + Inches(0.1), Inches(4.5), row_heights[r_idx] - Inches(0.15))
        tf3 = b3.text_frame
        tf3.margin_left = tf3.margin_top = tf3.margin_right = tf3.margin_bottom = 0
        tf3.word_wrap = True
        p3 = tf3.paragraphs[0]
        p3.text = c3
        p3.font.name = FONT_HEADING if is_header else FONT_BODY
        p3.font.size = Pt(11 if is_header else 11)
        p3.font.bold = is_header
        p3.font.color.rgb = COLOR_WHITE if is_header else COLOR_SLATE_700


    # ==========================================
    # SLIDE 11: Current Limitations
    # ==========================================
    s11 = prs.slides.add_slide(blank_layout)
    set_slide_background(s11, COLOR_BG_LIGHT)
    add_header(s11, "Honest Engineering Audit: Constraints & Known Limitations", "Technical Assessment", slide_num=11)

    limits = [
        {
            "tag": "CONCURRENCY & DATABASE SCALING",
            "title": "Prototype Infrastructure Scale",
            "bullets": [
                "Currently deployed on serverless free tiers optimized for prototype validation rather than high campus peak loads.",
                "Simultaneous rush hour booking bursts (e.g. 8:30–9:00 AM class arrival) have not been stress-tested across 5,000+ concurrent sockets.",
                "Relies on mock seed records alongside real user records; requires database connection pool hardening for enterprise production."
            ]
        },
        {
            "tag": "GEOSPATIAL SENSING ACCURACY",
            "title": "Browser GPS Drift in Covered Locations",
            "bullets": [
                "HTML5 browser geolocation accuracy degrades inside concrete academic blocks, covered basements, and heavy forest corridor stretches.",
                "Accuracy error ellipses can expand from ±5 meters to ±50 meters, requiring users to manually drag pickup pins.",
                "Lacks native mobile OS sensor fusion (accelerometer + compass + cell tower triangulation) available only in compiled binaries."
            ]
        },
        {
            "tag": "REGULATORY & VERIFICATION BOUNDARIES",
            "title": "Manual Trust Checks & Offline Cash Settlement",
            "bullets": [
                "Vehicle document checks (driving license, registration certificate, PUC, and active insurance) are currently self-attested by drivers.",
                "In order to avoid commercial taxi classification, the platform handles ₹0 fee calculations, but actual settlement occurs offline via cash or direct UPI.",
                "Dispute resolution for driver cancellations relies on manual administrative intervention rather than automated escrow penalties."
            ]
        }
    ]

    card_w = Inches(3.68)
    card_h = Inches(5.1)
    card_gap = Inches(0.38)

    for i, ldata in enumerate(limits):
        lx = Inches(0.8) + i * (card_w + card_gap)
        card = add_card(s11, lx, Inches(1.5), card_w, card_h)

        # Warning Tag
        tag = s11.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, lx + Inches(0.3), Inches(1.8), card_w - Inches(0.6), Inches(0.32))
        tag.fill.solid()
        tag.fill.fore_color.rgb = COLOR_AMBER_BG
        tag.line.color.rgb = COLOR_AMBER
        tag.line.width = Pt(1)
        ttf = tag.text_frame
        ttf.margin_left = Inches(0.1)
        ttf.margin_top = Inches(0.04)
        tp = ttf.paragraphs[0]
        tp.text = ldata["tag"]
        tp.font.name = FONT_HEADING
        tp.font.size = Pt(9)
        tp.font.bold = True
        tp.font.color.rgb = COLOR_AMBER

        # Title
        tb = s11.shapes.add_textbox(lx + Inches(0.3), Inches(2.3), card_w - Inches(0.6), Inches(0.7))
        ttf = tb.text_frame
        ttf.word_wrap = True
        ttf.margin_left = ttf.margin_top = ttf.margin_right = ttf.margin_bottom = 0
        tp = ttf.paragraphs[0]
        tp.text = ldata["title"]
        tp.font.name = FONT_HEADING
        tp.font.size = Pt(16)
        tp.font.bold = True
        tp.font.color.rgb = COLOR_SLATE_800

        # Bullets
        bb = s11.shapes.add_textbox(lx + Inches(0.3), Inches(3.1), card_w - Inches(0.6), Inches(3.2))
        btf = bb.text_frame
        btf.word_wrap = True
        btf.margin_left = btf.margin_top = btf.margin_right = btf.margin_bottom = 0
        for b_idx, bullet in enumerate(ldata["bullets"]):
            p = btf.paragraphs[0] if b_idx == 0 else btf.add_paragraph()
            p.text = f"• {bullet}"
            p.font.name = FONT_BODY
            p.font.size = Pt(12.5)
            p.font.color.rgb = COLOR_SLATE_700
            p.space_after = Pt(10)


    # ==========================================
    # SLIDE 12: Applications & Future Scope
    # ==========================================
    s12 = prs.slides.add_slide(blank_layout)
    set_slide_background(s12, COLOR_BG_LIGHT)
    add_header(s12, "Immediate Deployment & Scalable Engineering Roadmap", "Applications & Roadmap", slide_num=12)

    # Left: Immediate Campus Deployment (Amrapali & Haldwani)
    card_app = add_card(s12, Inches(0.8), Inches(1.5), Inches(5.65), Inches(5.1))
    
    atb = s12.shapes.add_textbox(Inches(1.1), Inches(1.8), Inches(5.05), Inches(0.4))
    atf = atb.text_frame
    atf.margin_left = atf.margin_top = atf.margin_right = atf.margin_bottom = 0
    p = atf.paragraphs[0]
    p.text = "IMMEDIATE CAMPUS DEPLOYMENT (PHASE 1)"
    p.font.name = FONT_HEADING
    p.font.size = Pt(12)
    p.font.bold = True
    p.font.color.rgb = COLOR_EMERALD

    app_points = [
        ("Amrapali Institute Commuter Hub", "Rollout across Faculty, CSE, and MCA student bodies for daily Haldwani-to-Shiksha Nagar commutes, targeting an immediate 30% reduction in single-occupant trips."),
        ("Haldwani Commuter Corridors", "Dedicated corridor clustering: Kathgodam Station -> Nainital Road -> Tikonia -> Amrapali Campus, eliminating irregular tempo dependency."),
        ("Campus Gate Safety Integration", "Coordinate with institute security desks to validate student driver PIN verification at entrance gates, ensuring zero stranger entry.")
    ]

    for idx, (title, desc) in enumerate(app_points):
        pb = s12.shapes.add_textbox(Inches(1.1), Inches(2.35 + idx * 1.35), Inches(5.05), Inches(1.2))
        ptf = pb.text_frame
        ptf.word_wrap = True
        ptf.margin_left = ptf.margin_top = ptf.margin_right = ptf.margin_bottom = 0
        p = ptf.paragraphs[0]
        p.text = f"• {title}"
        p.font.name = FONT_HEADING
        p.font.size = Pt(13)
        p.font.bold = True
        p.font.color.rgb = COLOR_SLATE_800
        p2 = ptf.add_paragraph()
        p2.text = desc
        p2.font.name = FONT_BODY
        p2.font.size = Pt(11.5)
        p2.font.color.rgb = COLOR_SLATE_700
        p2.space_before = Pt(4)

    # Right: Future Engineering Scope (Phase 2 Roadmap)
    card_fut = add_card(s12, Inches(6.88), Inches(1.5), Inches(5.65), Inches(5.1))
    
    ftb = s12.shapes.add_textbox(Inches(7.18), Inches(1.8), Inches(5.05), Inches(0.4))
    ftf = ftb.text_frame
    ftf.margin_left = ftf.margin_top = ftf.margin_right = ftf.margin_bottom = 0
    p = ftf.paragraphs[0]
    p.text = "FUTURE ENGINEERING ROADMAP (PHASE 2)"
    p.font.name = FONT_HEADING
    p.font.size = Pt(12)
    p.font.bold = True
    p.font.color.rgb = COLOR_BLUE_LINE

    future_points = [
        ("Native Mobile App + Push Notifications", "Compile React Native / Flutter binaries with background geolocation geofencing, lockscreen widgets, and FCM push alerts."),
        ("In-App Direct Peer-to-Peer UPI Gateway", "Automated split-payment triggering UPI intent links directly to the driver's VPA upon successful PIN confirmation, eliminating physical cash friction."),
        ("IoT Gate Integration & QR Scanners", "Deploy ESP32 or Raspberry Pi QR scanner kiosks at Amrapali Institute gates to verify active trip tokens automatically without stopping traffic."),
        ("AI Peak-Demand Forecasting & Carbon Analytics", "Implement machine learning models to forecast morning pickup surges and generate personal carbon-offset (CO2 saved) certificates for accreditation portfolios.")
    ]

    for idx, (title, desc) in enumerate(future_points):
        pb = s12.shapes.add_textbox(Inches(7.18), Inches(2.35 + idx * 1.05), Inches(5.05), Inches(0.95))
        ptf = pb.text_frame
        ptf.word_wrap = True
        ptf.margin_left = ptf.margin_top = ptf.margin_right = ptf.margin_bottom = 0
        p = ptf.paragraphs[0]
        p.text = f"→ {title}"
        p.font.name = FONT_HEADING
        p.font.size = Pt(12.5)
        p.font.bold = True
        p.font.color.rgb = COLOR_SLATE_800
        p2 = ptf.add_paragraph()
        p2.text = desc
        p2.font.name = FONT_BODY
        p2.font.size = Pt(11)
        p2.font.color.rgb = COLOR_SLATE_700
        p2.space_before = Pt(3)


    # ==========================================
    # SLIDE 13: Conclusion & Q&A (Dark Navy Closing Slide)
    # ==========================================
    s13 = prs.slides.add_slide(blank_layout)
    set_slide_background(s13, COLOR_BG_DARK)

    # Top Tag
    c_tag = s13.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), Inches(0.9), Inches(3.2), Inches(0.38))
    c_tag.fill.solid()
    c_tag.fill.fore_color.rgb = RGBColor(0x1E, 0x29, 0x3B)
    c_tag.line.color.rgb = RGBColor(0x33, 0x41, 0x55)
    c_tag.line.width = Pt(1)
    tf = c_tag.text_frame
    tf.margin_left = Inches(0.15)
    tf.margin_top = Inches(0.04)
    p = tf.paragraphs[0]
    p.text = "PROJECT SUMMARY & DEMO ACCESS"
    p.font.name = FONT_HEADING
    p.font.size = Pt(10.5)
    p.font.bold = True
    p.font.color.rgb = RGBColor(0x34, 0xD3, 0x99)

    # Main Headline
    tbox = s13.shapes.add_textbox(Inches(0.8), Inches(1.5), Inches(11.5), Inches(1.2))
    tf = tbox.text_frame
    tf.word_wrap = True
    tf.margin_left = tf.margin_top = tf.margin_right = tf.margin_bottom = 0
    p = tf.paragraphs[0]
    p.text = "Turning Empty Commute Seats into a Verified, Fair-Cost, Safety-First Campus Network"
    p.font.name = FONT_HEADING
    p.font.size = Pt(32)
    p.font.bold = True
    p.font.color.rgb = COLOR_WHITE

    # Key Takeaways 3-column card grid in dark theme
    takeaways = [
        ("Institutional Trust", "Strict .ac.in / Amrapali verification, women-only filters, masked phone numbers, and physical 4-digit PIN authentication eliminate stranger anxiety."),
        ("Fair Cost Sharing", "Transparent, non-commercial formula strictly splitting fuel at ₹4.5/km (₹5 cap) with zero platform commission and 14 trips/week legal boundary."),
        ("Ready for Deployment", "Production Next.js responsive web application live on Vercel with zero app installation barrier for Haldwani students & faculty.")
    ]

    card_w = Inches(3.68)
    card_h = Inches(2.2)
    card_gap = Inches(0.38)

    for i, (title, desc) in enumerate(takeaways):
        tx = Inches(0.8) + i * (card_w + card_gap)
        c = add_card(s13, tx, Inches(2.9), card_w, card_h, bg_color=RGBColor(0x1E, 0x29, 0x3B), border_color=RGBColor(0x33, 0x41, 0x55))
        ctf = c.text_frame
        ctf.margin_left = Inches(0.25)
        ctf.margin_top = Inches(0.25)
        ctf.word_wrap = True
        p = ctf.paragraphs[0]
        p.text = title
        p.font.name = FONT_HEADING
        p.font.size = Pt(15)
        p.font.bold = True
        p.font.color.rgb = RGBColor(0x34, 0xD3, 0x99)
        p2 = ctf.add_paragraph()
        p2.text = desc
        p2.font.name = FONT_BODY
        p2.font.size = Pt(11.5)
        p2.font.color.rgb = RGBColor(0xCB, 0xD5, 0xE1)
        p2.space_before = Pt(8)

    # Bottom Callout Strip: Live link & Q&A
    bot_card = add_card(s13, Inches(0.8), Inches(5.4), Inches(11.733), Inches(1.4), bg_color=RGBColor(0x06, 0x4E, 0x3B), border_color=COLOR_EMERALD)
    btf = bot_card.text_frame
    btf.margin_left = Inches(0.4)
    btf.margin_top = Inches(0.25)
    
    p = btf.paragraphs[0]
    p.text = "Thank You! Questions & Discussion Welcomed."
    p.font.name = FONT_HEADING
    p.font.size = Pt(20)
    p.font.bold = True
    p.font.color.rgb = COLOR_WHITE

    p2 = btf.add_paragraph()
    p2.text = "Live Web Application: https://buggy-wala.vercel.app/  |  Guided by: Dr. Anujha Mishra  |  Team BuggyWala (B.Tech CSE 7th Sem)"
    p2.font.name = FONT_BODY
    p2.font.size = Pt(12)
    p2.font.color.rgb = RGBColor(0xA7, 0xF3, 0xD0)
    p2.space_before = Pt(6)

    # Output file
    output_filename = "BuggyWala_Amrapali_CSE_Capstone_Presentation.pptx"
    prs.save(output_filename)
    print(f"Presentation saved successfully as '{output_filename}'")

if __name__ == "__main__":
    create_presentation()

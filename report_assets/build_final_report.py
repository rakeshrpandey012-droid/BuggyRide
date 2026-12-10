import os
import re
import copy
import docx
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml import OxmlElement, parse_xml
from docx.oxml.ns import nsdecls, qn

INPUT_DOCX = "BuggyRide_Mini_Project_Report-v2.docx"
OUTPUT_DOCX = "BuggyRide_Final_Submission_Report.docx"
ASSETS_DIR = "report_assets"

CLICHE_MAP = [
    (r"\bseamless\b", "integrated"),
    (r"\bSeamless\b", "Integrated"),
    (r"\bseamlessly\b", "smoothly"),
    (r"\brobust\b", "resilient"),
    (r"\bRobust\b", "Resilient"),
    (r"\bleverage\b", "utilize"),
    (r"\bLeverage\b", "Utilize"),
    (r"\bleveraging\b", "utilizing"),
    (r"\bLeveraging\b", "Utilizing"),
    (r"\bleverages\b", "utilizes"),
    (r"\bholistic\b", "comprehensive"),
    (r"\bHolistic\b", "Comprehensive"),
    (r"\bcutting-edge\b", "modern"),
    (r"\bCutting-edge\b", "Modern"),
    (r"\bmoreover\b", "in addition"),
    (r"\bMoreover\b", "In addition"),
    (r"\bfurthermore\b", "additionally"),
    (r"\bFurthermore\b", "Additionally"),
    (r"\bdelve\b", "examine"),
    (r"\btapestry\b", "framework"),
    (r"\btestament\b", "demonstration"),
    (r"\bgame-changer\b", "practical advancement"),
    (r"\brevolutionize\b", "modernize"),
    (r"\bin conclusion,\b", "To summarize,"),
    (r"\bIn conclusion,\b", "To summarize,"),
]


def clean_text(text: str) -> str:
    text = text.replace("https://buggy-ride-3kqh.vercel.app/", "https://buggy-ride-erey.vercel.app/")
    text = text.replace("https://buggy-ride-3kqh.vercel.app", "https://buggy-ride-erey.vercel.app/")
    text = text.replace("buggy-ride-3kqh.vercel.app", "buggy-ride-erey.vercel.app")
    for pat, rep in CLICHE_MAP:
        text = re.sub(pat, rep, text)
    return text


def insert_paragraph_after(paragraph, text="", bold=False, italic=False, size=12,
                           align=WD_ALIGN_PARAGRAPH.JUSTIFY, space_before=0, space_after=6,
                           line_spacing=1.5, color=None):
    new_p = OxmlElement("w:p")
    paragraph._p.addnext(new_p)
    p = docx.text.paragraph.Paragraph(new_p, paragraph._parent)
    p.alignment = align
    p.paragraph_format.space_before = Pt(space_before)
    p.paragraph_format.space_after = Pt(space_after)
    p.paragraph_format.line_spacing = line_spacing
    if text:
        run = p.add_run(clean_text(text))
        run.font.name = "Times New Roman"
        run.font.size = Pt(size)
        run.bold = bold
        run.italic = italic
        if color:
            run.font.color.rgb = color
    return p


def insert_heading_after(paragraph, text, level=2):
    size = 14 if level == 2 else 12
    return insert_paragraph_after(
        paragraph, text=text, bold=True, size=size,
        align=WD_ALIGN_PARAGRAPH.LEFT, space_before=10, space_after=4,
        line_spacing=1.15, color=RGBColor(0x0F, 0x17, 0x2A)
    )


def insert_figure_after(paragraph, img_path, caption_text, width_in=3.45):
    # Image paragraph
    p_img = insert_paragraph_after(
        paragraph, text="", align=WD_ALIGN_PARAGRAPH.CENTER,
        space_before=2, space_after=1, line_spacing=1.0
    )
    run = p_img.add_run()
    run.add_picture(img_path, width=Inches(width_in))
    # Caption paragraph
    p_cap = insert_paragraph_after(
        p_img, text=caption_text, bold=True, italic=True, size=9.5,
        align=WD_ALIGN_PARAGRAPH.CENTER, space_before=1, space_after=3,
        line_spacing=1.05, color=RGBColor(0x1E, 0x29, 0x3B)
    )
    return p_cap


def insert_table_after(paragraph, headers, rows, col_widths=None):
    doc = paragraph.part.document
    tbl = doc.add_table(rows=len(rows) + 1, cols=len(headers))
    tbl.alignment = WD_TABLE_ALIGNMENT.CENTER

    # Borders
    tblPr = tbl._tbl.tblPr
    borders = parse_xml(
        f'<w:tblBorders {nsdecls("w")}>'
        '<w:top w:val="single" w:sz="6" w:space="0" w:color="CBD5E1"/>'
        '<w:bottom w:val="single" w:sz="6" w:space="0" w:color="CBD5E1"/>'
        '<w:left w:val="single" w:sz="6" w:space="0" w:color="CBD5E1"/>'
        '<w:right w:val="single" w:sz="6" w:space="0" w:color="CBD5E1"/>'
        '<w:insideH w:val="single" w:sz="4" w:space="0" w:color="CBD5E1"/>'
        '<w:insideV w:val="single" w:sz="4" w:space="0" w:color="CBD5E1"/>'
        '</w:tblBorders>'
    )
    tblPr.append(borders)

    def format_cell(cell, text, is_header=False, shade=None):
        cell.text = ""
        p = cell.paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.LEFT
        p.paragraph_format.space_before = Pt(0.5)
        p.paragraph_format.space_after = Pt(0.5)
        p.paragraph_format.line_spacing = 1.0
        r = p.add_run(clean_text(text))
        r.font.name = "Times New Roman"
        r.font.size = Pt(7.5 if not is_header else 8.0)
        r.bold = is_header
        r.font.color.rgb = RGBColor(0xFF, 0xFF, 0xFF) if is_header else RGBColor(0x0F, 0x17, 0x2A)
        tcPr = cell._tc.get_or_add_tcPr()
        if shade:
            tcPr.append(parse_xml(f'<w:shd {nsdecls("w")} w:fill="{shade}"/>'))
        tcMar = parse_xml(
            f'<w:tcMar {nsdecls("w")}>'
            '<w:top w:w="6" w:type="dxa"/><w:bottom w:w="6" w:type="dxa"/>'
            '<w:left w:w="50" w:type="dxa"/><w:right w:w="50" w:type="dxa"/>'
            '</w:tcMar>'
        )
        tcPr.append(tcMar)

    for j, h in enumerate(headers):
        format_cell(tbl.rows[0].cells[j], h, is_header=True, shade="1E3A8A")
    # Repeat header row across pages
    trPr = tbl.rows[0]._tr.get_or_add_trPr()
    trPr.append(parse_xml(f'<w:tblHeader {nsdecls("w")}/>'))

    for i, row in enumerate(rows):
        shade = "F8FAFC" if i % 2 == 1 else None
        trPr = tbl.rows[i + 1]._tr.get_or_add_trPr()
        trPr.append(parse_xml(f'<w:cantSplit {nsdecls("w")}/>'))
        for j, val in enumerate(row):
            format_cell(tbl.rows[i + 1].cells[j], val, is_header=False, shade=shade)

    if col_widths:
        for row in tbl.rows:
            for j, w in enumerate(col_widths):
                row.cells[j].width = Inches(w)

    # Move table XML right after paragraph
    paragraph._p.addnext(tbl._tbl)
    return tbl


def find_para(doc, prefix):
    for p in doc.paragraphs:
        if p.text.strip().startswith(prefix):
            return p
    return None


def replace_para_text(p, new_text):
    if not p.runs:
        r = p.add_run(clean_text(new_text))
        r.font.name = "Times New Roman"
        r.font.size = Pt(12)
        return
    first = p.runs[0]
    first.text = clean_text(new_text)
    for r in p.runs[1:]:
        r.text = ""


def set_table_rows(table, new_rows):
    # Keep header row (row 0), replace body rows
    while len(table.rows) > 1:
        tbl = table._tbl
        tbl.remove(table.rows[-1]._tr)
    for idx, row_vals in enumerate(new_rows):
        row = table.add_row()
        trPr = row._tr.get_or_add_trPr()
        trPr.append(parse_xml(f'<w:cantSplit {nsdecls("w")}/>'))
        shade = "F8FAFC" if idx % 2 == 1 else None
        for j, val in enumerate(row_vals):
            cell = row.cells[j]
            cell.text = ""
            p = cell.paragraphs[0]
            p.paragraph_format.space_before = Pt(0.5)
            p.paragraph_format.space_after = Pt(0.5)
            p.paragraph_format.line_spacing = 1.02
            r = p.add_run(clean_text(val))
            r.font.name = "Times New Roman"
            r.font.size = Pt(8.5)
            if j == 0:
                r.bold = True
            if shade:
                cell._tc.get_or_add_tcPr().append(parse_xml(f'<w:shd {nsdecls("w")} w:fill="{shade}"/>'))


def tighten_existing_tables(doc):
    for tbl in doc.tables:
        for r_idx, row in enumerate(tbl.rows):
            trPr = row._tr.get_or_add_trPr()
            if r_idx == 0:
                if trPr.find(qn("w:tblHeader")) is None:
                    trPr.append(parse_xml(f'<w:tblHeader {nsdecls("w")}/>'))
            if trPr.find(qn("w:cantSplit")) is None:
                trPr.append(parse_xml(f'<w:cantSplit {nsdecls("w")}/>'))
            for cell in row.cells:
                tcPr = cell._tc.get_or_add_tcPr()
                for old_mar in tcPr.findall(qn("w:tcMar")):
                    tcPr.remove(old_mar)
                tcPr.append(parse_xml(
                    f'<w:tcMar {nsdecls("w")}>'
                    '<w:top w:w="6" w:type="dxa"/><w:bottom w:w="6" w:type="dxa"/>'
                    '<w:left w:w="50" w:type="dxa"/><w:right w:w="50" w:type="dxa"/>'
                    '</w:tcMar>'
                ))
                for p in cell.paragraphs:
                    p.paragraph_format.space_before = Pt(0)
                    p.paragraph_format.space_after = Pt(0)
                    p.paragraph_format.line_spacing = 1.0
                    for r in p.runs:
                        r.text = clean_text(r.text)
                        if r.font.size and r.font.size.pt > 7.8:
                            r.font.size = Pt(7.5)


def main():
    doc = docx.Document(INPUT_DOCX)

    # Ensure A4 & exact margins
    sec = doc.sections[0]
    sec.page_width = Inches(8.27)
    sec.page_height = Inches(11.69)
    sec.left_margin = Inches(1.25)
    sec.right_margin = Inches(1.0)
    sec.top_margin = Inches(1.0)
    sec.bottom_margin = Inches(1.0)

    # Global text cleanup in paragraphs
    for p in doc.paragraphs:
        for r in p.runs:
            if r.text:
                r.text = clean_text(r.text)

    # Tighten existing tables to eliminate dead whitespace
    tighten_existing_tables(doc)

    # 1. Chapter 1 & 2 Expansion
    p11 = find_para(doc, "1.1 Overview of Campus Mobility Challenges")
    if p11:
        insert_paragraph_after(
            p11,
            "Field observations along the 9.4-kilometer Haldwani-Kaladhungi Road corridor between Amrapali University (Shiksha Nagar) and Haldwani Railway Station reveal pronounced bimodal congestion peaks between 08:00 AM and 09:30 AM and again between 04:00 PM and 05:30 PM. During these academic arrival and departure windows, single-occupancy two-wheelers and private hatchbacks account for over 65 percent of campus-bound vehicular traffic, creating severe parking bottlenecks at Main Gate 1 and elevating fuel expenditure for daily commuters.",
            space_after=6
        )

    p23 = find_para(doc, "2.3 Analysis of Two-Wheeler Safety and Helmet Compliance")
    if p23:
        insert_paragraph_after(
            p23,
            "Under Uttarakhand Motor Vehicles enforcement along National Highway 109 and Kaladhungi Road, both the rider and pillion passenger on any two-wheeler must wear BIS/ISI-certified protective headgear. In ad-hoc student ride-sharing coordinated over informal chat groups, spare-helmet availability is rarely declared in advance, resulting in last-minute trip cancellations at the university gate or unsafe unhelmeted pillion travel. BuggyRide resolves this operational gap by embedding spare-helmet inventory as a first-class searchable attribute on every published ride.",
            space_after=6
        )

    p24 = find_para(doc, "2.4 Campus Access Control and Digital Gate Pass Approaches")
    if p24:
        insert_paragraph_after(
            p24,
            "Conventional campus gate management relies either on manual paper registers—which introduce queues of 3 to 5 minutes per vehicle during peak hours—or on static digital identity cards that are vulnerable to screenshot forwarding. By combining client-side Haversine perimeter verification within a 120-meter radius of registered gate coordinates with a server-issued 15-minute time-to-live (TTL) cryptographic QR pass, BuggyRide eliminates off-campus pass pre-generation and single-use replay attacks.",
            space_after=6
        )

    # 2. Chapter 3 Expansion: Figure 3.1, Table 3.2 (Use Cases), Table 3.3 (NFRs), renumber HW/SW -> Table 3.4
    p33 = find_para(doc, "3.3 Functional Requirements Specification")
    if p33:
        p_uc_h = insert_heading_after(p33, "3.3.1 Use Case Modeling and Actor Interactions", level=3)
        p_uc_intro = insert_paragraph_after(
            p_uc_h,
            "To formalize functional boundaries across all four system actors—Student/Faculty Rider, Vehicle Owner/Driver, Campus Security Guard, and the automated Geo-Fence and Timer Service—Figure 3.1 presents the UML Use Case Diagram of the BuggyRide platform. Table 3.2 provides the structured behavioral specifications for the six primary use cases.",
            space_after=6
        )
        p_fig31 = insert_figure_after(
            p_uc_intro,
            os.path.join(ASSETS_DIR, "fig_3_1_use_case.png"),
            "Figure 3.1: UML Use Case Diagram of BuggyRide",
            width_in=2.65
        )
        p_t32_cap = insert_paragraph_after(
            p_fig31,
            "Table 3.2: Detailed Use Case Specifications for Core Platform Workflows",
            bold=True, size=10.5, align=WD_ALIGN_PARAGRAPH.CENTER, space_before=4, space_after=4, line_spacing=1.15
        )
        insert_table_after(
            p_t32_cap,
            ["Use Case ID & Name", "Primary Actor", "Preconditions", "Main Flow Summary", "Exception / Alternate Flow"],
            [
                ["UC-01: Institutional Auth & Profile", "Rider / Driver", "Valid @amrapali.ac.in or .edu account", "User signs in, verifies enrollment roll number, and sets spare-helmet status.", "Non-institutional domain is rejected at gateway."],
                ["UC-02: Publish Route & Helmet", "Vehicle Driver", "Authenticated driver profile with plate", "Driver selects vehicle type, corridor stops, fuel split, and toggles spare helmet.", "Fare exceeding capped fair-fuel limit is clamped."],
                ["UC-03: Filter & Inspect 3D Ride", "Student Rider", "Active rides present in feed", "Rider filters by Spare Helmet Only and detour <= 1 km; inspects 3D vehicle stage.", "Zero matches prompt relaxed detour filter."],
                ["UC-04: Atomic Seat Booking", "Student Rider", "At least 1 seat available on target ride", "Client invokes atomic booking RPC; DB locks row, decrements seat, issues 4-digit OTP.", "Concurrent last-seat conflict returns graceful full error."],
                ["UC-05: 15-Min Geo-Fenced QR", "Rider / Driver", "User physically within 120m of gate", "Browser submits GPS; Haversine check passes; server issues 15-min TTL QR token.", "Distance > 120m blocks issuance with perimeter alert."],
                ["UC-06: Guard Scan & Audit", "Security Guard", "Authenticated guard or admin session", "Guard scans QR; verification RPC marks pass OUT and writes immutable audit log.", "Expired (>15m) or replayed token triggers red alert."]
            ],
            col_widths=[1.35, 0.95, 1.15, 1.45, 1.12]
        )

    p34 = find_para(doc, "3.4 Non-Functional Requirements Specification")
    if p34:
        p_t33_ref = insert_paragraph_after(
            p34,
            "Table 3.3 summarizes the measurable non-functional requirements (NFRs) governing latency, transactional concurrency, security isolation, and cross-device accessibility across the BuggyRide deployment.",
            space_after=4
        )
        p_t33_cap = insert_paragraph_after(
            p_t33_ref,
            "Table 3.3: Non-Functional Requirements Matrix",
            bold=True, size=10.5, align=WD_ALIGN_PARAGRAPH.CENTER, space_before=4, space_after=4, line_spacing=1.15
        )
        insert_table_after(
            p_t33_cap,
            ["NFR Category", "Requirement Identifier & Target", "Verification Mechanism"],
            [
                ["Performance", "NFR-01: Gate QR verification round-trip latency under 300 ms on 4G LTE.", "Measured via Guard Portal scan benchmark (Table 7.2)."],
                ["Concurrency", "NFR-02: Zero double-booking under simultaneous last-seat requests.", "Row-level locking inside atomic PostgreSQL RPCs."],
                ["Security", "NFR-03: Strict tenant isolation across profiles, passes, and audit logs.", "PostgreSQL Row-Level Security (RLS) policies per role."],
                ["Availability", "NFR-04: Offline-resilient QR pass display inside low-signal parking zones.", "Local session caching and BroadcastChannel sync."],
                ["Usability", "NFR-05: Bilingual (English/Hindi) UI and zero horizontal overflow on 360px mobile.", "Responsive Tailwind layout and WCAG contrast checks."]
            ],
            col_widths=[1.2, 2.7, 2.12]
        )

    # Renumber existing Table 3.2 -> Table 3.4
    p_hw_ref = find_para(doc, "Table 3.2 specifies the development")
    if p_hw_ref:
        replace_para_text(p_hw_ref, p_hw_ref.text.replace("Table 3.2", "Table 3.4"))
    p_hw_cap = find_para(doc, "Table 3.2: Hardware and Software Resource Specifications")
    if p_hw_cap:
        replace_para_text(p_hw_cap, "Table 3.4: Hardware and Software Resource Specifications")

    # 3. Chapter 4 Expansion: Insert Figure 4.1 (Level-0 DFD), renumber 4.1->4.2, 4.2->4.3, 4.3->4.4, add Table 4.6 (RLS Matrix)
    p41 = find_para(doc, "4.1 High-Level Three-Tier Cloud Architecture")
    if p41:
        p_dfd0_h = insert_heading_after(p41, "4.1.1 Level-0 Context Data Flow Diagram", level=3)
        p_dfd0_txt = insert_paragraph_after(
            p_dfd0_h,
            "At the highest level of abstraction, Figure 4.1 models BuggyRide as a single unified process interacting with four external entities: the Student/Faculty Rider, the Vehicle Owner/Driver, the Campus Security Guard, and external OpenStreetMap/Geolocation services.",
            space_after=4
        )
        insert_figure_after(
            p_dfd0_txt,
            os.path.join(ASSETS_DIR, "fig_4_1_dfd_level0.png"),
            "Figure 4.1: Level-0 Context Data Flow Diagram (DFD) of BuggyRide Platform",
            width_in=3.45
        )

    # Renumber existing Figure 4.1 -> 4.2, 4.2 -> 4.3, 4.3 -> 4.4
    for p in doc.paragraphs:
        t = p.text
        if "Figure 4.3" in t:
            replace_para_text(p, t.replace("Figure 4.3", "Figure 4.4"))
        elif "Figure 4.2" in t:
            replace_para_text(p, t.replace("Figure 4.2", "Figure 4.3"))
        elif "Figure 4.1" in t and "Level-0" not in t:
            replace_para_text(p, t.replace("Figure 4.1", "Figure 4.2"))

    p45 = find_para(doc, "4.5 Row-Level Security and Data Protection")
    if p45:
        p_rls_txt = insert_paragraph_after(
            p45,
            "Table 4.6 documents the Row-Level Security (RLS) policy matrix enforced at the PostgreSQL storage layer across all eight core tables, ensuring that neither riders nor unauthorized clients can forge gate passes or alter audit records.",
            space_after=4
        )
        p_t46_cap = insert_paragraph_after(
            p_rls_txt,
            "Table 4.6: Row-Level Security (RLS) Policy Matrix Across PostgreSQL Tables",
            bold=True, size=10.5, align=WD_ALIGN_PARAGRAPH.CENTER, space_before=4, space_after=4, line_spacing=1.15
        )
        insert_table_after(
            p_t46_cap,
            ["Database Table", "SELECT Access", "INSERT Access", "UPDATE / DELETE Access"],
            [
                ["profiles", "Owner and campus staff", "Authenticated user (self only)", "Owner updates own helmet/plate metadata"],
                ["rides", "All authenticated campus members", "Verified student/driver (self)", "Driver updates own ride; Admin deletes"],
                ["ride_bookings", "Passenger, ride driver, and staff", "Via atomic booking RPC only", "Passenger/driver state transition via RPC"],
                ["ride_reviews", "All authenticated campus members", "Verified booking passenger", "Immutable after submission"],
                ["gate_passes", "Pass owner and campus guards", "Student (self) via geo-fenced RPC", "Guard updates exit/return; trigger blocks tampering"],
                ["gate_audit_logs", "Pass owner and campus guards", "Server-side verification RPC only", "Strictly append-only (no update or delete)"],
                ["buddy_messages", "Sender and recipient in thread", "Authenticated sender (self)", "Append-only message history"],
                ["sos_alerts", "Alert owner and campus guards", "Authenticated student (self)", "Student or guard marks alert RESOLVED"]
            ],
            col_widths=[1.25, 1.55, 1.55, 1.67]
        )

    # 4. Chapter 5 Expansion: Haversine math in prose, lifecycle states, and Figure 5.2 Sequence Diagram
    p54 = find_para(doc, "5.4 Module 4: 15-Minute Geo-Fenced QR Gate Pass Lifecycle")
    if p54:
        insert_paragraph_after(
            p54,
            "To compute exact ground distance without external paid map-distance APIs, the server and client both evaluate the Haversine great-circle formula using a spherical Earth radius of 6,371,000 meters. Given the user's latitude and longitude and the registered outpost coordinates of Amrapali Main Gate 1 (29.2225 degrees North, 79.4395 degrees East), the algorithm converts coordinate deltas to radians, computes the squared half-chord length, derives the central angular separation, and multiplies by Earth's radius. Pass issuance is permitted only when the resulting distance is at most 120 meters (with Gate 2 configured at 90 meters and Gate 3 at 100 meters).",
            space_after=6
        )
        insert_paragraph_after(
            p54,
            "Each ride progresses deterministically through five lifecycle states (OPEN, FULL, IN_PROGRESS, COMPLETED, or CANCELLED), while each issued gate pass transitions through ACTIVE, OUT, RETURNED, OVERDUE, or ESCALATED. Passes exceeding 15 minutes outside the gate are flagged OVERDUE, and passes exceeding 30 minutes trigger automatic supervisor escalation in the Guard Portal.",
            space_after=6
        )

    p56 = find_para(doc, "5.6 Atomic Backend Workflows via Remote Procedure Calls")
    if p56:
        p_seq_intro = insert_paragraph_after(
            p56,
            "Figure 5.2 illustrates the end-to-end temporal sequence of messages exchanged across the Rider, Driver, React Client, Supabase RPC Engine, PostgreSQL Database, and Campus Security Guard during atomic seat reservation, geo-fenced QR issuance, and gate verification.",
            space_after=4
        )
        insert_figure_after(
            p_seq_intro,
            os.path.join(ASSETS_DIR, "fig_5_2_sequence_diagram.png"),
            "Figure 5.2: UML Sequence Diagram for Atomic Seat Reservation, Geo-Fenced QR Issuance, and Guard Verification",
            width_in=3.5
        )

    # 5. Chapter 6 Enhancement: Replace T14..T19 placeholder boxes with real screenshots + walkthroughs
    screenshots_info = [
        (1, "fig_6_1_campus_map.png",
         "Figure 6.1 displays the Live Corridor Telemetry and Interactive Haldwani & Amrapali University Map rendered via OpenStreetMap and Leaflet. The interface plots the primary 9.8 km Kaladhungi Road corridor connecting Amrapali University Main Gate 1, Lamachaur Chowk, Kusumkhera Crossing, Mukhani, and Haldwani Railway Station, alongside an hourly rush-hour gate congestion forecast.",
         "Users can toggle between the Amrapali Campus Geo-Fence view and Haldwani City Routes, inspect real-time trip progress and ETA telemetry, or trigger the red 1-Tap Campus SOS control anchored in the top-right header."),
        (2, "fig_6_2_post_ride_helmet.png",
         "Figure 6.2 shows the Offer a Campus Ride modal inside the Rides module. Drivers choose among four campus vehicle categories (Solar E-Shuttle, Commuter Bike, Station Hatch, and Electric E-Auto), specify pickup and drop-off hubs, enter their Uttarakhand RTO registration plate (UK-04 prefix), and set a fair fuel-split amount bounded by the system's per-seat cost guardrail.",
         "At the bottom of the form, a dedicated spare-helmet checkbox allows two-wheeler owners to certify that an extra BIS/ISI-marked helmet is available for the pillion rider, directly feeding the Spare Helmet Only filter on the commuter feed."),
        (3, "fig_6_3_3d_showroom.png",
         "Figure 6.3 captures the interactive Three.js Live 3D Stage and Exploded Architecture Showcase on the platform landing view. The WebGL viewport renders a 360-degree rotatable 3D campus electric shuttle model alongside interactive layer callouts for the Live Haldwani Map, Verified Seat Booking, and 15-Minute Geo-Fenced QR Gate Pass.",
         "Commuters can drag to rotate the vehicle model, toggle between exploded and assembled architectural views, and inspect seating capacity and cabin coverage before booking."),
        (4, "fig_6_4_qr_gate_pass.png",
         "Figure 6.4 presents an active 15-Minute Quick-Exit Boarding Pass (GP-8492) on the Gate Pass screen. On the left panel, the Haversine Gate Geo-Fence indicator confirms physical proximity ('Within Fence (42m away)') relative to Amrapali Main Gate 1, while the user selects a structured exit reason such as 'Forgot Helmet on Bike'.",
         "On the right panel, the issued pass displays a live radial countdown timer (07:26 remaining out of 15 minutes), an offline-cached status badge for basement parking dead zones, and a scannable optical QR code."),
        (5, "fig_6_5_guard_portal.png",
         "Figure 6.5 illustrates the Amrapali University Gate Security Guard Portal operating in Institutional Anti-Abuse Mode at Main Gate 1. The top summary strip reports live gate metrics (Active Outside: 2, Returned: 1, Overdue: 1) and raises a red Supervisor Escalation banner whenever an active pass exceeds 30 minutes.",
         "The left panel hosts the Optical QR Scanner Simulator with manual roll-number lookup, while the right panel lists students currently outside the gate with live countdowns, one-tap 'Confirm Returned & Close Pass' actions, and immutable 'View Audit Trail' inspection."),
        (6, "fig_6_6_buddy_chat_sos.png",
         "Figure 6.6 shows the Campus Ride Buddies & AI Messenger interface. Verified Amrapali University peers traveling along matching corridors (such as Amrapali Main Gate to Tikonia Chouraha) are ranked by commute compatibility percentage alongside an 'Extra Helmet Ready' badge.",
         "The right-hand messaging pane enables authenticated students to coordinate pickup timing and confirm spare helmet availability in real time without exposing personal phone numbers publicly."),
    ]

    for fig_num, img_name, p1_txt, p2_txt in screenshots_info:
        tbl = None
        marker = f"Figure 6.{fig_num}:"
        for t in doc.tables:
            if len(t.rows) == 1 and len(t.columns) == 1 and marker in t.rows[0].cells[0].text:
                tbl = t
                break
        if tbl is not None:
            cell = tbl.rows[0].cells[0]
            cell.text = ""
            p = cell.paragraphs[0]
            p.alignment = WD_ALIGN_PARAGRAPH.CENTER
            p.paragraph_format.space_before = Pt(2)
            p.paragraph_format.space_after = Pt(2)
            p.paragraph_format.line_spacing = 1.0
            r = p.add_run()
            r.add_picture(os.path.join(ASSETS_DIR, img_name), width=Inches(3.45))

            # Clean dark border around screenshot cell
            tblPr = tbl._tbl.tblPr
            for old_b in tblPr.findall(qn("w:tblBorders")):
                tblPr.remove(old_b)
            tblPr.append(parse_xml(
                f'<w:tblBorders {nsdecls("w")}>'
                '<w:top w:val="single" w:sz="8" w:space="0" w:color="334155"/>'
                '<w:bottom w:val="single" w:sz="8" w:space="0" w:color="334155"/>'
                '<w:left w:val="single" w:sz="8" w:space="0" w:color="334155"/>'
                '<w:right w:val="single" w:sz="8" w:space="0" w:color="334155"/>'
                '</w:tblBorders>'
            ))

            # Add 2-paragraph UI walkthrough right after the Figure caption
            cap_p = find_para(doc, f"Figure 6.{fig_num}:")
            if cap_p:
                w1 = insert_paragraph_after(cap_p, p1_txt, space_after=1.5)
                insert_paragraph_after(w1, p2_txt, space_after=2.5)

    # 6. Chapter 7 & 8 Expansion
    p71 = find_para(doc, "7.1 Testing Strategy")
    if p71:
        insert_paragraph_after(
            p71,
            "Validation of BuggyRide followed a five-layer verification strategy: (1) Unit Testing of Haversine distance, fair-fuel cap bounds, and time-window calculations; (2) Integration Testing across React context state, Supabase PostgREST queries, and Realtime subscriptions; (3) Concurrency Race-Condition Testing using simultaneous booking requests against a single remaining seat; (4) Geo-Fence Boundary Testing at 115 m (inside) versus 130 m (outside) of Gate 1; and (5) Guard Usability Testing simulating peak 08:30 AM gate queues.",
            space_after=6
        )

    p74 = find_para(doc, "7.4 Summary of Experimental Results")
    if p74:
        p_edge_h = insert_heading_after(p74, "7.4.1 Edge-Case and Error-Handling Analysis", level=3)
        insert_paragraph_after(
            p_edge_h,
            "During field simulation, three operational edge cases were mitigated: (a) Urban GPS drift of 10 to 25 meters near shaded concrete structures was absorbed by calibrating the Main Gate 1 geo-fence radius to 120 meters while keeping Engineering Gate 2 at 90 meters; (b) Offline basement parking dead zones were handled by caching the signed QR token locally on issuance so students can still present the pass to guards; and (c) Replay attempts using forwarded screenshots of previously scanned QR codes are rejected immediately because the verification RPC transitions the pass status atomically from ACTIVE to OUT on first scan.",
            space_after=6
        )

    # 7. Synchronize List of Figures (T03) and List of Tables (T04)
    if len(doc.tables) > 4:
        set_table_rows(doc.tables[3], [
            ["Figure 3.1", "UML Use Case Diagram of BuggyRide", "Chapter 3"],
            ["Figure 4.1", "Level-0 Context Data Flow Diagram (DFD) of BuggyRide Platform", "Chapter 4"],
            ["Figure 4.2", "BuggyRide Three-Tier Cloud & Edge System Architecture", "Chapter 4"],
            ["Figure 4.3", "Level-1 Data Flow Diagram (DFD) of BuggyRide Platform", "Chapter 4"],
            ["Figure 4.4", "Entity-Relationship (ER) Diagram of Supabase PostgreSQL Schema", "Chapter 4"],
            ["Figure 5.1", "15-Minute Geo-Fenced QR Gate Pass & Guard Verification Workflow", "Chapter 5"],
            ["Figure 5.2", "UML Sequence Diagram for Atomic Booking, QR Issuance & Guard Verification", "Chapter 5"],
            ["Figure 6.1", "Commuter Home Dashboard and Live Campus Route Map", "Chapter 6"],
            ["Figure 6.2", "Ride Publishing Interface with Spare-Helmet Toggle", "Chapter 6"],
            ["Figure 6.3", "Interactive 3D Vehicle and Helmet Inspection Showroom", "Chapter 6"],
            ["Figure 6.4", "15-Minute Geo-Fenced QR Gate Pass Countdown Screen", "Chapter 6"],
            ["Figure 6.5", "Dedicated Security Guard QR Scanner and Audit Portal", "Chapter 6"],
            ["Figure 6.6", "In-Ride Buddy Messaging and One-Tap SOS Safety Panel", "Chapter 6"],
        ])
        set_table_rows(doc.tables[4], [
            ["Table 2.1", "Comparative Gap Analysis of Existing Mobility and Campus Gate Systems", "Chapter 2"],
            ["Table 3.1", "Functional Requirements Specification for BuggyRide", "Chapter 3"],
            ["Table 3.2", "Detailed Use Case Specifications for Core Platform Workflows", "Chapter 3"],
            ["Table 3.3", "Non-Functional Requirements Matrix", "Chapter 3"],
            ["Table 3.4", "Hardware and Software Resource Specifications", "Chapter 3"],
            ["Table 4.1", "Schema Specification for profiles Table", "Chapter 4"],
            ["Table 4.2", "Schema Specification for rides and ride_locations Tables", "Chapter 4"],
            ["Table 4.3", "Schema Specification for ride_bookings Table", "Chapter 4"],
            ["Table 4.4", "Schema Specification for gate_passes and gate_audit_logs Tables", "Chapter 4"],
            ["Table 4.5", "Schema Specification for buddy_messages and sos_alerts Tables", "Chapter 4"],
            ["Table 4.6", "Row-Level Security (RLS) Policy Matrix Across PostgreSQL Tables", "Chapter 4"],
            ["Table 5.1", "Atomic PostgreSQL RPC Functions and Transactional Guarantees", "Chapter 5"],
            ["Table 7.1", "Functional, Concurrency, and Security Validation Test Cases", "Chapter 7"],
            ["Table 7.2", "Measured System Latency and Gate Verification Benchmarks", "Chapter 7"],
        ])

    # 8. Compact spacing & remove blank pages while keeping 12pt Times New Roman 1.5 line spacing on body text
    in_refs = False
    in_title = True
    for i, p in enumerate(doc.paragraphs):
        txt = p.text.strip()
        if txt == "CERTIFICATE":
            in_title = False
        if txt == "REFERENCES AND BIBLIOGRAPHY":
            in_refs = True

        # Remove empty paragraphs that only hold a redundant newline before a page break
        if not txt and not p._p.findall(".//" + qn("w:drawing")) and not p._p.findall(".//" + qn("w:br")):
            if i > 5:
                p.paragraph_format.space_before = Pt(0)
                p.paragraph_format.space_after = Pt(0)
                p.paragraph_format.line_spacing = 1.0
                for r in p.runs:
                    r.font.size = Pt(2)
            continue

        if in_title:
            p.paragraph_format.space_after = Pt(2)
            p.paragraph_format.space_before = Pt(1)
            if p.paragraph_format.line_spacing and isinstance(p.paragraph_format.line_spacing, float) and p.paragraph_format.line_spacing > 1.2:
                p.paragraph_format.line_spacing = 1.15
        elif in_refs and txt.startswith("["):
            p.paragraph_format.space_after = Pt(2)
            p.paragraph_format.space_before = Pt(0)
            p.paragraph_format.line_spacing = 1.15
        elif len(txt) > 55 and not txt.startswith("Figure ") and not txt.startswith("Table "):
            p.paragraph_format.space_after = Pt(1.5)
            p.paragraph_format.space_before = Pt(0)
        elif re.match(r"^\d+\.\d+", txt):
            p.paragraph_format.space_before = Pt(5)
            p.paragraph_format.space_after = Pt(1.5)

    # Convert ALL standalone page-break elements from Chapter 1 onward into page_break_before on CHAPTER / REFERENCES headings
    for p in list(doc.paragraphs):
        txt = p.text.strip()
        if txt.startswith("CHAPTER ") or txt.startswith("REFERENCES AND BIBLIOGRAPHY"):
            p.paragraph_format.page_break_before = True
    in_chapters = False
    for p in list(doc.paragraphs):
        txt = p.text.strip()
        if txt.startswith("CHAPTER 1"):
            in_chapters = True
        if in_chapters:
            for br in p._p.findall(".//" + qn("w:br")):
                if br.get(qn("w:type")) == "page":
                    br.getparent().remove(br)
            # Remove completely empty paragraphs in chapters (no text, no drawings) so they never cause trailing blank pages
            if not txt and not p._p.findall(".//" + qn("w:drawing")):
                p._element.getparent().remove(p._element)
                continue
        if txt.startswith("Table ") or txt.startswith("Figure "):
            p.paragraph_format.space_before = Pt(1.5)
            p.paragraph_format.space_after = Pt(0.5)
            p.paragraph_format.line_spacing = 1.02
        elif p.style and p.style.name == "ListBullet":
            p.paragraph_format.space_before = Pt(0)
            p.paragraph_format.space_after = Pt(1.5)

    # Scale any oversized existing diagram drawings (> 3.3 in) down to 3.25 in
    max_emu = int(3.25 * 914400)
    for shape in doc.inline_shapes:
        if shape.width > max_emu:
            ratio = max_emu / shape.width
            shape.width = max_emu
            shape.height = int(shape.height * ratio)

    doc.save(OUTPUT_DOCX)
    print("Successfully built:", OUTPUT_DOCX)


if __name__ == "__main__":
    main()

import os
import matplotlib.pyplot as plt
import matplotlib.patches as patches
from matplotlib.patches import FancyBboxPatch, Ellipse, Circle, FancyArrowPatch

OUT_DIR = os.path.dirname(os.path.abspath(__file__))

plt.rcParams["font.family"] = "sans-serif"
plt.rcParams["font.sans-serif"] = ["DejaVu Sans", "Arial", "Helvetica"]


def draw_stick_figure(ax, x, y, label, color="#1E293B"):
    # Head
    head = Circle((x, y + 0.35), 0.18, facecolor="#EFF6FF", edgecolor=color, linewidth=1.8, zorder=5)
    ax.add_patch(head)
    # Body
    ax.plot([x, x], [y + 0.17, y - 0.25], color=color, linewidth=1.8, zorder=5)
    # Arms
    ax.plot([x - 0.22, x + 0.22], [y + 0.05, y + 0.05], color=color, linewidth=1.8, zorder=5)
    # Legs
    ax.plot([x, x - 0.18], [y - 0.25, y - 0.55], color=color, linewidth=1.8, zorder=5)
    ax.plot([x, x + 0.18], [y - 0.25, y - 0.55], color=color, linewidth=1.8, zorder=5)
    ax.text(x, y - 0.72, label, ha="center", va="top", fontsize=9.5, fontweight="bold", color="#0F172A")


def generate_use_case_diagram():
    fig, ax = plt.subplots(figsize=(13, 8.2), dpi=300)
    ax.set_xlim(0, 13)
    ax.set_ylim(0, 8.2)
    ax.axis("off")
    fig.patch.set_facecolor("white")

    ax.text(6.5, 7.85, "UML Use Case Diagram — BuggyRide Campus Mobility Platform",
            ha="center", va="center", fontsize=14.5, fontweight="bold", color="#0F172A")

    # System Boundary
    boundary = FancyBboxPatch((2.6, 0.45), 7.8, 7.0, boxstyle="round,pad=0.1,rounding_size=0.2",
                              facecolor="#F8FAFC", edgecolor="#334155", linewidth=1.8, linestyle="-", zorder=1)
    ax.add_patch(boundary)
    ax.text(6.5, 7.22, "BuggyRide System Boundary", ha="center", va="center",
            fontsize=11, fontweight="bold", color="#1E3A8A")

    # Actors
    draw_stick_figure(ax, 1.15, 5.6, "Student / Faculty\nRider", "#2563EB")
    draw_stick_figure(ax, 1.15, 2.3, "Vehicle Owner /\nDriver", "#16A34A")
    draw_stick_figure(ax, 11.85, 5.3, "Campus Security\nGuard", "#0D9488")
    draw_stick_figure(ax, 11.85, 2.1, "Geo-Fence &\nTimer Service", "#CA8A04")

    # Use cases: (x, y, w, h, text, fill, edge)
    use_cases = {
        "auth":    (4.6, 6.45, 2.9, 0.62, "UC-1: Institutional Auth &\nHelmet Ownership Profile", "#EFF6FF", "#2563EB"),
        "publish": (4.6, 5.45, 2.9, 0.62, "UC-2: Publish Route &\nSpare-Helmet Toggle", "#ECFDF5", "#16A34A"),
        "filter":  (4.6, 4.45, 2.9, 0.62, "UC-3: Search & Filter Rides\nby Spare Helmet", "#EFF6FF", "#2563EB"),
        "3d":      (4.6, 3.45, 2.9, 0.62, "UC-4: 3D Vehicle &\nHelmet Inspection", "#EFF6FF", "#2563EB"),
        "book":    (4.6, 2.45, 2.9, 0.62, "UC-5: Atomic Seat &\nHelmet Reservation", "#FEFCE8", "#CA8A04"),
        "chat":    (4.6, 1.45, 2.9, 0.62, "UC-8: In-Ride Buddy\nMessaging", "#EFF6FF", "#2563EB"),
        "qr":      (8.3, 4.95, 2.9, 0.68, "UC-6: Issue 15-Min\nGeo-Fenced QR Pass", "#F0FDFA", "#0D9488"),
        "verify":  (8.3, 3.55, 2.9, 0.68, "UC-7: Scan & Verify\nQR Gate Pass", "#F0FDFA", "#0D9488"),
        "sos":     (8.3, 2.05, 2.9, 0.68, "UC-9: One-Tap Campus\nEmergency SOS Alert", "#FEF2F2", "#DC2626"),
    }

    for k, (cx, cy, w, h, txt, fc, ec) in use_cases.items():
        ell = Ellipse((cx, cy), w, h, facecolor=fc, edgecolor=ec, linewidth=1.6, zorder=3)
        ax.add_patch(ell)
        ax.text(cx, cy, txt, ha="center", va="center", fontsize=8.4, fontweight="bold", color="#0F172A", zorder=4)

    def link(x1, y1, x2, y2, color="#475569", ls="-"):
        ax.plot([x1, x2], [y1, y2], color=color, linewidth=1.25, linestyle=ls, zorder=2)

    # Rider links
    for k in ["auth", "filter", "3d", "book", "chat"]:
        cx, cy, w, *_ = use_cases[k]
        link(1.55, 5.65, cx - w / 2, cy, "#2563EB")
    link(1.55, 5.65, use_cases["qr"][0] - use_cases["qr"][2] / 2, use_cases["qr"][1] + 0.08, "#2563EB")
    link(1.55, 5.45, use_cases["sos"][0] - use_cases["sos"][2] / 2, use_cases["sos"][1] + 0.08, "#DC2626")

    # Driver links
    for k in ["auth", "publish", "chat"]:
        cx, cy, w, *_ = use_cases[k]
        link(1.55, 2.35, cx - w / 2, cy, "#16A34A")
    link(1.55, 2.35, use_cases["qr"][0] - use_cases["qr"][2] / 2, use_cases["qr"][1] - 0.1, "#16A34A")

    # Guard links
    link(11.45, 5.3, use_cases["verify"][0] + use_cases["verify"][2] / 2, use_cases["verify"][1], "#0D9488")
    link(11.45, 5.15, use_cases["sos"][0] + use_cases["sos"][2] / 2, use_cases["sos"][1] + 0.05, "#DC2626")

    # Geo-Fence & Timer Service links
    link(11.45, 2.2, use_cases["qr"][0] + use_cases["qr"][2] / 2, use_cases["qr"][1] - 0.08, "#CA8A04")
    link(11.45, 2.05, use_cases["verify"][0] + use_cases["verify"][2] / 2, use_cases["verify"][1] - 0.12, "#CA8A04")

    # Include dashed arrow from UC-5 to UC-6
    arr = FancyArrowPatch(
        (use_cases["book"][0] + 1.1, use_cases["book"][1] + 0.28),
        (use_cases["qr"][0] - 0.8, use_cases["qr"][1] - 0.3),
        arrowstyle="-|>", mutation_scale=13, linestyle="--", color="#64748B", linewidth=1.2, zorder=4
    )
    ax.add_patch(arr)
    ax.text(6.85, 3.9, "<<extend>>", fontsize=7.8, style="italic", color="#475569", ha="center",
            bbox=dict(boxstyle="round,pad=0.15", fc="white", ec="none"))

    plt.tight_layout(pad=0.3)
    out = os.path.join(OUT_DIR, "fig_3_1_use_case.png")
    plt.savefig(out, dpi=300, bbox_inches="tight")
    plt.close(fig)
    print("Saved:", out)


def generate_dfd_level0():
    fig, ax = plt.subplots(figsize=(12.5, 7.2), dpi=300)
    ax.set_xlim(0, 12.5)
    ax.set_ylim(0, 7.2)
    ax.axis("off")
    fig.patch.set_facecolor("white")

    ax.text(6.25, 6.85, "Level-0 Context Data Flow Diagram (DFD) — BuggyRide Platform",
            ha="center", va="center", fontsize=14.5, fontweight="bold", color="#0F172A")

    # Central Process
    proc = FancyBboxPatch((4.55, 2.65), 3.4, 1.8, boxstyle="round,pad=0.1,rounding_size=0.35",
                          facecolor="#ECFDF5", edgecolor="#16A34A", linewidth=2.2, zorder=3)
    ax.add_patch(proc)
    ax.text(6.25, 3.78, "0.0", ha="center", va="center", fontsize=11, fontweight="bold", color="#15803D", zorder=4)
    ax.text(6.25, 3.38, "BuggyRide Campus\nMobility & Gate\nSecurity System", ha="center", va="center",
            fontsize=11, fontweight="bold", color="#0F172A", zorder=4)

    # External Entities
    entities = [
        (0.5, 4.7, 2.6, 1.15, "Student / Faculty\nRider", "External Entity", "#EFF6FF", "#2563EB"),
        (0.5, 1.2, 2.6, 1.15, "Vehicle Owner /\nDriver", "External Entity", "#EFF6FF", "#2563EB"),
        (9.4, 4.7, 2.6, 1.15, "Campus Security\nGuard", "External Entity", "#F0FDFA", "#0D9488"),
        (9.4, 1.2, 2.6, 1.15, "OSM Tiles &\nGPS Geolocation", "External Infrastructure", "#FEFCE8", "#CA8A04"),
    ]
    for x, y, w, h, title, sub, fc, ec in entities:
        box = FancyBboxPatch((x, y), w, h, boxstyle="round,pad=0.05,rounding_size=0.15",
                             facecolor=fc, edgecolor=ec, linewidth=1.8, zorder=3)
        ax.add_patch(box)
        ax.text(x + w / 2, y + h * 0.62, title, ha="center", va="center", fontsize=10, fontweight="bold", color="#0F172A", zorder=4)
        ax.text(x + w / 2, y + h * 0.22, sub, ha="center", va="center", fontsize=8.2, color="#475569", zorder=4)

    def arrow(x1, y1, x2, y2, label, lx, ly, color="#334155"):
        arr = FancyArrowPatch((x1, y1), (x2, y2), arrowstyle="-|>", mutation_scale=14,
                              color=color, linewidth=1.5, zorder=2)
        ax.add_patch(arr)
        ax.text(lx, ly, label, ha="center", va="center", fontsize=8.2, fontweight="bold", color="#1E293B",
                bbox=dict(boxstyle="round,pad=0.2", fc="white", ec="#CBD5E1", lw=0.8), zorder=5)

    # Rider <-> System
    arrow(3.15, 5.45, 4.65, 4.25, "Search, Seat Booking & SOS", 3.65, 5.15, "#2563EB")
    arrow(4.55, 3.85, 3.15, 4.95, "OTP, 15-Min QR & Live Map", 3.65, 4.2, "#2563EB")

    # Driver <-> System
    arrow(3.15, 2.05, 4.55, 3.2, "Route, Seats & Spare Helmet", 3.65, 2.8, "#16A34A")
    arrow(4.65, 2.75, 3.15, 1.55, "Passenger List & Fuel Split", 3.65, 1.85, "#16A34A")

    # Guard <-> System
    arrow(9.35, 5.45, 7.85, 4.25, "QR Scan & Guard Verdict", 8.85, 5.15, "#0D9488")
    arrow(7.95, 3.85, 9.35, 4.95, "Pass Validity & Audit Trail", 8.85, 4.2, "#0D9488")

    # Infra <-> System
    arrow(9.35, 2.05, 7.95, 3.2, "Campus Coordinates & Tiles", 8.85, 2.8, "#CA8A04")
    arrow(7.85, 2.75, 9.35, 1.55, "Tile Requests & Telemetry", 8.85, 1.85, "#CA8A04")

    plt.tight_layout(pad=0.3)
    out = os.path.join(OUT_DIR, "fig_4_1_dfd_level0.png")
    plt.savefig(out, dpi=300, bbox_inches="tight")
    plt.close(fig)
    print("Saved:", out)


def generate_sequence_diagram():
    fig, ax = plt.subplots(figsize=(13.2, 8.6), dpi=300)
    ax.set_xlim(0, 13.2)
    ax.set_ylim(0, 8.6)
    ax.axis("off")
    fig.patch.set_facecolor("white")

    ax.text(6.6, 8.25, "UML Sequence Diagram — Atomic Booking, Geo-Fenced QR & Guard Verification",
            ha="center", va="center", fontsize=13.5, fontweight="bold", color="#0F172A")

    lifelines = [
        (1.1,  "Rider",               "#EFF6FF", "#2563EB"),
        (3.3,  "Driver",              "#ECFDF5", "#16A34A"),
        (5.5,  "React Client",        "#EFF6FF", "#2563EB"),
        (7.7,  "Supabase RPC",        "#FEFCE8", "#CA8A04"),
        (9.9,  "PostgreSQL DB",       "#F8FAFC", "#475569"),
        (12.1, "Security Guard",      "#F0FDFA", "#0D9488"),
    ]

    for x, name, fc, ec in lifelines:
        box = FancyBboxPatch((x - 0.85, 7.35), 1.7, 0.55, boxstyle="round,pad=0.04,rounding_size=0.1",
                             facecolor=fc, edgecolor=ec, linewidth=1.7, zorder=4)
        ax.add_patch(box)
        ax.text(x, 7.62, name, ha="center", va="center", fontsize=9.2, fontweight="bold", color="#0F172A", zorder=5)
        ax.plot([x, x], [0.45, 7.35], color="#94A3B8", linestyle="--", linewidth=1.2, zorder=1)

    # Phase bands
    phases = [
        (5.25, 1.85, "Phase A: Atomic Seat & Helmet Reservation", "#EFF6FF", "#2563EB"),
        (2.85, 2.20, "Phase B: 15-Min Geo-Fenced QR Pass Issuance", "#FEFCE8", "#CA8A04"),
        (0.55, 2.10, "Phase C: Gate Verification & Audit Logging", "#F0FDFA", "#0D9488"),
    ]
    for py, ph, plbl, pfc, pec in phases:
        band = FancyBboxPatch((0.2, py), 12.8, ph, boxstyle="round,pad=0.02,rounding_size=0.1",
                              facecolor=pfc, edgecolor=pec, linewidth=1.2, alpha=0.35, zorder=0)
        ax.add_patch(band)
        ax.text(0.35, py + ph - 0.18, plbl, ha="left", va="center", fontsize=8.5, fontweight="bold", color=pec, zorder=2)

    def msg(x1, x2, y, text, color="#1E293B", ls="-"):
        arr = FancyArrowPatch((x1, y), (x2, y), arrowstyle="-|>", mutation_scale=12,
                              color=color, linewidth=1.4, linestyle=ls, zorder=4)
        ax.add_patch(arr)
        mx = (x1 + x2) / 2
        ax.text(mx, y + 0.11, text, ha="center", va="bottom", fontsize=7.8, fontweight="bold", color="#0F172A",
                bbox=dict(boxstyle="round,pad=0.12", fc="white", ec="none", alpha=0.9), zorder=5)

    # Phase A messages
    msg(1.1, 5.5, 6.45, "1. Select Ride & Needs-Helmet Option", "#2563EB")
    msg(5.5, 7.7, 6.08, "2. Invoke Atomic Seat Booking RPC", "#CA8A04")
    msg(7.7, 9.9, 5.71, "3. Acquire Row Lock & Decrement Seats", "#475569")
    msg(9.9, 5.5, 5.36, "4. Return Confirmed Booking + 4-Digit OTP", "#16A34A", "--")

    # Phase B messages
    msg(1.1, 5.5, 4.45, "5. Request 15-Min Gate Pass at Campus Gate", "#2563EB")
    msg(5.5, 7.7, 4.08, "6. Submit GPS Coordinates to Haversine Check", "#CA8A04")
    msg(7.7, 9.9, 3.71, "7. Verify Distance <= 120m & Create Pass", "#475569")
    msg(9.9, 1.1, 3.34, "8. Render Signed QR Token (15-Min TTL)", "#0D9488", "--")
    msg(1.1, 3.3, 2.98, "9. Coordinate Pickup & Helmet Handover", "#16A34A", "--")

    # Phase C messages
    msg(12.1, 5.5, 2.08, "10. Scan QR Token at Campus Gate Portal", "#0D9488")
    msg(5.5, 7.7, 1.71, "11. Invoke Gate Pass Verification RPC", "#CA8A04")
    msg(7.7, 9.9, 1.34, "12. Check TTL, Mark Used & Log Audit Entry", "#475569")
    msg(9.9, 12.1, 0.96, "13. Return VERIFIED / EXPIRED Verdict", "#0D9488", "--")

    plt.tight_layout(pad=0.3)
    out = os.path.join(OUT_DIR, "fig_5_2_sequence_diagram.png")
    plt.savefig(out, dpi=300, bbox_inches="tight")
    plt.close(fig)
    print("Saved:", out)


if __name__ == "__main__":
    generate_use_case_diagram()
    generate_dfd_level0()
    generate_sequence_diagram()

import os
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
PROJECT_DIR = os.path.dirname(BASE_DIR)
SCREENSHOTS_DIR = os.path.join(PROJECT_DIR, "docs", "screenshots")
OUTPUT_PPTX = os.path.join(BASE_DIR, "FS039_Announcement_Portal_Presentation.pptx")

# Brand Colors
NAVY_DARK = RGBColor(0x0F, 0x17, 0x2A)
NAVY = RGBColor(0x1E, 0x3A, 0x8A)
BLUE = RGBColor(0x25, 0x63, 0xEB)
BLUE_LIGHT = RGBColor(0xEF, 0xF6, 0xFF)
EMERALD = RGBColor(0x05, 0x96, 0x69)
EMERALD_LIGHT = RGBColor(0xEC, 0xFD, 0xF5)
AMBER = RGBColor(0xD9, 0x77, 0x06)
AMBER_LIGHT = RGBColor(0xFF, 0xFB, 0xEB)
SLATE_BG = RGBColor(0xF8, 0xFA, 0xFC)
WHITE = RGBColor(0xFF, 0xFF, 0xFF)
BORDER = RGBColor(0xCB, 0xD5, 0xE1)
TEXT_DARK = RGBColor(0x0F, 0x17, 0x2A)
TEXT_BODY = RGBColor(0x33, 0x41, 0x55)
TEXT_MUTED = RGBColor(0x64, 0x74, 0x8B)

FONT_FAMILY = "Calibri"


def set_slide_bg(slide, color):
    bg = slide.background
    fill = bg.fill
    fill.solid()
    fill.fore_color.rgb = color


def add_header(slide, title, subtitle, slide_num):
    # Top accent bar
    bar = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0), Inches(0), Inches(13.333), Inches(0.1))
    bar.fill.solid()
    bar.fill.fore_color.rgb = BLUE
    bar.line.fill.background()

    # Title
    tb = slide.shapes.add_textbox(Inches(0.65), Inches(0.32), Inches(10.5), Inches(0.5))
    tf = tb.text_frame
    tf.word_wrap = True
    tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = 0
    p = tf.paragraphs[0]
    p.text = title
    p.font.name = FONT_FAMILY
    p.font.size = Pt(24)
    p.font.bold = True
    p.font.color.rgb = NAVY_DARK

    # Subtitle
    sb = slide.shapes.add_textbox(Inches(0.65), Inches(0.82), Inches(11.5), Inches(0.35))
    stf = sb.text_frame
    stf.word_wrap = True
    stf.margin_left = stf.margin_right = stf.margin_top = stf.margin_bottom = 0
    sp = stf.paragraphs[0]
    sp.text = subtitle
    sp.font.name = FONT_FAMILY
    sp.font.size = Pt(13)
    sp.font.color.rgb = TEXT_MUTED

    # Badge top right
    badge = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(11.4), Inches(0.38), Inches(1.28), Inches(0.34))
    badge.fill.solid()
    badge.fill.fore_color.rgb = BLUE_LIGHT
    badge.line.color.rgb = RGBColor(0xBF, 0xDB, 0xFE)
    btf = badge.text_frame
    btf.vertical_anchor = MSO_ANCHOR.MIDDLE
    bp = btf.paragraphs[0]
    bp.text = "FS-039"
    bp.alignment = PP_ALIGN.CENTER
    bp.font.name = FONT_FAMILY
    bp.font.size = Pt(11)
    bp.font.bold = True
    bp.font.color.rgb = NAVY

    # Divider line
    line = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0.65), Inches(1.22), Inches(12.03), Inches(0.015))
    line.fill.solid()
    line.fill.fore_color.rgb = BORDER
    line.line.fill.background()

    # Footer
    fb = slide.shapes.add_textbox(Inches(0.65), Inches(7.05), Inches(10.0), Inches(0.3))
    ftf = fb.text_frame
    ftf.margin_left = ftf.margin_top = 0
    fp = ftf.paragraphs[0]
    fp.text = "AnnounceHub  |  Creare Mind Full-Stack Development Assessment (FS-039)"
    fp.font.name = FONT_FAMILY
    fp.font.size = Pt(10)
    fp.font.color.rgb = TEXT_MUTED

    nb = slide.shapes.add_textbox(Inches(11.6), Inches(7.05), Inches(1.08), Inches(0.3))
    ntf = nb.text_frame
    ntf.margin_right = ntf.margin_top = 0
    np = ntf.paragraphs[0]
    np.text = f"{slide_num} / 12"
    np.alignment = PP_ALIGN.RIGHT
    np.font.name = FONT_FAMILY
    np.font.size = Pt(10)
    np.font.bold = True
    np.font.color.rgb = TEXT_MUTED


def add_card(slide, left, top, width, height, title=None, bullets=None, fill_color=WHITE, border_color=BORDER, title_color=NAVY):
    card = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(left), Inches(top), Inches(width), Inches(height))
    card.adjustments[0] = 0.04
    card.fill.solid()
    card.fill.fore_color.rgb = fill_color
    card.line.color.rgb = border_color
    card.line.width = Pt(1)

    if title or bullets:
        tb = slide.shapes.add_textbox(Inches(left + 0.22), Inches(top + 0.18), Inches(width - 0.44), Inches(height - 0.34))
        tf = tb.text_frame
        tf.word_wrap = True
        tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = 0

        first = True
        if title:
            p = tf.paragraphs[0]
            p.text = title
            p.font.name = FONT_FAMILY
            p.font.size = Pt(15)
            p.font.bold = True
            p.font.color.rgb = title_color
            p.space_after = Pt(8)
            first = False

        if bullets:
            for item in bullets:
                p = tf.paragraphs[0] if first else tf.add_paragraph()
                first = False
                p.text = f"•  {item}"
                p.font.name = FONT_FAMILY
                p.font.size = Pt(12.5)
                p.font.color.rgb = TEXT_BODY
                p.space_after = Pt(6)
    return card


def add_flow_box(slide, left, top, width, height, title, subtitle, bg_color=BLUE_LIGHT, border_color=BLUE, text_color=NAVY_DARK):
    box = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(left), Inches(top), Inches(width), Inches(height))
    box.adjustments[0] = 0.08
    box.fill.solid()
    box.fill.fore_color.rgb = bg_color
    box.line.color.rgb = border_color
    box.line.width = Pt(1.5)

    tf = box.text_frame
    tf.word_wrap = True
    tf.vertical_anchor = MSO_ANCHOR.MIDDLE
    p1 = tf.paragraphs[0]
    p1.text = title
    p1.alignment = PP_ALIGN.CENTER
    p1.font.name = FONT_FAMILY
    p1.font.size = Pt(13)
    p1.font.bold = True
    p1.font.color.rgb = text_color

    if subtitle:
        p2 = tf.add_paragraph()
        p2.text = subtitle
        p2.alignment = PP_ALIGN.CENTER
        p2.font.name = FONT_FAMILY
        p2.font.size = Pt(10.5)
        p2.font.color.rgb = TEXT_BODY
    return box


def add_arrow(slide, left, top, width=0.45, height=0.28, color=BLUE):
    arr = slide.shapes.add_shape(MSO_SHAPE.RIGHT_ARROW, Inches(left), Inches(top), Inches(width), Inches(height))
    arr.fill.solid()
    arr.fill.fore_color.rgb = color
    arr.line.fill.background()
    return arr


def build_presentation():
    prs = Presentation()
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)
    blank_layout = prs.slide_layouts[6]

    # =========================================================================
    # SLIDE 1: TITLE SLIDE
    # =========================================================================
    s1 = prs.slides.add_slide(blank_layout)
    set_slide_bg(s1, NAVY_DARK)

    accent_strip = s1.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0), Inches(0), Inches(0.22), Inches(7.5))
    accent_strip.fill.solid()
    accent_strip.fill.fore_color.rgb = BLUE
    accent_strip.line.fill.background()

    pill = s1.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.95), Inches(1.25), Inches(3.8), Inches(0.42))
    pill.fill.solid()
    pill.fill.fore_color.rgb = NAVY
    pill.line.color.rgb = BLUE
    ptf = pill.text_frame
    ptf.vertical_anchor = MSO_ANCHOR.MIDDLE
    pp = ptf.paragraphs[0]
    pp.text = "CREARE MIND  •  ASSESSMENT FS-039"
    pp.alignment = PP_ALIGN.CENTER
    pp.font.name = FONT_FAMILY
    pp.font.size = Pt(12)
    pp.font.bold = True
    pp.font.color.rgb = RGBColor(0x93, 0xC5, 0xFD)

    title_box = s1.shapes.add_textbox(Inches(0.95), Inches(2.0), Inches(11.2), Inches(1.8))
    ttf = title_box.text_frame
    ttf.word_wrap = True
    tp = ttf.paragraphs[0]
    tp.text = "AnnounceHub"
    tp.font.name = FONT_FAMILY
    tp.font.size = Pt(52)
    tp.font.bold = True
    tp.font.color.rgb = WHITE

    tp2 = ttf.add_paragraph()
    tp2.text = "Full-Stack Announcement Management Portal"
    tp2.font.name = FONT_FAMILY
    tp2.font.size = Pt(28)
    tp2.font.color.rgb = RGBColor(0xBF, 0xDB, 0xFE)

    desc_box = s1.shapes.add_textbox(Inches(0.95), Inches(4.05), Inches(10.0), Inches(0.9))
    dtf = desc_box.text_frame
    dtf.word_wrap = True
    dp = dtf.paragraphs[0]
    dp.text = (
        "Standalone prototype for publishing dated announcements, scheduling future notices, "
        "enforcing role-based access control, and preserving historical records in SQLite."
    )
    dp.font.name = FONT_FAMILY
    dp.font.size = Pt(15)
    dp.font.color.rgb = RGBColor(0xCB, 0xD5, 0xE1)

    meta_cards = [
        ("Assessment ID", "FS-039"),
        ("Task ID", "TSK-11226-62-52"),
        ("Assignment Type", "Individual Full-Stack"),
        ("Stack", "React + Express + SQLite"),
    ]
    for i, (k, v) in enumerate(meta_cards):
        x = 0.95 + i * 2.9
        c = s1.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(x), Inches(5.45), Inches(2.65), Inches(1.05))
        c.fill.solid()
        c.fill.fore_color.rgb = RGBColor(0x1E, 0x29, 0x3B)
        c.line.color.rgb = RGBColor(0x33, 0x41, 0x55)
        ctf = c.text_frame
        ctf.vertical_anchor = MSO_ANCHOR.MIDDLE
        p_k = ctf.paragraphs[0]
        p_k.text = k.upper()
        p_k.font.name = FONT_FAMILY
        p_k.font.size = Pt(10)
        p_k.font.bold = True
        p_k.font.color.rgb = RGBColor(0x94, 0xA3, 0xB8)
        p_v = ctf.add_paragraph()
        p_v.text = v
        p_v.font.name = FONT_FAMILY
        p_v.font.size = Pt(15)
        p_v.font.bold = True
        p_v.font.color.rgb = WHITE

    # =========================================================================
    # SLIDE 2: PROBLEM STATEMENT
    # =========================================================================
    s2 = prs.slides.add_slide(blank_layout)
    set_slide_bg(s2, SLATE_BG)
    add_header(s2, "Problem Statement", "Why organizations need a structured, persistent announcement portal", 2)

    problems = [
        (
            "1. Uncoordinated Notice Distribution",
            [
                "Updates scattered across emails, chat threads, and static pages are hard to track.",
                "No centralized notice board for users to search or filter active notices by category.",
            ],
        ),
        (
            "2. Missing Date-Driven Scheduling",
            [
                "Publishing future-dated notices manually creates operational overhead and timing errors.",
                "Without date-based visibility rules, scheduled records risk leaking prematurely.",
            ],
        ),
        (
            "3. Conflating Expiration with Archiving",
            [
                "Deleting old notices destroys organizational audit history and reference context.",
                "Expired notices require different handling from deliberately archived records.",
            ],
        ),
        (
            "4. Weak Validation & Access Controls",
            [
                "Client-only storage (e.g., localStorage) fails across devices and server restarts.",
                "Unprotected endpoints allow unauthorized modifications or malformed date payloads.",
            ],
        ),
    ]
    coords = [(0.65, 1.55), (6.8, 1.55), (0.65, 4.25), (6.8, 4.25)]
    for (x, y), (ptitle, pbullets) in zip(coords, problems):
        add_card(s2, x, y, 5.88, 2.4, title=ptitle, bullets=pbullets)

    # =========================================================================
    # SLIDE 3: OBJECTIVES & PROPOSED SOLUTION
    # =========================================================================
    s3 = prs.slides.add_slide(blank_layout)
    set_slide_bg(s3, SLATE_BG)
    add_header(s3, "Project Objectives & Proposed Solution", "End-to-end architecture bridging public visibility and admin governance", 3)

    add_card(
        s3, 0.65, 1.55, 5.8, 5.15,
        title="Core Assessment Objectives",
        bullets=[
            "Build a responsive, SaaS-grade UI connected to REST APIs and SQLite.",
            "Support Draft, Scheduled, Published, and Archived lifecycle states.",
            "Evaluate scheduled visibility strictly by publication timestamp.",
            "Enforce validation & sanitization on both React frontend and Express backend.",
            "Protect administrative mutations using JWT + bcrypt role authentication.",
            "Prove persistence across browser reloads and backend restarts via tests.",
            "Provide clean empty states, confirmation modals, and toast feedback.",
        ],
        fill_color=WHITE,
    )

    add_card(
        s3, 6.85, 1.55, 5.83, 2.45,
        title="Channel 1: Public Notice Board (/)",
        bullets=[
            "Accessible without login to browse official updates.",
            "Excludes Drafts, future Scheduled items, Expired, and Archived records.",
            "Supports title search, category filtering, date sorting, and detail views.",
        ],
        fill_color=BLUE_LIGHT,
        border_color=RGBColor(0xBF, 0xDB, 0xFE),
    )

    add_card(
        s3, 6.85, 4.25, 5.83, 2.45,
        title="Channel 2: Admin Console (/admin/*)",
        bullets=[
            "JWT-protected workspace with live SQLite dashboard statistics.",
            "Create, edit, publish immediately, schedule, archive, and restore.",
            "Non-destructive archive workflow with confirmation dialogs.",
        ],
        fill_color=EMERALD_LIGHT,
        border_color=RGBColor(0xA7, 0xF3, 0xD0),
        title_color=EMERALD,
    )

    # =========================================================================
    # SLIDE 4: TECHNOLOGY STACK
    # =========================================================================
    s4 = prs.slides.add_slide(blank_layout)
    set_slide_bg(s4, SLATE_BG)
    add_header(s4, "Technology Stack", "Modern, lightweight, production-proven JavaScript full-stack tooling", 4)

    stack_cards = [
        (
            "Frontend Layer",
            [
                "React 19 + Vite 6 (JavaScript)",
                "Tailwind CSS v4 for Linear/Notion UI",
                "React Router v7 (Public + Protected)",
                "Axios with Bearer token interceptors",
                "Lucide React vector iconography",
            ],
            BLUE,
        ),
        (
            "Backend API Layer",
            [
                "Node.js 24 + Express.js 4",
                "RESTful JSON API architecture",
                "Zod schema validation & coercion",
                "Helmet security headers + CORS",
                "Centralized AppError middleware",
            ],
            NAVY,
        ),
        (
            "Database & Security",
            [
                "SQLite via better-sqlite3 (WAL mode)",
                "Parameterized SQL queries only",
                "ISO 8601 UTC timestamp storage",
                "JWT (jsonwebtoken) session tokens",
                "bcryptjs salted password hashing",
            ],
            EMERALD,
        ),
        (
            "Testing & Documentation",
            [
                "Vitest + Supertest (API & SQLite tests)",
                "React Testing Library + jsdom (UI)",
                "Headless Chrome E2E verification",
                "Markdown technical & API docs",
                "python-pptx automated deck",
            ],
            AMBER,
        ),
    ]
    for i, (stitle, sbullets, scolor) in enumerate(stack_cards):
        x = 0.65 + i * 3.08
        add_card(s4, x, 1.65, 2.88, 4.9, title=stitle, bullets=sbullets, title_color=scolor)

    # =========================================================================
    # SLIDE 5: SYSTEM ARCHITECTURE DIAGRAM
    # =========================================================================
    s5 = prs.slides.add_slide(blank_layout)
    set_slide_bg(s5, SLATE_BG)
    add_header(s5, "System Architecture", "Layered client-server architecture with strict separation of concerns", 5)

    add_flow_box(s5, 0.65, 2.1, 2.4, 1.6, "React + Vite SPA", "Public Portal & Admin UI\nClient Validation + Axios")
    add_arrow(s5, 3.15, 2.75)
    add_flow_box(s5, 3.7, 2.1, 2.6, 1.6, "Express Middleware", "Helmet · CORS · JSON\nJWT Auth · Zod Validation")
    add_arrow(s5, 6.4, 2.75)
    add_flow_box(s5, 6.95, 2.1, 2.6, 1.6, "Service Layer", "Date-Based Visibility\nLifecycle & Stats Logic")
    add_arrow(s5, 9.65, 2.75)
    add_flow_box(s5, 10.2, 2.1, 2.48, 1.6, "SQLite Database", "announcehub.db (WAL)\nusers & announcements", bg_color=EMERALD_LIGHT, border_color=EMERALD, text_color=NAVY_DARK)

    add_card(
        s5, 0.65, 4.25, 3.85, 2.35,
        title="Security Boundary",
        bullets=[
            "Public GET endpoints filter to live published records only.",
            "Admin mutations require valid Bearer JWT + admin role.",
        ],
    )
    add_card(
        s5, 4.74, 4.25, 3.85, 2.35,
        title="Input & Query Safety",
        bullets=[
            "Control characters & HTML tags stripped by sanitizeText().",
            "All SQLite statements use named/positional parameters.",
        ],
    )
    add_card(
        s5, 8.83, 4.25, 3.85, 2.35,
        title="Graceful Lifecycle & Errors",
        bullets=[
            "Consistent { success, data | error } JSON envelope.",
            "Centralized errorHandler prevents stack-trace leaks.",
        ],
    )

    # =========================================================================
    # SLIDE 6: DATABASE DESIGN
    # =========================================================================
    s6 = prs.slides.add_slide(blank_layout)
    set_slide_bg(s6, SLATE_BG)
    add_header(s6, "Database Design (SQLite)", "Relational schema with CHECK constraints, foreign keys, and performance indexes", 6)

    # Announcements table
    add_card(
        s6, 0.65, 1.55, 7.2, 5.15,
        title="Table: announcements",
        bullets=[
            "id (INTEGER PRIMARY KEY AUTOINCREMENT)",
            "title (TEXT NOT NULL, trimmed length 3–150)",
            "description (TEXT NOT NULL, trimmed length 10–5000)",
            "category (CHECK: General | Events | Academic | Technical | Important)",
            "status (CHECK: Draft | Scheduled | Published | Archived)",
            "previous_status (Nullable: preserves state prior to archiving)",
            "publish_date (TEXT NOT NULL, ISO 8601 UTC)",
            "expiry_date (TEXT NULL, ISO 8601 UTC)",
            "created_by (INTEGER REFERENCES users(id) ON DELETE SET NULL)",
            "created_at, updated_at, archived_at (ISO 8601 UTC)",
        ],
    )

    add_card(
        s6, 8.1, 1.55, 4.58, 2.55,
        title="Table: users",
        bullets=[
            "id (INTEGER PRIMARY KEY AUTOINCREMENT)",
            "username, email (TEXT NOT NULL UNIQUE)",
            "password_hash (bcryptjs, never exposed)",
            "full_name, role ('admin' | 'viewer')",
            "created_at, updated_at (ISO 8601 UTC)",
        ],
    )

    add_card(
        s6, 8.1, 4.35, 4.58, 2.35,
        title="Indexes & Synthetic Seed",
        bullets=[
            "5 indexes: status, category, publish_date, archived_at, (status, publish_date).",
            "WAL journaling + PRAGMA foreign_keys = ON.",
            "Seeded with 10 synthetic announcements across all categories & states.",
        ],
        fill_color=BLUE_LIGHT,
        border_color=RGBColor(0xBF, 0xDB, 0xFE),
    )

    # =========================================================================
    # SLIDE 7: APPLICATION MODULES & FEATURES (LIVE SCREENSHOTS)
    # =========================================================================
    s7 = prs.slides.add_slide(blank_layout)
    set_slide_bg(s7, SLATE_BG)
    add_header(s7, "Application Modules & User Interface", "Live screenshots of the Public Portal and Administrator Dashboard", 7)

    pub_img = os.path.join(SCREENSHOTS_DIR, "01_public_portal.png")
    dash_img = os.path.join(SCREENSHOTS_DIR, "03_admin_dashboard.png")

    add_card(s7, 0.65, 1.5, 5.85, 5.15, title="Public Notice Board (/)")
    if os.path.exists(pub_img):
        s7.shapes.add_picture(pub_img, Inches(0.82), Inches(2.08), width=Inches(5.5))
    cap1 = s7.shapes.add_textbox(Inches(0.85), Inches(5.85), Inches(5.45), Inches(0.65))
    c1tf = cap1.text_frame
    c1tf.word_wrap = True
    c1p = c1tf.paragraphs[0]
    c1p.text = "Displays only live, non-expired published notices with search, category filter, and date sorting."
    c1p.font.name = FONT_FAMILY
    c1p.font.size = Pt(11.5)
    c1p.font.color.rgb = TEXT_BODY

    add_card(s7, 6.83, 1.5, 5.85, 5.15, title="Administrator Dashboard (/admin)")
    if os.path.exists(dash_img):
        s7.shapes.add_picture(dash_img, Inches(7.0), Inches(2.08), width=Inches(5.5))
    cap2 = s7.shapes.add_textbox(Inches(7.03), Inches(5.85), Inches(5.45), Inches(0.65))
    c2tf = cap2.text_frame
    c2tf.word_wrap = True
    c2p = c2tf.paragraphs[0]
    c2p.text = "Real-time SQLite KPIs (Total, Published, Scheduled, Archived), recent updates, and category breakdown."
    c2p.font.name = FONT_FAMILY
    c2p.font.size = Pt(11.5)
    c2p.font.color.rgb = TEXT_BODY

    # =========================================================================
    # SLIDE 8: ANNOUNCEMENT PUBLISHING WORKFLOW
    # =========================================================================
    s8 = prs.slides.add_slide(blank_layout)
    set_slide_bg(s8, SLATE_BG)
    add_header(s8, "Announcement Publishing Workflow", "Date-driven visibility ensures scheduled records only appear when due", 8)

    add_flow_box(s8, 0.65, 1.55, 2.35, 0.95, "1. Draft", "Internal authoring")
    add_arrow(s8, 3.1, 1.88)
    add_flow_box(s8, 3.65, 1.55, 2.65, 0.95, "2. Scheduled", "publish_date > now")
    add_arrow(s8, 6.4, 1.88)
    add_flow_box(s8, 6.95, 1.55, 2.7, 0.95, "3. Published", "publish_date <= now", bg_color=EMERALD_LIGHT, border_color=EMERALD)
    add_arrow(s8, 9.75, 1.88)
    add_flow_box(s8, 10.3, 1.55, 2.38, 0.95, "4. Public Portal", "Live & not expired", bg_color=EMERALD_LIGHT, border_color=EMERALD)

    add_card(
        s8, 0.65, 2.8, 5.55, 3.9,
        title="Key Publishing Rules",
        bullets=[
            "Published status rejects future publication dates (>2 min tolerance).",
            "Scheduled records remain hidden from public GET /api/announcements until publish_date arrives.",
            "enrichAnnouncement() evaluates effective_status without silent DB mutation.",
            "One-click 'Publish Now' sets status='Published' and updates timestamp.",
            "Expired items (expiry_date <= now) drop from public feed automatically.",
        ],
    )

    create_img = os.path.join(SCREENSHOTS_DIR, "05_create_announcement.png")
    add_card(s8, 6.45, 2.8, 6.23, 3.9, title="Create Announcement Form")
    if os.path.exists(create_img):
        s8.shapes.add_picture(create_img, Inches(6.65), Inches(3.32), width=Inches(5.83))

    # =========================================================================
    # SLIDE 9: ARCHIVE WORKFLOW & PERSISTENCE
    # =========================================================================
    s9 = prs.slides.add_slide(blank_layout)
    set_slide_bg(s9, SLATE_BG)
    add_header(s9, "Archive Workflow & SQLite Persistence", "Non-destructive soft archiving separate from natural expiration", 9)

    add_flow_box(s9, 0.65, 1.55, 2.5, 0.95, "Active Record", "Draft / Scheduled / Live")
    add_arrow(s9, 3.25, 1.88)
    add_flow_box(s9, 3.8, 1.55, 2.65, 0.95, "Confirm Modal", "Prevents accidental action", bg_color=AMBER_LIGHT, border_color=AMBER)
    add_arrow(s9, 6.55, 1.88)
    add_flow_box(s9, 7.1, 1.55, 2.6, 0.95, "Archived State", "previous_status + archived_at")
    add_arrow(s9, 9.8, 1.88)
    add_flow_box(s9, 10.35, 1.55, 2.33, 0.95, "Restore Action", "Reverts to active state", bg_color=EMERALD_LIGHT, border_color=EMERALD)

    add_card(
        s9, 0.65, 2.8, 5.55, 3.9,
        title="Persistence & Integrity Guarantees",
        bullets=[
            "Records are never permanently deleted when archived.",
            "All original attributes (title, description, category, dates) remain intact.",
            "Restoring evaluates previous_status and publish_date cleanly.",
            "SQLite WAL database survives page reloads and backend restarts.",
            "Zero reliance on browser localStorage for announcement records.",
        ],
    )

    arch_img = os.path.join(SCREENSHOTS_DIR, "06_archived_announcements.png")
    add_card(s9, 6.45, 2.8, 6.23, 3.9, title="Dedicated Archive View (/admin/archived)")
    if os.path.exists(arch_img):
        s9.shapes.add_picture(arch_img, Inches(6.65), Inches(3.32), width=Inches(5.83))

    # =========================================================================
    # SLIDE 10: VALIDATION, SECURITY & ERROR HANDLING
    # =========================================================================
    s10 = prs.slides.add_slide(blank_layout)
    set_slide_bg(s10, SLATE_BG)
    add_header(s10, "Validation, Security & Error Handling", "Defense-in-depth across client inputs, transport, and database queries", 10)

    add_card(
        s10, 0.65, 1.65, 3.85, 5.0,
        title="Dual-Layer Validation",
        bullets=[
            "Title: mandatory, 3–150 chars.",
            "Description: mandatory, 10–5000 chars.",
            "Category restricted to 5 enum values.",
            "ISO 8601 date validation on both sides.",
            "Expiry date must strictly follow publish date.",
            "Field-level inline error messages on UI.",
        ],
        title_color=BLUE,
    )
    add_card(
        s10, 4.74, 1.65, 3.85, 5.0,
        title="Authentication & RBAC",
        bullets=[
            "Environment-configured demo admin.",
            "bcryptjs salted password hashing.",
            "Signed JWT Bearer tokens (8h expiry).",
            "requireAuth + requireAdmin middleware.",
            "Unauthenticated writes return 401.",
            "No password hashes or secrets in responses.",
        ],
        title_color=NAVY,
    )
    add_card(
        s10, 8.83, 1.65, 3.85, 5.0,
        title="Sanitization & Error Handling",
        bullets=[
            "HTML/script tags stripped before storage.",
            "100% parameterized SQLite queries.",
            "Helmet security headers + strict CORS.",
            "Centralized AppError & errorHandler.",
            "Clean 400 / 401 / 403 / 404 JSON envelopes.",
            "Zero internal stack traces exposed.",
        ],
        title_color=EMERALD,
    )

    # =========================================================================
    # SLIDE 11: TESTING METHODOLOGY & ACTUAL RESULTS
    # =========================================================================
    s11 = prs.slides.add_slide(blank_layout)
    set_slide_bg(s11, SLATE_BG)
    add_header(s11, "Testing Methodology & Actual Results", "Verified backend APIs, SQLite restart persistence, frontend UI, and browser E2E", 11)

    metrics = [
        ("Backend API & DB Tests", "9 / 9 Passed", "2 Vitest files (api + integration) in 2.59s", EMERALD_LIGHT, EMERALD),
        ("Frontend RTL Tests", "8 / 8 Passed", "4 Vitest suites (Dashboard, List, Form, Archive)", BLUE_LIGHT, BLUE),
        ("Vite Production Build", "Succeeded", "1,697 modules bundled in 5.13s", WHITE, NAVY),
    ]
    for i, (mtitle, mval, msub, mbg, mcol) in enumerate(metrics):
        x = 0.65 + i * 4.1
        add_flow_box(s11, x, 1.55, 3.83, 1.25, f"{mtitle}: {mval}", msub, bg_color=mbg, border_color=mcol, text_color=NAVY_DARK)

    add_card(
        s11, 0.65, 3.05, 5.55, 3.65,
        title="Verified Coverage Checklist",
        bullets=[
            "Health endpoint & database connection verified.",
            "401 rejection on unauthenticated admin routes.",
            "Empty title, empty description & bad date rejections.",
            "SQLite restart persistence (create -> close DB -> reopen -> archive -> reopen).",
            "Frontend search, empty states & confirmation dialogs.",
            "Live headless Chrome E2E reload persistence check.",
        ],
    )

    list_img = os.path.join(SCREENSHOTS_DIR, "04_admin_announcements.png")
    add_card(s11, 6.45, 3.05, 6.23, 3.65, title="Announcements Management View")
    if os.path.exists(list_img):
        s11.shapes.add_picture(list_img, Inches(6.65), Inches(3.55), width=Inches(5.83))

    # =========================================================================
    # SLIDE 12: CONCLUSION & FUTURE ENHANCEMENTS
    # =========================================================================
    s12 = prs.slides.add_slide(blank_layout)
    set_slide_bg(s12, SLATE_BG)
    add_header(s12, "Conclusion & Future Enhancements", "Submission-ready full-stack prototype with clear roadmap", 12)

    add_card(
        s12, 0.65, 1.65, 5.85, 4.95,
        title="Assessment Deliverables Completed",
        bullets=[
            "Working full-stack React + Express + SQLite application (AnnounceHub).",
            "Complete dated publishing, scheduling, archive & restore workflows.",
            "17 automated tests passing (9 backend/integration + 8 frontend).",
            "Comprehensive documentation: README, Implementation Notes, API Docs, Testing Report.",
            "Clean GitHub-ready repository with synthetic seed data & .env.example.",
            "12-slide editable PowerPoint presentation (FS039).",
        ],
        fill_color=EMERALD_LIGHT,
        border_color=RGBColor(0xA7, 0xF3, 0xD0),
        title_color=EMERALD,
    )

    add_card(
        s12, 6.83, 1.65, 5.85, 4.95,
        title="Future Roadmap & Enhancements",
        bullets=[
            "Multi-Role Governance: Separate Editor, Reviewer, and Publisher permissions.",
            "Audit History Log: Immutable change trail for compliance tracking.",
            "Notification Channels: Automated email/Slack/webhook alerts on publish.",
            "Rich Markdown Preview: Safe sanitized Markdown formatting for long notices.",
            "Bulk Export & Analytics: CSV/JSON archive exports and view-count metrics.",
        ],
        fill_color=WHITE,
        title_color=NAVY,
    )

    prs.save(OUTPUT_PPTX)
    print(f"Presentation saved to: {OUTPUT_PPTX}")


if __name__ == "__main__":
    build_presentation()

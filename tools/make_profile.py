"""Draws every section of the profile README as neo-brutalist printed objects.

Paper faces, 4-6 px ink rims, hard ink blocks behind (never a soft shadow), flat colour, mono labels.
Colour = one meaning (the portfolio's signal key): yellow podium, cyan qualifier, orange academic, pink leadership,
lilac AI, mint live, ink industry, blue a link. Grounds (lilac / lime / yellow / cream) are decoration only.
Every word is one the portfolio site already prints.

Run:  python -I tools/make_profile.py      (writes ../assets/*)
"""

from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

OUT = Path(__file__).resolve().parent.parent / "assets"
OUT.mkdir(parents=True, exist_ok=True)

INK = "#0A0A0A"
PAPER = "#FFFFFF"
CREAM = "#FFF7E0"
DEEP = "#F4EEDC"
G_LILAC = "#C9BCFF"
G_LIME = "#D4FF3A"
G_YELLOW = "#FFE45C"
YELLOW = "#FFC700"
CYAN = "#00E5FF"
ORANGE = "#FF9F1C"
PINK = "#FF9ECF"
LILAC = "#B8A4FF"
MINT = "#3DDC97"
BLUE = "#2B4BFF"
MUTED = "#4A4A4A"

SIG = {
    "podium": (YELLOW, INK, "PODIUM"),
    "qualifier": (CYAN, INK, "QUALIFIER"),
    "academic": (ORANGE, INK, "ACADEMIC"),
    "leadership": (PINK, INK, "LEADERSHIP"),
    "ai": (LILAC, INK, "AI"),
    "live": (MINT, INK, "LIVE"),
    "industry": (INK, PAPER, "INDUSTRY"),
}

F = Path("C:/Windows/Fonts")
DISPLAY = str(F / "ariblk.ttf")
MONO_B = str(F / "consolab.ttf")
SANS_B = str(F / "segoeuib.ttf")
SANS = str(F / "segoeui.ttf")

_cache = {}


def font(path, size):
    key = (path, size)
    if key not in _cache:
        _cache[key] = ImageFont.truetype(path, size)
    return _cache[key]


def wrap(d, text, fnt, width):
    lines, cur = [], ""
    for word in text.split():
        trial = f"{cur} {word}".strip()
        if cur and d.textlength(trial, font=fnt) > width:
            lines.append(cur)
            cur = word
        else:
            cur = trial
    return lines + [cur]


def block(d, box, face, edge=INK, depth=10, width=5, shadow=INK):
    x0, y0, x1, y1 = box
    if depth:
        d.rectangle((x0 + depth, y0 + depth, x1 + depth, y1 + depth), fill=shadow)
    d.rectangle(box, fill=face, outline=edge, width=width)


def chip(d, xy, text, fnt, face, fg=INK, pad=(14, 9), depth=5, width=4):
    x, y = xy
    l, _, r, _ = d.textbbox((0, 0), text, font=fnt)
    _, t, _, b = d.textbbox((0, 0), "Hgjy|", font=fnt)  # one line height for every chip of a size
    w, h = r - l + pad[0] * 2, b - t + pad[1] * 2
    block(d, (x, y, x + w, y + h), face, depth=depth, width=width)
    d.text((x + pad[0] - l, y + pad[1] - t), text, font=fnt, fill=fg)
    return x + w, y + h


def chip_size(d, text, fnt, pad=(14, 9)):
    l, _, r, _ = d.textbbox((0, 0), text, font=fnt)
    _, t, _, b = d.textbbox((0, 0), "Hgjy|", font=fnt)
    return r - l + pad[0] * 2, b - t + pad[1] * 2


def extruded(d, xy, text, fnt, face=PAPER, depth=6, edge=INK, stroke=3):
    x, y = xy
    for k in range(depth, 0, -1):
        d.text((x + k, y + k), text, font=fnt, fill=edge)
    d.text((x, y), text, font=fnt, fill=face, stroke_width=stroke, stroke_fill=edge)


def fit(d, text, path, size, width, floor=18):
    while size > floor and d.textlength(text, font=font(path, size)) > width:
        size -= 2
    return font(path, size)


def arrow(d, x, y, s, color, w=5):
    """A hard diagonal 'opens' arrow, drawn (no font glyph needed)."""
    d.line((x, y + s, x + s, y), fill=color, width=w)
    d.line((x + s * 0.3, y, x + s + 1, y), fill=color, width=w)
    d.line((x + s, y - 1, x + s, y + s * 0.7), fill=color, width=w)


def link_key(d, x1, y1, label, face, fg):
    """A link key anchored at its bottom-right corner: label + arrow on a square key with a hard block."""
    f = font(MONO_B, 24)
    tw = d.textlength(label, font=f)
    w, h = tw + 30 + 40, 52
    x0, y0 = x1 - w, y1 - h
    block(d, (x0, y0, x1, y1), face, depth=6, width=4)
    d.text((x0 + 16, y0 + 12), label, font=f, fill=fg)
    arrow(d, x1 - 38, y0 + 14, 22, fg, w=5)


def save(im, name):
    im.save(OUT / name, optimize=True)
    return name


# ---------------------------------------------------------------- section heads (folder tabs)


def section_head(num, title, kicker, ground):
    w, h = 1280, 150
    im = Image.new("RGB", (w, h), ground)
    d = ImageDraw.Draw(im)
    # folder tab: an ink number tab, then the paper title tab, sitting on a long ink rule
    d.rectangle((0, h - 22, w, h), fill=INK)
    block(d, (28, 26, 152, h - 22), INK, depth=0, width=5)
    extruded(d, (46, 40), num, font(DISPLAY, 54), face=ground, depth=0, stroke=0)
    tf = font(DISPLAY, 60)
    tw = d.textlength(title, font=tf)
    block(d, (152, 26, 152 + tw + 64, h - 22), PAPER, depth=0, width=5)
    extruded(d, (182, 36), title, tf, depth=6)
    kf = font(MONO_B, 22)
    kw = d.textlength(kicker, font=kf)
    d.text((w - 36 - kw, 58), kicker, font=kf, fill=INK)
    return im


# ---------------------------------------------------------------- now / intro


def now_card():
    w, h = 1280, 380
    im = Image.new("RGB", (w, h), G_LIME)
    d = ImageDraw.Draw(im)
    block(d, (28, 26, w - 44, h - 42), PAPER, depth=14, width=6)
    d.rectangle((34, 32, w - 50, 72), fill=INK)
    d.text((54, 38), "STATUS  //  NOW", font=font(MONO_B, 24), fill=PAPER)
    for i in range(3):
        x = w - 140 + i * 26
        d.rectangle((x, 44, x + 14, 58), fill=PAPER)
    hf = font(DISPLAY, 40)
    head = "I BUILD FULL-STACK SYSTEMS AND GOVERNED AI AGENTS, THEN SHIP THEM ON A HACKATHON CLOCK."
    y = 96
    for line in wrap(d, head, hf, 1130):
        extruded(d, (62, y), line, hf, depth=4, stroke=2)
        y += 56
    y += 16
    # INDUSTRY = ink key with paper words; ACADEMIC = orange
    x, _ = chip(d, (62, y), "NOW", font(MONO_B, 22), MINT, depth=5)
    chip(d, (x + 14, y), "PART-TIME SOFTWARE ENGINEER, OPERATIONS AND AUTOMATION @ SAPU", font(MONO_B, 22), INK, fg=PAPER)
    return im


# ---------------------------------------------------------------- projects

PROJECTS = [
    dict(n="01", t="ZEROLAG", s="Governed AI Workforce & Autonomous Sales Pipeline", sig="podium",
         b="2nd Place Winner · Supervity Asia Hackathon 2026", r="Co-engineer, Team LEARNERS",
         tags=["FastAPI", "LangGraph", "PostgreSQL", "Python"], k=("PORTFOLIO", BLUE, PAPER)),
    dict(n="02", t="PROOFPAY", s="Delivery-linked B2B Escrow & Settlement Platform", sig="podium",
         b="2nd Runner Up (Sui) & Top 6 (Gonka AI) · MUBA 2026", r="Team Chain Reaction",
         tags=["Sui Move", "Next.js", "TypeScript", "Gonka Router"], k=("LIVE", MINT, INK)),
    dict(n="03", t="MONSUN BRIDGE", s="The monsoon is predictable. Now, so is the plan.", sig="podium",
         b="Top 5 Finalist & Consolation Prize · DOSM Datathon 2026", r="Dashboard and Product Lead, Team DATAVENGERS",
         tags=["Python", "Scikit-Learn", "SciPy", "Power BI"], k=("LIVE", MINT, INK)),
    dict(n="04", t="BILAHUJAN", s="Decentralised Swarm Intelligence for Flood First Response", sig="qualifier",
         b="V HACK 2026 QUALIFIER", r="Lead Software Engineer & AI Integrator",
         tags=["React", "TypeScript", "Gemini 2.5 Flash", "MCP Architecture"], k=("LIVE", MINT, INK)),
    dict(n="05", t="CATFISH DETECTOR AI", s="Detecting Deception Through Mathematical Behavioral Intelligence",
         sig="academic", b="WIA1006 Machine Learning", r="Universiti Malaya",
         tags=["Python", "Scikit-Learn", "SHAP", "SMOTE"], k=("REPO", BLUE, PAPER)),
    dict(n="06", t="SLOTIFY", s="Multi-Data Structure Architecture & Algorithmic Router", sig="academic",
         b="Java Spring Boot · Data Structures", r="Universiti Malaya",
         tags=["Java 21", "Spring Boot", "Dijkstra", "AVL BST"], k=("REPO", BLUE, PAPER)),
    dict(n="07", t="SENSOR X SENSEI", s="Automated Energy Management & Micro-Grid Telemetry", sig="qualifier",
         b="UM Technothon 2026 Finalist · IoT Energy Grid", r="UM Technothon 2026",
         tags=["ESP32", "C++", "Next.js 15", "MQTT"], k=("REPO", BLUE, PAPER)),
]

CW, CH = 820, 560


def project_card(p):
    im = Image.new("RGB", (CW, CH), G_LILAC)
    d = ImageDraw.Draw(im)
    x0, y0, x1, y1 = 22, 22, CW - 40, CH - 40
    block(d, (x0, y0, x1, y1), PAPER, depth=14, width=6)
    face, fg, label = SIG[p["sig"]]
    # ink bar: project number + its signal key
    d.rectangle((x0 + 6, y0 + 6, x1 - 6, y0 + 58), fill=INK)
    d.text((x0 + 24, y0 + 16), f"PROJECT {p['n']}", font=font(MONO_B, 26), fill=PAPER)
    lw, _ = chip_size(d, label, font(MONO_B, 20), pad=(12, 6))
    d.rectangle((x1 - 22 - lw, y0 + 15, x1 - 22, y0 + 49), fill=face, outline=PAPER, width=3)
    d.text((x1 - 22 - lw + 12, y0 + 19), label, font=font(MONO_B, 20), fill=fg)
    # title, letterpress
    tf = fit(d, p["t"], DISPLAY, 50, x1 - x0 - 70, floor=30)
    extruded(d, (x0 + 30, y0 + 78), p["t"], tf, depth=6)
    y = y0 + 158
    for line in wrap(d, p["s"], font(SANS_B, 28), x1 - x0 - 60)[:2]:
        d.text((x0 + 30, y), line, font=font(SANS_B, 28), fill=INK)
        y += 38
    d.text((x0 + 30, y + 4), p["r"].upper(), font=font(MONO_B, 18), fill=MUTED)
    # the result, on its signal colour
    y = y0 + 300
    bf = font(MONO_B, 22)
    lines = wrap(d, p["b"].upper(), bf, x1 - x0 - 90)
    bh = 18 + 28 * len(lines)
    bw = max(d.textlength(s, font=bf) for s in lines) + 30
    block(d, (x0 + 30, y, x0 + 30 + bw, y + bh), face, depth=6, width=4)
    for i, s in enumerate(lines):
        d.text((x0 + 45, y + 9 + i * 28), s, font=bf, fill=fg)
    # tech keys
    tx, ty = x0 + 30, y1 - 70
    for tag in p["tags"]:
        tw, th = chip_size(d, tag, font(MONO_B, 18), pad=(10, 6))
        if tx + tw > x1 - 190:
            break
        chip(d, (tx, ty), tag, font(MONO_B, 18), DEEP, pad=(10, 6), depth=3, width=3)
        tx += tw + 12
    label, kface, kfg = p["k"]
    link_key(d, x1 - 22, y1 - 22, label, kface, kfg)
    return im


def all_projects_card():
    im = Image.new("RGB", (CW, CH), G_LILAC)
    d = ImageDraw.Draw(im)
    x0, y0, x1, y1 = 22, 22, CW - 40, CH - 40
    block(d, (x0, y0, x1, y1), INK, edge=INK, depth=14, width=6)
    d.text((x0 + 30, y0 + 30), "PROJECTS", font=font(MONO_B, 28), fill=PAPER)
    extruded(d, (x0 + 26, y0 + 92), "07", font(DISPLAY, 190), face=G_LIME, depth=10, edge=PAPER, stroke=0)
    extruded(d, (x0 + 30, y0 + 330), "PROJECTS BUILT", font(DISPLAY, 46), face=PAPER, depth=0, stroke=0)
    d.text((x0 + 32, y0 + 396), "PHOTOS · TECHNICAL FILES · HONOURS", font=font(MONO_B, 20), fill=PAPER)
    link_key(d, x1 - 22, y1 - 22, "PORTFOLIO", G_LIME, INK)
    return im


# ---------------------------------------------------------------- stack

STACK = [
    ("LANGUAGES", None, ["Python", "TypeScript", "Java 21", "C++", "Sui Move"]),
    ("AI / ML", LILAC, ["LangGraph", "Gemini 2.5 Flash", "MCP Architecture", "Scikit-Learn", "SHAP", "SMOTE", "Gonka Router"]),
    ("BACKEND", None, ["FastAPI", "Spring Boot", "Flask", "PostgreSQL", "Firebase RTDB", "HubSpot API"]),
    ("FRONTEND", None, ["React", "Next.js 15", "Tailwind CSS", "Power BI", "Google Maps"]),
    ("IOT", None, ["ESP32", "MQTT"]),
]


def stack_board():
    w = 1280
    probe = ImageDraw.Draw(Image.new("RGB", (1, 1)))
    kf = font(MONO_B, 24)
    # lay out first to know the height
    rows, y = [], 40
    for label, face, keys in STACK:
        x, line = 300, []
        placed = []
        for k in keys:
            kw, kh = chip_size(probe, k, kf, pad=(16, 11))
            if x + kw > w - 70:
                y += kh + 22
                x = 300
            placed.append((x, y, k))
            x += kw + 18
        rows.append((label, face, placed, y))
        y += 74
    h = y + 40
    im = Image.new("RGB", (w, h), G_YELLOW)
    d = ImageDraw.Draw(im)
    block(d, (28, 16, w - 44, h - 30), PAPER, depth=14, width=6)
    top = 40
    for label, face, placed, _ in rows:
        ry = placed[0][1]
        chip(d, (60, ry), label, font(MONO_B, 22), INK, fg=PAPER, pad=(14, 12), depth=0)
        for x, yy, k in placed:
            chip(d, (x, yy), k, kf, face or PAPER, pad=(16, 11), depth=5)
    return im


# ---------------------------------------------------------------- experience

EXPERIENCE = [
    ("Part-Time Software Engineer, Operations and Automation", "SAPU", "PRESENT", "industry"),
    ("Finance Lead & Executive Treasurer", "Persatuan Komputer Universiti Malaya (PEKOM)", "2025 - PRESENT", "leadership"),
    ("Assistant Finance Executive & Intern", "KRAIBURG TPE Technology (M) Sdn Bhd",
     "MAR 2024 - JUN 2024 · JUN 2025 - SEP 2025", "industry"),
    ("Assistant Head of Subject (Computer Science)", "KMNS PAL Leader Club", "2024", "leadership"),
]
TREASURER = ["MYTECH Career Fair 2026", "UM Alphathon 2025", "PEKOM CodeFest 2025", "Mental Health Week & Share Your Love"]


def experience_board():
    w, rh = 1280, 178
    h = 40 + len(EXPERIENCE) * (rh + 26) + 150
    im = Image.new("RGB", (w, h), G_LILAC)
    d = ImageDraw.Draw(im)
    y = 30
    for i, (role, org, period, sig) in enumerate(EXPERIENCE):
        face, fg, label = SIG[sig]
        block(d, (28, y, w - 44, y + rh), PAPER, depth=12, width=5)
        # the number tab
        d.rectangle((28, y, 128, y + rh), fill=INK)
        extruded(d, (44, y + 38), f"0{i + 1}", font(DISPLAY, 50), face=PAPER, depth=0, stroke=0)
        # signal strip down the tab's edge
        d.rectangle((128, y, 146, y + rh), fill=face, outline=INK, width=4)
        rf = fit(d, role.upper(), DISPLAY, 30, w - 44 - 180 - 40, floor=20)
        d.text((176, y + 24), role.upper(), font=rf, fill=INK)
        d.text((176, y + 68), org, font=font(SANS_B, 26), fill=INK)
        px, _ = chip(d, (176, y + 120), period, font(MONO_B, 18), DEEP, pad=(10, 5), depth=0, width=3)
        lw, _ = chip_size(d, label, font(MONO_B, 18), pad=(10, 5))
        chip(d, (w - 70 - lw, y + 120), label, font(MONO_B, 18), face, fg=fg, pad=(10, 5), depth=3, width=3)
        y += rh + 26
    # treasurer tickets (leadership)
    d.text((40, y + 6), "AS PEKOM TREASURER", font=font(MONO_B, 22), fill=INK)
    x, ty = 40, y + 44
    for t in TREASURER:
        tw, th = chip_size(d, t.upper(), font(MONO_B, 18), pad=(12, 9))
        if x + tw > w - 60:
            x, ty = 40, ty + th + 18
        chip(d, (x, ty), t.upper(), font(MONO_B, 18), PINK, pad=(12, 9), depth=5)
        x += tw + 16
    return im.crop((0, 0, w, ty + 60))


# ---------------------------------------------------------------- honours (medal wall)

HONOURS = [
    ("2nd", "2nd Place Winner - Sales Intelligence", "Supervity AutoPilot Asia Hackathon 2026", "August 2026", "podium"),
    ("3rd", "2nd Runner Up (Payments & Stablecoins)", "MUBA Blockchain Hackathon 2026", "2026", "podium"),
    ("#1", "1st Place (Public Choice Award)", "UM Game Jam 2026 (PEKOM)", "April 2026", "podium"),
    ("Top 5", "Top 5 Finalist & Consolation Prize (Hadiah Sagu Hati)", "DOSM Datathon 2026", "October 2026", "podium"),
    ("1st", "Champion - Smart Water Utilities Track", "Water Nexus Symposium 2026", "2026", "podium"),
    ("4th", "4th Place - Agentic AI Challenge", "Festival IDEA 2026", "2026", "podium"),
    ("Prize", "Consolation Prize - Innovation & Technopreneurship", "UMSprouts 9.0", "2026", "podium"),
    ("Top 15", "Top 15 Finalist (Innovation Track)", "UM Technothon 2026", "May 2026", "qualifier"),
    ("Qual", "Case Study 3: First Responder of the Future", "Varsity Hackathon (V Hack) 2026", "2026", "qualifier"),
    ("4.00", "Dean's Honours List (4.00 CGPA)", "Faculty of Computer Science & IT, Universiti Malaya", "2025 - 2026", "academic"),
    ("4.00", "Academic Excellence Award (4.00 CGPA)", "Kolej Matrikulasi Negeri Sembilan", "2024", "academic"),
    ("Gold", "Gold Medalist (Emas)", "Hari Inovasi PPAL 4.0 (Kebangsaan)", "2024", "podium"),
    ("Gold", "Gold Medalist (Emas)", "Chemcreative-Innovation (Digital Learning)", "2024", "podium"),
    ("Silver", "Silver Medalist (Perak)", "Simposium Peer Assisted Learning (PAL) KPM", "2024", "podium"),
]


def honours_wall():
    cols, tw, th, gap = 3, 384, 272, 26
    w = 1280
    rows = -(-(len(HONOURS) + 1) // cols)
    h = 30 + rows * (th + gap) + 20
    im = Image.new("RGB", (w, h), CREAM)
    d = ImageDraw.Draw(im)
    for i, (big, title, by, when, sig) in enumerate(HONOURS):
        c, r = i % cols, i // cols
        x, y = 30 + c * (tw + gap), 26 + r * (th + gap)
        face, fg, label = SIG[sig]
        block(d, (x, y, x + tw, y + th), PAPER, depth=10, width=5)
        # the figure, on its signal colour
        d.rectangle((x + 5, y + 5, x + tw - 5, y + 104), fill=face)
        d.line((x + 5, y + 104, x + tw - 5, y + 104), fill=INK, width=5)
        extruded(d, (x + 22, y + 16), big.upper(), font(DISPLAY, 58), depth=6)
        d.text((x + tw - 22 - d.textlength(label, font=font(MONO_B, 16)), y + 18), label,
               font=font(MONO_B, 16), fill=fg)
        yy = y + 120
        for line in wrap(d, title.upper(), font(MONO_B, 21), tw - 40)[:3]:
            d.text((x + 20, yy), line, font=font(MONO_B, 21), fill=INK)
            yy += 26
        yy += 6
        for line in wrap(d, by, font(SANS, 19), tw - 40)[:2]:
            d.text((x + 20, yy), line, font=font(SANS, 19), fill=MUTED)
            yy += 24
        chip(d, (x + 20, y + th - 46), when.upper(), font(MONO_B, 16), INK, fg=PAPER, pad=(10, 6), depth=0, width=2)
    # the last tile: the signal key, so every colour reads
    i = len(HONOURS)
    c, r = i % cols, i // cols
    x, y = 30 + c * (tw + gap), 26 + r * (th + gap)
    block(d, (x, y, x + tw, y + th), INK, depth=10, width=5)
    d.text((x + 22, y + 20), "SIGNAL KEY", font=font(MONO_B, 24), fill=PAPER)
    for j, (sig, meaning) in enumerate(
        [("podium", "Placement or award won"), ("qualifier", "Finalist or qualifier"),
         ("academic", "Coursework, grades, university"), ("leadership", "Roles, mentoring, community"),
         ("live", "Shipped, deployed, live")]):
        face, _, label = SIG[sig]
        yy = y + 66 + j * 44
        d.rectangle((x + 22, yy, x + 46, yy + 24), fill=face, outline=PAPER, width=3)
        d.text((x + 58, yy - 1), label, font=font(MONO_B, 18), fill=PAPER)
        d.text((x + 58, yy + 19), meaning, font=font(SANS, 15), fill="#CFCFCF")
    return im


# ---------------------------------------------------------------- contact keys


def contact_key(label, face, fg):
    w, h = 420, 130
    im = Image.new("RGB", (w, h), (255, 255, 255, 0))
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    block(d, (8, 8, w - 22, h - 22), face, depth=12, width=5)
    f = fit(d, label, DISPLAY, 38, w - 120, floor=24)
    d.text((34, 34), label, font=f, fill=fg)
    arrow(d, w - 82, 40, 30, fg, w=7)
    return im


if __name__ == "__main__":
    names = [
        save(now_card(), "now.png"),
        save(section_head("01", "PROJECTS", "07 PROJECTS BUILT", G_LILAC), "head-projects.png"),
        save(section_head("02", "STACK", "TOOLS IN THOSE BUILDS", G_YELLOW), "head-stack.png"),
        save(section_head("03", "EXPERIENCE", "03 FINANCE & LEAD ROLES", G_LILAC), "head-experience.png"),
        save(section_head("04", "HONOURS", "07 PODIUMS IN 2026", CREAM), "head-honours.png"),
        save(section_head("05", "CONTACT", "OPEN TO 2027 INTERNSHIPS", G_LIME), "head-contact.png"),
        save(stack_board(), "stack.png"),
        save(experience_board(), "experience.png"),
        save(honours_wall(), "honours.png"),
        save(all_projects_card(), "project-all.png"),
    ]
    for p in PROJECTS:
        names.append(save(project_card(p), f"project-{p['n']}.png"))
    for label, face, fg, slug in [
        ("PORTFOLIO", G_LIME, INK, "portfolio"),
        ("RESUME", PAPER, INK, "resume"),
        ("LINKEDIN", BLUE, PAPER, "linkedin"),
        ("EMAIL", PAPER, INK, "email"),
    ]:
        names.append(save(contact_key(label, face, fg), f"key-{slug}.png"))
    print("wrote", *names)

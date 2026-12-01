"""Draws the profile banner (light + dark) and the figure-key GIF for github.com/HowardWoon.

Same look as the portfolio site: ink, paper, hard offset blocks, 3 px-scale borders,
one meaning per colour (yellow = podium, orange = academic, pink = leadership, lilac = AI, mint = live). No blur,
glow or gradient. Every word and number is one the portfolio already prints.

Run:  python -I tools/make_assets.py      (writes ../assets/*)
"""

from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

OUT = Path(__file__).resolve().parent.parent / "assets"
OUT.mkdir(parents=True, exist_ok=True)

INK = "#0A0A0A"
PAPER = "#FFFFFF"
CREAM = "#FFF7E0"
DEEP = "#F4EEDC"
LILAC_GROUND = "#C9BCFF"
YELLOW = "#FFC700"
ORANGE = "#FF9F1C"
PINK = "#FF9ECF"
LILAC = "#B8A4FF"
MINT = "#3DDC97"
MUTED = "#565656"

F = Path("C:/Windows/Fonts")
DISPLAY = str(F / "ariblk.ttf")
MONO_B = str(F / "consolab.ttf")

# the four figures, word for word as the portfolio site prints them; a count with no SIGNAL meaning stays paper
FIGS = [
    ("4.00", "CGPA", ORANGE),
    ("07", "PROJECTS BUILT", PAPER),
    ("07", "PODIUMS IN 2026", YELLOW),
    ("03", "FINANCE & LEAD ROLES", PINK),
]
SANS_B = str(F / "segoeuib.ttf")


def font(path, size):
    return ImageFont.truetype(path, size)


def wrap(d, text, fnt, width):
    """Split a label into lines that fit `width` (words are never cut)."""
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
    """A printed object: a hard block behind, the face on top (never a soft shadow)."""
    x0, y0, x1, y1 = box
    d.rectangle((x0 + depth, y0 + depth, x1 + depth, y1 + depth), fill=shadow)
    d.rectangle(box, fill=face, outline=edge, width=width)


def chip(d, xy, text, fnt, face, fg=INK, edge=INK, pad=(14, 8), depth=5):
    x, y = xy
    l, t, r, b = d.textbbox((0, 0), text, font=fnt)
    w, h = r - l + pad[0] * 2, b - t + pad[1] * 2
    block(d, (x, y, x + w, y + h), face, edge=edge, depth=depth, width=4)
    d.text((x + pad[0] - l, y + pad[1] - t), text, font=fnt, fill=fg)
    return x + w, y + h


def extruded(d, xy, text, fnt, face, depth=6, edge=INK):
    """Letterpress type: a stacked zero-blur ink extrusion under a paper face with an ink rim."""
    x, y = xy
    for k in range(depth, 0, -1):
        d.text((x + k, y + k), text, font=fnt, fill=edge)
    d.text((x, y), text, font=fnt, fill=face, stroke_width=3, stroke_fill=edge)


def banner(dark: bool):
    w, h = 1280, 360
    ground = INK if dark else LILAC_GROUND
    shadow = YELLOW if dark else INK
    im = Image.new("RGB", (w, h), ground)
    d = ImageDraw.Draw(im)

    # the plate
    rim = PAPER if dark else INK  # on the ink ground the plate keeps a paper rim, so the bar never melts into it
    block(d, (28, 26, 1232, 314), PAPER, edge=rim, depth=14, width=6, shadow=shadow)
    # label bar (ink), like the site's kicker
    d.rectangle((34, 32, 1226, 70), fill=INK)
    d.text((52, 36), "HOWARD WOON  //  PORTFOLIO  //  ENGINEERING LOG", font=font(MONO_B, 22), fill=PAPER)
    # three square lamps on the bar, drawn as keys (decoration = ink / paper only)
    for i in range(3):
        x = 1150 + i * 24
        d.rectangle((x, 40, x + 14, 54), fill=PAPER, outline=PAPER)

    extruded(d, (58, 92), "HOWARD WOON", font(DISPLAY, 78), PAPER, depth=7)

    x, _ = chip(d, (60, 206), "AI ENGINEER · SOFTWARE ENGINEER", font(MONO_B, 26), INK, fg=PAPER)
    # ACADEMIC = orange; LIVE = mint
    chip(d, (60, 262), "CS (SOFTWARE ENGINEERING) @ UNIVERSITI MALAYA", font(MONO_B, 19), ORANGE, pad=(12, 6), depth=4)
    lx, _ = chip(d, (x + 22, 206), "OPEN TO 2027 INTERNSHIPS", font(MONO_B, 20), MINT, pad=(12, 10), depth=5)

    # right: a stack of four printed figure tags (the portfolio's own Build Sheet figures)
    gx, gy = 866, 92
    for i, (v, lab, sig) in enumerate(FIGS):
        cx = gx + (i % 2) * 178
        cy = gy + (i // 2) * 104
        block(d, (cx, cy, cx + 162, cy + 86), PAPER, depth=7, width=4)
        d.rectangle((cx + 10, cy + 10, cx + 24, cy + 24), fill=sig, outline=INK, width=3)
        for j, line in enumerate(wrap(d, lab, font(MONO_B, 12), 162 - 38)):
            d.text((cx + 30, cy + 9 + j * 14), line, font=font(MONO_B, 12), fill=INK)
        extruded(d, (cx + 12, cy + 38), v, font(DISPLAY, 34), PAPER, depth=4)
    return im


def key_frame(pressed: int):
    """Four mechanical keys; `pressed` is pushed fully into the page (translate = shadow depth, shadow 0)."""
    w, h = 880, 210
    im = Image.new("RGB", (w, h), CREAM)
    d = ImageDraw.Draw(im)
    depth = 10
    for i, (v, lab, sig) in enumerate(FIGS):
        x0 = 24 + i * 210
        y0 = 30
        x1, y1 = x0 + 188, y0 + 140
        down = i == pressed
        off = depth if down else 0
        if not down:
            d.rectangle((x0 + depth, y0 + depth, x1 + depth, y1 + depth), fill=INK)
        d.rectangle((x0 + off, y0 + off, x1 + off, y1 + off), fill=PAPER, outline=INK, width=5)
        # label on an ink chip with its SIGNAL square
        d.rectangle((x0 + off + 12, y0 + off + 12, x1 + off - 12, y0 + off + 44), fill=INK)
        d.rectangle((x0 + off + 20, y0 + off + 20, x0 + off + 36, y0 + off + 36), fill=sig, outline=PAPER, width=2)
        d.text((x0 + off + 42, y0 + off + 21), lab, font=font(MONO_B, 11), fill=PAPER)
        extruded(d, (x0 + off + 18, y0 + off + 58), v, font(DISPLAY, 50), PAPER, depth=5)
    return im


if __name__ == "__main__":
    banner(False).save(OUT / "banner-light.png", optimize=True)
    banner(True).save(OUT / "banner-dark.png", optimize=True)
    # five frames: each key pressed once, then a rest frame; slow (no flashing), loops forever
    frames = [key_frame(i) for i in range(4)] + [key_frame(-1)]
    # an exact palette of the site's tokens (an adaptive one averaged orange into salmon)
    pal = Image.new("P", (1, 1))
    hexes = [INK, PAPER, CREAM, ORANGE, YELLOW, PINK, MINT, LILAC, "#3A3A3A", "#6E6E6E", "#A5A5A5", "#D6D6D6"]
    flat = [int(h[i : i + 2], 16) for h in hexes for i in (1, 3, 5)]
    pal.putpalette(flat + flat[:3] * (256 - len(hexes)))
    frames = [f.quantize(palette=pal, dither=Image.Dither.NONE) for f in frames]
    frames[0].save(
        OUT / "figure-keys.gif",
        save_all=True,
        append_images=frames[1:],
        duration=[520, 520, 520, 520, 1400],
        loop=0,
        optimize=True,
        disposal=1,
    )
    print("wrote", *(p.name for p in sorted(OUT.iterdir())))

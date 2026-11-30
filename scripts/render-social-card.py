from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

OUT = Path("assets/vetero-social-1200x630.png")
OUT.parent.mkdir(parents=True, exist_ok=True)

SCALE = 2
W, H = 1200, 630
im = Image.new("RGB", (W * SCALE, H * SCALE), "#F5F2E9")
draw = ImageDraw.Draw(im)

def s(v):
    return int(round(v * SCALE))

def font(path, size):
    try:
        return ImageFont.truetype(path, s(size))
    except OSError:
        return ImageFont.load_default()

serif = "/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf"
serif_bold = "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"
sans = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
sans_bold = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"

forest = "#354638"
muted = "#5E685B"
sage = "#87947B"
beige = "#DAD3C5"
soft = "#E9E4D9"
line = "#CBC6B9"

# Editorial frame.
draw.line((s(74), s(82), s(1126), s(82)), fill=line, width=s(1))
draw.line((s(74), s(549), s(1126), s(549)), fill=line, width=s(1))

# Left-hand brand and factual product information.
draw.text((s(82), s(118)), "VeteRo", font=font(serif, 88), fill=forest)
draw.text((s(86), s(235)), "Vetekudde med knytband", font=font(serif, 34), fill=forest)
draw.text((s(86), s(315)), "Sydd i Ulricehamn", font=font(sans, 25), fill=muted)
draw.text((s(86), s(377)), "15 × 60 cm", font=font(sans, 26), fill=forest)
draw.text((s(86), s(425)), "249 kr", font=font(sans_bold, 27), fill=forest)

# Small origin label.
pill = (s(82), s(480), s(388), s(522))
draw.rounded_rectangle(pill, radius=s(21), fill="#E2E6DA")
draw.text((s(101), s(489)), "VETERO UF  ·  ULRICEHAMN", font=font(sans_bold, 12), fill=forest)

# Subtle oversized background circle.
draw.ellipse((s(770), s(-155), s(1260), s(335)), fill=soft)

# A simple, explicitly illustrative line drawing of the cushion.
x0, y0, x1, y1 = s(660), s(225), s(1094), s(376)
draw.rounded_rectangle((x0, y0, x1, y1), radius=s(75), fill="#E4DDCE", outline=sage, width=s(4))
draw.rounded_rectangle((s(681), s(242), s(1073), s(359)), radius=s(57), outline="#B7AE9D", width=s(2))

# Tie bands at both short ends.
draw.rounded_rectangle((s(602), s(286), s(679), s(322)), radius=s(18), fill="#AEB79F", outline=forest, width=s(2))
draw.rounded_rectangle((s(1074), s(286), s(1151), s(322)), radius=s(18), fill="#AEB79F", outline=forest, width=s(2))
draw.arc((s(575), s(255), s(684), s(341)), start=185, end=335, fill=forest, width=s(6))
draw.arc((s(1070), s(255), s(1178), s(341)), start=205, end=355, fill=forest, width=s(6))

# One central channel and eight lengthwise sections: explanatory illustration only.
draw.line((s(697), s(300), s(1057), s(300)), fill="#B2AA99", width=s(2))
for i in range(1, 8):
    x = s(697 + i * 45)
    draw.line((x, s(248), x, s(351)), fill="#B2AA99", width=s(2))

# Small grain motif in the upper-right field.
grain_x, grain_y = s(903), s(116)
for ox, oy in [(0, 0), (15, 13), (-10, 25), (7, 39), (-18, 51)]:
    draw.ellipse((grain_x + s(ox), grain_y + s(oy), grain_x + s(ox + 13), grain_y + s(oy + 25)),
                 outline=sage, width=s(2))
draw.line((s(899), s(109), s(890), s(183)), fill=sage, width=s(2))

# Description beneath the drawing.
draw.text((s(690), s(410)), "Förenklad illustration av kudden", font=font(sans, 17), fill=muted)
draw.text((s(690), s(445)), "Knytband vid båda kortsidorna · sydda fack", font=font(sans, 15), fill=muted)

im = im.resize((W, H), Image.Resampling.LANCZOS)
im.save(OUT, format="PNG", optimize=True, compress_level=9)
print(f"Created {OUT} at {W}x{H} ({OUT.stat().st_size} bytes)")

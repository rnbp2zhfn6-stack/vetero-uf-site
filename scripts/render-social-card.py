from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
LOGO = ROOT / "assets" / "vetero-logo-full.webp"
OUT = ROOT / "assets" / "vetero-social-1200x630.png"
OUT.parent.mkdir(parents=True, exist_ok=True)

SCALE = 2
W, H = 1200, 630

def s(value):
    return int(round(value * SCALE))

def font(path, size):
    try:
        return ImageFont.truetype(path, s(size))
    except OSError:
        return ImageFont.load_default()

serif = "/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf"
sans = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
sans_bold = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"

paper = "#F0EFEB"
forest = "#354638"
muted = "#5E685B"
line = "#D5D0C5"

canvas = Image.new("RGB", (W * SCALE, H * SCALE), paper)
draw = ImageDraw.Draw(canvas)

draw.line((s(68), s(66), s(1132), s(66)), fill=line, width=s(1))
draw.line((s(68), s(564), s(1132), s(564)), fill=line, width=s(1))

logo = Image.open(LOGO).convert("RGBA")
logo.thumbnail((s(500), s(410)), Image.Resampling.LANCZOS)
x = s(52) + (s(500) - logo.width) // 2
y = s(104) + (s(410) - logo.height) // 2
canvas_rgba = canvas.convert("RGBA")
canvas_rgba.alpha_composite(logo, (x, y))
canvas = canvas_rgba.convert("RGB")
draw = ImageDraw.Draw(canvas)

draw.line((s(575), s(128), s(575), s(496)), fill=line, width=s(1))
draw.text((s(640), s(154)), "VETE RO UF  ·  ULRICEHAMN",
          font=font(sans_bold, 13), fill=forest)
draw.multiline_text((s(636), s(208)), "Vetekudde med\nknytband",
                    font=font(serif, 48), fill=forest, spacing=s(7))
draw.text((s(640), s(366)), "15 × 60 cm", font=font(sans, 24), fill=muted)
draw.text((s(640), s(414)), "249 kr", font=font(sans_bold, 28), fill=forest)
draw.text((s(640), s(478)), "Sydd i Ulricehamn",
          font=font(sans, 18), fill=muted)

canvas = canvas.resize((W, H), Image.Resampling.LANCZOS)
canvas.convert("P", palette=Image.Palette.ADAPTIVE, colors=256).save(
    OUT, format="PNG", optimize=True
)
print(f"Created {OUT} at {W}x{H} ({OUT.stat().st_size} bytes)")

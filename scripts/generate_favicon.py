from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "art_source" / "favicon.png"

with Image.open(SOURCE) as image:
    master = image.convert("RGBA")

    # Multi-resolution browser favicon
    master.save(
        ROOT / "favicon.ico",
        format="ICO",
        sizes=[(16, 16), (32, 32), (48, 48)]
    )

    # Modern browser favicon
    master.resize(
        (32, 32), Image.Resampling.LANCZOS
    ).save(
        ROOT / "favicon.png",
        optimize=True
    )

    # Apple home screen icon with opaque background
    apple = master.resize(
        (180, 180), Image.Resampling.LANCZOS
    )
    background = Image.new("RGB", (180, 180), "#74D0EE")
    background.paste(apple, (0, 0), apple)
    background.save(
        ROOT / "apple-touch-icon.png",
        optimize=True
    )

for name in (
    "favicon.ico",
    "favicon.png",
    "apple-touch-icon.png"
):
    path = ROOT / name
    print(f"Generated {name}: {path.stat().st_size:,} bytes")

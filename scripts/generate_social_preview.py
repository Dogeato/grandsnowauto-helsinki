from pathlib import Path
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[1]

SOURCE = ROOT / "art_source" / "social_preview.png"
OUTPUT = ROOT / "assets" / "social" / "social_preview.jpg"

OUTPUT.parent.mkdir(parents=True, exist_ok=True)

with Image.open(SOURCE) as image:
    print(f"Original dimensions: {image.width} × {image.height}")
    print(f"Original size: {SOURCE.stat().st_size:,} bytes")

    image = image.convert("RGB")

    # Resize to standard Open Graph dimensions,
    # preserving proportions with minimal cropping.
    image = ImageOps.fit(
        image,
        (1200, 630),
        method=Image.Resampling.LANCZOS
    )

    image.save(
        OUTPUT,
        format="JPEG",
        quality=92,
        optimize=True,
        progressive=True,
        subsampling=0
    )

print(f"Generated: {OUTPUT.relative_to(ROOT)}")
print(f"Output dimensions: 1200 × 630")
print(f"Output size: {OUTPUT.stat().st_size / 1024:.1f} KB")

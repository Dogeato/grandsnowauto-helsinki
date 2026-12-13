"""WP6.5A: non-destructive WebP experiments (requires Pillow)."""
import argparse
import csv
from pathlib import Path
from PIL import Image, features, ImageChops

ROOT = Path(__file__).resolve().parents[1]

def experiment(root, output):
    assets = root / 'assets'
    if not assets.is_dir():
        raise SystemExit(f'Asset directory not found: {assets}')
    if output.resolve().is_relative_to(assets.resolve()):
        raise SystemExit('Output must be outside assets/')
    if not features.check('webp'):
        raise SystemExit('This Pillow installation has no WebP support.')
    rows = []
    for src in sorted(assets.rglob('*.png')):
        rel = src.relative_to(assets)
        if rel.as_posix() == 'narrative/kallio/approval_stamp.png':
            print(f'Skipping obsolete stamp: {rel}')
            continue
        with Image.open(src) as original:
            alpha = 'A' in original.getbands() or 'transparency' in original.info
            image = original.convert('RGBA' if alpha else 'RGB')
            # Keep full canvas dimensions, including transparent padding.
            for label, options in [('q85', dict(quality=85)), ('q90', dict(quality=90)), ('lossless', dict(lossless=True, quality=100))]:
                dest = output / label / rel.with_suffix('.webp')
                dest.parent.mkdir(parents=True, exist_ok=True)
                image.save(dest, format='WEBP', method=6, **options)
                with Image.open(dest) as decoded:
                    assert decoded.size == image.size, f'Dimension mismatch: {rel}'
                    if alpha:
                        assert ImageChops.difference(image.getchannel('A'), decoded.convert('RGBA').getchannel('A')).getbbox() is None, f'Alpha mismatch: {rel}'
                old, new = src.stat().st_size, dest.stat().st_size
                rows.append(dict(asset=rel.as_posix(),variant=label,width=image.width,height=image.height,alpha=alpha,original_bytes=old,webp_bytes=new,saving_percent=round(100*(1-new/old),2)))
                print(f'{rel} {label}: {old:,} -> {new:,} bytes')
    if not rows:
        raise SystemExit('No eligible PNG assets found.')
    output.mkdir(parents=True, exist_ok=True)
    with (output/'report.csv').open('w',newline='',encoding='utf-8-sig') as f:
        writer=csv.DictWriter(f,fieldnames=list(rows[0]));writer.writeheader();writer.writerows(rows)
    unchanged=sum(p.stat().st_size for p in assets.rglob('*.webp'))
    for label in ('q85','q90','lossless'):
        selected=[r for r in rows if r['variant']==label]
        total=sum(r['webp_bytes'] for r in selected)+unchanged
        print(f'{label}: projected total including existing WebP: {total/1e6:.2f} MB')
    print(f'Report: {output / "report.csv"}')

if __name__ == '__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--root',type=Path,default=ROOT)
    parser.add_argument('--output',type=Path)
    args=parser.parse_args()
    root=args.root.resolve()
    experiment(root,(args.output or root/'art_source'/'wp6.5a').resolve())

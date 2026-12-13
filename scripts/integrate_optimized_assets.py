#!/usr/bin/env python3
"""WP6.5B: promote previously generated q90 WebP assets (requires Pillow)."""
import argparse
import csv
import hashlib
import os
from pathlib import Path
import shutil
import subprocess
import sys
from PIL import Image, ImageChops

ROOT = Path(__file__).resolve().parents[1]
ASSETS = tuple(
    [f'cars/{name}.png' for name in ('luxury_ev','porsche','skoda','toyota','volvo')]
    + [f'equipment/{name}.png' for name in ('blower','brush','plough','probrush','shovel')]
    + ['logo/logo.png','narrative/eira/eira_range_anxiety.png',
       'narrative/kallio/coat_of_arms.png','narrative/pasila/pasila_getaway_scene.png',
       'narrative/punavuori/punavuori_livestream.png','narrative/toolo/toolo_apprehended_scene.png']
    + [f'snow/{name}.png' for name in ('luxury_ev_snow','porsche_snow','skoda_snow','snowbank','toyota_snow','volvo_snow')]
)
OBSOLETE = 'narrative/kallio/approval_stamp.png'
DOC_HEADING = '## Optimized artwork (WP6.5B)'
DOC = '''## Optimized artwork (WP6.5B)
Production artwork uses WebP quality 90, preserving original dimensions and alpha channels. Existing WebP backgrounds and map are unchanged. Achievement cards still export as PNG. Original PNGs are backed up under the Git-ignored `art_source/original_png/` directory.

For the one-time migration, first run `python scripts/experiment_asset_webp.py` if q90 candidates do not already exist. Then run `python scripts/integrate_optimized_assets.py --dry-run` followed by `python scripts/integrate_optimized_assets.py`. The migration validates all candidates, preserves originals, updates application and test references, and regenerates the cache revision. Review and commit the resulting asset additions, PNG deletions and source changes together. Do not commit `art_source/`. A completed migration can be checked again with the dry run while the backups and candidates remain available. Pillow is required only for these local development tools.
'''
HISTORY = '- Optimized production artwork using quality-90 WebP, retaining dimensions and transparency; preserved PNG achievement export.'


def require(condition, message):
    if not condition:
        raise ValueError(message)


def same(a, b):
    return hashlib.sha256(a.read_bytes()).digest() == hashlib.sha256(b.read_bytes()).digest()


def validate(original, candidate, row):
    require(original.stat().st_size == int(row['original_bytes']), f'Original size differs from experiment: {original}')
    require(candidate.stat().st_size == int(row['webp_bytes']), f'Candidate size differs from experiment: {candidate}')
    with Image.open(original) as a, Image.open(candidate) as b:
        require(a.format == 'PNG' and b.format == 'WEBP', f'Unexpected image format: {candidate}')
        require(a.size == b.size == (int(row['width']), int(row['height'])), f'Dimension mismatch: {candidate}')
        require(ImageChops.difference(a.convert('RGBA').getchannel('A'), b.convert('RGBA').getchannel('A')).getbbox() is None, f'Alpha mismatch: {candidate}')


def reference_changes(root):
    # Limit replacements to known source artwork names (including escaped test regexes).
    # Never replace image/png, download filenames, or unrelated PNG references.
    changes = {}
    for path in sorted([*root.glob('*.js'), *root.glob('*.css'), root/'index.html']):
        old = path.read_text(encoding='utf-8')
        new = old
        for rel in ASSETS:
            name = Path(rel).name
            new = new.replace(name, Path(name).with_suffix('.webp').name)
            new = new.replace(name.replace('.', r'\.'), Path(name).with_suffix('.webp').name.replace('.', r'\.'))
        new = new.replace('assets/equipment/${id}.png', 'assets/equipment/${id}.webp')
        require('approval_stamp.png' not in new and r'approval_stamp\.png' not in new, f'Obsolete stamp still referenced: {path}')
        if new != old:
            changes[path] = new
    for name in ('README.md','docs/version_history.md'):
        path = root/name
        old = path.read_text(encoding='utf-8')
        if name == 'README.md':
            new = old if DOC_HEADING in old else old.rstrip()+'\n\n'+DOC
        else:
            new = old if HISTORY in old else old.rstrip()+'\n\nWP6.5B – Asset optimisation\n'+HISTORY+'\n'
        if new != old:
            changes[path] = new
    return changes


def integrate(root, dry_run=False):
    assets = root/'assets'
    experiment = root/'art_source'/'wp6.5a'
    backup = root/'art_source'/'original_png'
    with (experiment/'report.csv').open(encoding='utf-8-sig', newline='') as stream:
        rows = [r for r in csv.DictReader(stream) if r['variant'] == 'q90']
    report = {r['asset']: r for r in rows}
    require(len(rows) == len(report) and set(report) == set(ASSETS), 'Expected exactly 22 known q90 entries in experiment report')
    require((root/'scripts/update_cache_revision.py').is_file(), 'Missing cache revision generator')
    require((root/'.gitignore').is_file() and '/art_source/' in (root/'.gitignore').read_text(encoding='utf-8').splitlines(), 'Ensure /art_source/ is Git-ignored before migration')
    unexpected = {p.relative_to(assets).as_posix() for p in assets.rglob('*.png')} - set(ASSETS) - {OBSOLETE}
    require(not unexpected, f'Unexpected production PNGs: {sorted(unexpected)}')
    jobs = []
    for rel in (*ASSETS, OBSOLETE):
        src, saved = assets/rel, backup/rel
        require(src.is_file() or saved.is_file(), f'Missing original and backup: {rel}')
        if src.exists() and saved.exists():
            require(same(src, saved), f'Backup differs from original: {rel}')
        original = src if src.exists() else saved
        candidate = dest = None
        if rel != OBSOLETE:
            candidate = (experiment/'q90'/rel).with_suffix('.webp')
            dest = src.with_suffix('.webp')
            require(candidate.is_file(), f'Missing q90 candidate: {candidate}')
            validate(original, candidate, report[rel])
            if dest.exists():
                require(same(candidate, dest), f'Existing WebP differs from candidate: {dest}')
        jobs.append((src,saved,original,candidate,dest))
    changes = reference_changes(root)
    before = sum(p.stat().st_size for p in assets.rglob('*') if p.is_file())
    projected = before - sum(src.stat().st_size for src,*_ in jobs if src.exists()) + sum(c.stat().st_size for _,_,_,c,d in jobs if c and not d.exists())
    print(f'Validated {len(ASSETS)} q90 assets and obsolete stamp; {len(changes)} text files to update.')
    print(f'Production assets: {before:,} -> {projected:,} bytes ({projected/1e6:.2f} MB)')
    if dry_run:
        print('Dry run: no files modified.')
        return
    # Complete every backup and copy before removing any production originals.
    for src,saved,original,candidate,dest in jobs:
        if not saved.exists():
            saved.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(original,saved)
        require(same(original,saved), f'Backup verification failed: {saved}')
        if candidate and not dest.exists():
            dest.parent.mkdir(parents=True, exist_ok=True)
            tmp = dest.with_suffix('.webp.tmp')
            shutil.copy2(candidate,tmp)
            require(same(candidate,tmp), f'Copy verification failed: {dest}')
            os.replace(tmp,dest)
    for path,new in changes.items():
        with path.open('w',encoding='utf-8',newline='\n') as stream:
            stream.write(new)
        print(f'Updated {path.relative_to(root)}')
    subprocess.run([sys.executable,str(root/'scripts/update_cache_revision.py')],cwd=root,check=True)
    for src,*_ in jobs:
        if src.exists():
            src.unlink()
    actual = sum(p.stat().st_size for p in assets.rglob('*') if p.is_file())
    require(actual == projected, 'Final asset size differs from projection')
    print(f'Integration complete: {actual:,} bytes. Originals preserved in {backup}.')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--dry-run',action='store_true',help='Validate and report without modifying files')
    args = parser.parse_args()
    try:
        integrate(ROOT,args.dry_run)
    except (OSError,ValueError,KeyError,subprocess.CalledProcessError) as error:
        print(f'Integration stopped: {error}',file=sys.stderr)
        return 1
    return 0


if __name__ == '__main__':
    raise SystemExit(main())

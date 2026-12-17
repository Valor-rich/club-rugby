"""Generate lossless WebP derivatives, reusing verified unchanged thumbnails."""
from pathlib import Path
import hashlib, json
from PIL import Image, ImageOps, __version__ as PIL_VERSION

ROOT = Path(__file__).resolve().parent
SIZE = (128, 128)


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def build(root=ROOT):
    source = root / 'assets' / 'logos'
    target = root / 'assets' / 'logo-thumbnails'
    if not source.is_dir():
        raise FileNotFoundError(source)
    target.mkdir(parents=True, exist_ok=True)
    manifest = target / 'manifest.json'
    version = {'size': list(SIZE), 'pillow': PIL_VERSION, 'generator': digest(Path(__file__))}
    try:
        old = json.loads(manifest.read_text())
        previous = old['files'] if old['version'] == version else {}
        if not isinstance(previous, dict):
            previous = {}
    except (OSError, ValueError, KeyError, TypeError):
        previous = {}
    expected = set()
    entries = {}
    rebuilt = 0
    original_bytes = thumbnail_bytes = 0
    for path in sorted(source.rglob('*')):
        if not path.is_file() or path.suffix.lower() != '.png':
            continue
        key = path.relative_to(source).as_posix()
        out = target / (key + '.webp')
        expected.add(out)
        source_hash = digest(path)
        prior = previous.get(key)
        if not (isinstance(prior, dict) and prior.get('source') == source_hash and out.is_file() and prior.get('output') == digest(out)):
            out.parent.mkdir(parents=True, exist_ok=True)
            with Image.open(path) as image:
                thumb = ImageOps.exif_transpose(image).convert('RGBA')
                thumb.thumbnail(SIZE, Image.Resampling.LANCZOS)
                temp = out.with_suffix('.tmp')
                try:
                    thumb.save(temp, format='WEBP', lossless=True, quality=80, method=4, exact=True)
                    temp.replace(out)
                finally:
                    temp.unlink(missing_ok=True)
            rebuilt += 1
        entries[key] = {'source': source_hash, 'output': digest(out)}
        original_bytes += path.stat().st_size
        thumbnail_bytes += out.stat().st_size
    for stale in target.rglob('*.webp'):
        if stale not in expected:
            stale.unlink()
    temp = manifest.with_suffix('.tmp')
    temp.write_text(json.dumps({'version': version, 'files': entries}, sort_keys=True, separators=(',', ':')) + '\n')
    temp.replace(manifest)
    print(f'{len(expected)} thumbnails ({rebuilt} rebuilt, {len(expected)-rebuilt} reused): {original_bytes:,} original bytes -> {thumbnail_bytes:,} WebP bytes')
    return len(expected)


if __name__ == '__main__':
    build()

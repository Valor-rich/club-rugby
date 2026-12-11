"""Generate lossless, display-sized WebP derivatives; never modify originals."""
from pathlib import Path
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent
SIZE = (128, 128)


def build(root=ROOT):
    source = root / 'assets' / 'logos'
    target = root / 'assets' / 'logo-thumbnails'
    if not source.is_dir():
        raise FileNotFoundError(source)
    target.mkdir(parents=True, exist_ok=True)
    expected = set()
    original_bytes = thumbnail_bytes = 0
    for path in sorted(source.rglob('*')):
        if not path.is_file() or path.suffix.lower() != '.png':
            continue
        out = target / (path.relative_to(source).as_posix() + '.webp')
        expected.add(out)
        out.parent.mkdir(parents=True, exist_ok=True)
        with Image.open(path) as image:
            thumb = ImageOps.exif_transpose(image).convert('RGBA')
            thumb.thumbnail(SIZE, Image.Resampling.LANCZOS)
            # Preserve the resized pixels, including transparency, without lossy compression.
            temp = out.with_suffix('.tmp')
            try:
                thumb.save(temp, format='WEBP', lossless=True, quality=80, method=4, exact=True)
                temp.replace(out)
            finally:
                temp.unlink(missing_ok=True)
        original_bytes += path.stat().st_size
        thumbnail_bytes += out.stat().st_size
    for stale in target.rglob('*.webp'):
        if stale not in expected:
            stale.unlink()
    print(f'{len(expected)} thumbnails: {original_bytes:,} original bytes -> {thumbnail_bytes:,} WebP bytes')
    return len(expected)


if __name__ == '__main__':
    build()

import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch
import publish_cache as cache
import optimize_logos as logos
from PIL import Image


class PublicationCacheTests(unittest.TestCase):
    def test_fingerprint(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            season = 'data/matches/example/2026.json'
            for name in (*cache.INPUTS, *cache.OUTPUTS, season, 'assets/site.css'):
                path = root / name
                path.parent.mkdir(parents=True, exist_ok=True)
                path.write_text(name)
            self.assertTrue(cache.needs_rebuild(root))
            cache.record(root)
            self.assertFalse(cache.needs_rebuild(root))
            (root / 'assets/site.css').write_text('new style')
            self.assertFalse(cache.needs_rebuild(root))
            (root / season).write_text('corrected result')
            self.assertTrue(cache.needs_rebuild(root))
            cache.record(root)
            (root / cache.OUTPUTS[0]).write_text('corrupt output')
            self.assertTrue(cache.needs_rebuild(root))
            cache.record(root)
            (root / cache.OUTPUTS[0]).unlink()
            self.assertTrue(cache.needs_rebuild(root))

    def test_thumbnail_reuse(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            source = root / 'assets/logos/a.png'
            source.parent.mkdir(parents=True)
            Image.new('RGBA', (200, 150), 'red').save(source)
            self.assertEqual(logos.build(root), 1)
            output = root / 'assets/logo-thumbnails/a.png.webp'
            original = output.read_bytes()
            with patch.object(logos.Image, 'open', side_effect=AssertionError('Unchanged logo decoded')):
                logos.build(root)
            self.assertEqual(output.read_bytes(), original)
            Image.new('RGBA', (200, 150), 'blue').save(source)
            logos.build(root)
            self.assertNotEqual(output.read_bytes(), original)
            output.write_bytes(b'damaged')
            logos.build(root)
            self.assertNotEqual(output.read_bytes(), b'damaged')
            source.unlink()
            self.assertEqual(logos.build(root), 0)
            self.assertFalse(output.exists())


if __name__ == '__main__':
    unittest.main()

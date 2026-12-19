import tarfile
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory

from labreplay.public_demo import build


class PublicDemoTest(unittest.TestCase):
    def test_public_files_and_subdirectory(self):
        with TemporaryDirectory() as folder:
            path = Path(folder) / "public.tar.gz"
            build(path)
            with tarfile.open(path) as files:
                self.assertEqual(set(files.getnames()), {
                    "index.html", "overview.css", "optics.css", "overview.js", "optics.js",
                    "public-demo.js", "205-lux.jpg", "sample-meter.png", "sample-bird.png",
                })
                self.assertTrue(all(entry.isfile() for entry in files))
                page = files.extractfile("index.html").read().decode("utf-8")
                self.assertNotIn('src="/', page)
                self.assertNotIn('href="/', page)
                self.assertIn("connect-src 'none'", page)
                self.assertIn("205LUX", page)
                self.assertLess(page.index("public-demo.js"), page.index("overview.js"))
                self.assertLess(page.index("overview.js"), page.index("optics.js"))

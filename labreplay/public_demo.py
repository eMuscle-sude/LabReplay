"""Package the public overview without a workspace, credentials or a server API."""
import tarfile
from io import BytesIO

from .models import PROJECT
from .reporter import STATIC


def build(output):
    card = STATIC.parent / "fixtures" / "205-lux.jpg"
    metadata = card.with_suffix(".json").read_text(encoding="utf-8").replace("<", r"\u003c")
    template = STATIC / "overview.html"
    html = template.read_text(encoding="utf-8")
    html = html.replace('href="/', 'href="').replace('src="/', 'src="')
    html = html.replace("<title>", """<meta http-equiv="Content-Security-Policy"
    content="default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self'; connect-src 'none'; base-uri 'none'; form-action 'none'">
  <meta name="referrer" content="no-referrer">
  <title>""")
    html = html.replace('<script src="overview.js">', f"""<script type="application/json" id="sample-card">{metadata}</script>
  <script src="public-demo.js"></script>
  <script src="overview.js">""")
    assets = [STATIC / name for name in ("overview.css", "optics.css", "public-demo.js",
                                         "overview.js", "optics.js", "sample-meter.png", "sample-bird.png")]
    with tarfile.open(output, "w:gz") as archive:
        for path in [template, *assets, card]:
            data = html.encode("utf-8") if path == template else path.read_bytes()
            entry = tarfile.TarInfo("index.html" if path == template else path.name)
            entry.size = len(data)
            entry.mtime = int(path.stat().st_mtime)
            archive.addfile(entry, BytesIO(data))


if __name__ == "__main__":
    path = PROJECT / "workspace" / "labreplay-public.tar.gz"
    path.parent.mkdir(exist_ok=True)
    build(path)
    print(path)

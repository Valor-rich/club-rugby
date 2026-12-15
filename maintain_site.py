"""Maintain public HTML metadata and the WCR sitemap without changing rankings."""
from pathlib import Path
import re
import subprocess
from urllib.parse import quote
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parent
ORIGIN = "https://www.worldclubrugby.com"
NS = "http://www.sitemaps.org/schemas/sitemap/0.9"
GTM = "GTM-K3WSGRQB"
TAG = """<!-- Google Tag Manager --><script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','GTM-K3WSGRQB');</script><!-- End Google Tag Manager -->"""
NOSCRIPT = '<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-K3WSGRQB" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>'

def url_for(path):
    return ORIGIN + "/" + ("" if path == "index.html" else quote(path, safe="/"))

def decorate(source, url):
    # Older static pages may have implicit head elements.
    if not re.search(r"<head\b[^>]*>", source, re.I):
        source = re.sub(r"(<html\b[^>]*>)", r"\1<head>", source, count=1, flags=re.I)
        source = re.sub(r"(<body\b[^>]*>)", r"</head>\1", source, count=1, flags=re.I)
    if not re.search(r"<head\b[^>]*>", source, re.I) or not re.search(r"<body\b[^>]*>", source, re.I):
        raise ValueError("Missing HTML head or body: " + url)
    canonical = '<link rel="canonical" href="' + url + '">'
    source = re.sub(r'<link\b(?=[^>]*\brel\s*=\s*["\x27]canonical["\x27])[^>]*>', "", source, flags=re.I)
    # Templates can inherit another page's canonical; always replace it.
    if TAG not in source:
        if GTM in source and NOSCRIPT not in source:
            raise ValueError("Unexpected existing GTM installation: " + url)
        source = re.sub(r"<head\b[^>]*>", lambda m: m[0]+TAG, source, count=1, flags=re.I)
    if NOSCRIPT not in source:
        source = re.sub(r"<body\b[^>]*>", lambda m: m[0]+NOSCRIPT, source, count=1, flags=re.I)
    source = re.sub(r"</head\s*>", lambda m: canonical+m[0], source, count=1, flags=re.I)
    if source.count(GTM) != 2 or source.count(canonical) != 1:
        raise ValueError("Metadata validation failed: " + url)
    return source

def build(root=ROOT):
    pages = sorted(p for p in root.rglob("*.html") if not any(part.startswith(".") or part in {"node_modules", "tests", "_site"} for part in p.relative_to(root).parts))
    records = []
    updates = []
    for p in pages:
        rel = p.relative_to(root).as_posix()
        if rel == "404.html":
            continue
        source = p.read_text(encoding="utf-8")
        if re.search(r'<meta\b(?=[^>]*name=["\x27]robots["\x27])(?=[^>]*content=["\x27][^"\x27]*noindex)[^>]*>', source, re.I):
            continue
        if re.search(r'<meta\b(?=[^>]*http-equiv=["\x27]refresh["\x27])[^>]*>', source, re.I):
            continue
        url = url_for(rel)
        updated = decorate(source, url)
        assert decorate(updated, url) == updated, rel
        updates.append((p, source, updated))
        records.append(url)
    if not records or len(records) != len(set(records)) or len(records) > 50000:
        raise ValueError("Invalid sitemap URL count")
    ET.register_namespace("", NS)
    tree = ET.Element("{"+NS+"}urlset")
    for url in sorted(records):
        ET.SubElement(ET.SubElement(tree, "{"+NS+"}url"), "{"+NS+"}loc").text = url
    ET.indent(tree, space="  ")
    xml = ET.tostring(tree, encoding="utf-8", xml_declaration=True)+b"\n"
    assert [e.text for e in ET.fromstring(xml).iter("{"+NS+"}loc")] == sorted(records)
    for p, source, updated in updates:
        if source != updated:
            p.write_text(updated, encoding="utf-8")
    (root/"sitemap.xml").write_bytes(xml)
    (root/"robots.txt").write_text("User-agent: *\nAllow: /\n\nSitemap: "+ORIGIN+"/sitemap.xml\n", encoding="utf-8")
    print(f"Validated {len(records)} public URLs and analytics/canonical metadata")

if __name__ == "__main__":
    build()

#!/usr/bin/env python3
"""Validate and package the static site using only the Python standard library."""
import argparse
import gzip
import hashlib
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import tarfile
from urllib.parse import unquote, urljoin, urlsplit
from xml.etree import ElementTree

ROOT = Path(__file__).resolve().parent.parent
PAGES = ("index.html", "service/index.html", "booking/index.html")
FILES = (*PAGES, "404.html", "robots.txt", "sitemap.xml", "config.js", "assets/app.js", "assets/style.css", "assets/logo.svg",
         "assets/theme.js", "assets/icons.svg", "assets/images/sky-workshop.webp",
         "assets/images/night-workshop.webp", "assets/images/night-volunteers.webp",
         "assets/images/equipment.webp", "assets/images/volunteers.webp",
         "assets/fonts/fonts.css", "assets/fonts/noto-sans-sc.woff2", "assets/fonts/manrope.woff2",
         "assets/fonts/noto-sans-sc-OFL.txt", "assets/fonts/manrope-OFL.txt")

# GitHub Pages publishes these files directly. Cloudflare and the VPS have their own private admin route.
GITHUB_ADMIN = ("admin/index.html", "admin/admin.js", "admin/admin.css", "admin/settings.js")


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links = []
        self.ids = set()
        self.platform_links = []
        self.forms = 0

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if "id" in attrs:
            assert attrs["id"] not in self.ids, f"Duplicate HTML id: {attrs['id']}"
            self.ids.add(attrs["id"])
        self.forms += tag in ("form", "input", "textarea")
        for key in ("href", "src"):
            if attrs.get(key):
                self.links.append(attrs[key])
        if "data-config-link" in attrs:
            self.platform_links.append(attrs)


def file_for_url(source, url):
    # Resolve like the browser, including CSS-relative fonts and images.
    prefix = "/geekbird/"
    path = unquote(urlsplit(urljoin(prefix + source, url)).path)
    assert path.startswith(prefix), f"URL outside the project: {source}: {url}"
    path = path[len(prefix):]
    if path.endswith("/"):
        path += "index.html"
    return path or "index.html"


def validate():
    for name in (*FILES, *GITHUB_ADMIN):
        path = ROOT / name
        assert path.is_file() and not path.is_symlink(), f"Missing or linked file: {name}"
        assert path.stat().st_size, f"Empty file: {name}"
    svg_ids = {}
    for name in FILES:
        if name.endswith(".svg"):
            root = ElementTree.parse(ROOT / name)
            svg_ids[name] = {node.get("id") for node in root.iter() if node.get("id")}
    pages = {}
    referenced_images = set()
    for name in PAGES:
        page = Page()
        page.feed((ROOT / name).read_text(encoding="utf-8"))
        assert not page.forms, f"Unexpected booking form in {name}"
        pages[name] = page
    admin = Page()
    admin.feed((ROOT / "admin/index.html").read_text(encoding="utf-8"))
    for name, page in {**pages, "admin/index.html": admin}.items():
        for link in page.links:
            parts = urlsplit(link)
            if parts.scheme or parts.netloc:
                continue
            target = file_for_url(name, link)
            assert target in FILES or (page is admin and target in GITHUB_ADMIN), f"Unpackaged link: {name}: {link}"
            if target.endswith(".webp"):
                referenced_images.add(target)
            if parts.path:
                assert target != "booking/index.html", f"Unexpected intermediate booking link: {name}"
            if parts.fragment and target in svg_ids:
                assert parts.fragment in svg_ids[target], f"Missing icon: {name}: {link}"
            if parts.fragment and target in pages:
                assert parts.fragment in pages[target].ids, f"Missing anchor: {name}: {link}"
    for name, page in pages.items():
        assert page.platform_links, f"Missing direct booking links: {name}"
        assert {link['data-config-link'] for link in page.platform_links} == {'bookingUrl', 'feedbackUrl'}, f"Missing configurable links: {name}"
        for link in page.platform_links:
            assert not link.get('href') and link.get('aria-disabled') == 'true', f"Link must be initialized from config.js: {name}"
    for sheet in (name for name in (*FILES, *GITHUB_ADMIN) if name.endswith(".css")):
        css = (ROOT / sheet).read_text(encoding="utf-8")
        for url in re.findall(r"url\(['\"]?([^'\")]+)['\"]?\)", css):
            target = file_for_url(sheet, url)
            assert target in FILES, f"Unpackaged stylesheet resource: {url}"
            if target.endswith(".webp"):
                referenced_images.add(target)
    assert {name for name in FILES if name.endswith('.webp')} == referenced_images
    for name in referenced_images:
        data = (ROOT / name).read_bytes()
        assert data[:4] == b'RIFF' and data[8:12] == b'WEBP', f"Invalid WebP: {name}"
    for name in FILES:
        if name.endswith(".woff2"):
            assert (ROOT / name).read_bytes()[:4] == b"wOF2", f"Invalid WOFF2: {name}"
    config = (ROOT / "config.js").read_text(encoding="utf-8")
    assert re.search(r'^  defaultTheme: "(system|dark|light)",', config, re.M), "Invalid site theme"
    notice = re.search(r'^  announcement: (".*"),', config, re.M)
    assert notice and len(json.loads(notice[1])) <= 120, "Invalid announcement"
    for key in ('bookingUrl', 'feedbackUrl'):
        flag = key[:-3] + 'Open'
        state = re.search(rf'^  {flag}: (true|false),', config, re.M)
        assert state, f"Missing {flag}"
        match = re.search(rf'{key}\s*:\s*("(?:[^"\\]|\\.)*")', config)
        assert match, f"Missing {key} in config.js"
        link = json.loads(match[1]).strip()
        if not link:
            assert state[1] == "false", f"Open entry needs a valid {key}"
            continue
        parsed = urlsplit(link)
        assert parsed.scheme in ("http", "https") and parsed.hostname, f"Configure a valid external {key} before release"
        assert not (parsed.username or parsed.password or re.search(r'\s', link)), f"Invalid URL in {key}"
        assert parsed.hostname not in ("ikaiao.github.io", "localhost", "127.0.0.1", "47.120.64.37", "geekbird.org", "www.geekbird.org"), f"{key} must point to the external platform"
    assert re.search(r'emergencyQQ\s*:\s*"(?:[1-9][0-9]{4,14})?"', config), "Configure a valid contact QQ before release"
    print(f"Checked {len(FILES)} production files, all local references, images and link configuration.")
    return {f"public/{name}": hashlib.sha256((ROOT / name).read_bytes()).hexdigest() for name in sorted(FILES)}


def package(manifest):
    output = ROOT / "dist"
    output.mkdir(exist_ok=True)
    archive = output / "geekbird-site.tar.gz"
    temporary = output / ".geekbird-site.tar.gz.tmp"
    # Fixed metadata makes identical source files produce an identical release archive.
    with temporary.open("wb") as raw, gzip.GzipFile(filename="", mode="wb", fileobj=raw, mtime=0) as zipped:
        with tarfile.open(fileobj=zipped, mode="w") as tar:
            for name in sorted(FILES):
                path = ROOT / name
                info = tarfile.TarInfo(f"public/{name}")
                info.size = path.stat().st_size
                info.mode = 0o644
                with path.open("rb") as source:
                    tar.addfile(info, source)
    with tarfile.open(temporary, "r:gz") as tar:
        assert set(tar.getnames()) == set(manifest)
        for name, expected in manifest.items():
            assert hashlib.sha256(tar.extractfile(name).read()).hexdigest() == expected
    temporary.replace(archive)
    manifest_path = output / "manifest.json"
    manifest_path.write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    checksums = "".join(f"{hashlib.sha256(path.read_bytes()).hexdigest()}  {path.name}\n" for path in (archive, manifest_path))
    (output / "SHA256SUMS").write_text(checksums, encoding="utf-8")
    print(f"Packaged {archive.relative_to(ROOT)} ({archive.stat().st_size:,} bytes).")
    print("Only public/ contains deployable site files; design, docs and scripts are excluded.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Validate without writing a release package")
    args = parser.parse_args()
    try:
        manifest = validate()
        if not args.check:
            package(manifest)
    except (AssertionError, OSError, ValueError, ElementTree.ParseError) as error:
        parser.exit(1, f"Release check failed: {error}\n")

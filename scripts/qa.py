from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit, unquote
import base64
import hashlib
import re
import sys

ROOT = Path(__file__).resolve().parents[1]
HTML = ROOT / "index.html"

class Audit(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.ids = []
        self.fragments = []
        self.assets = []
        self.h1 = 0
        self.title = False
        self.description = False
        self.viewport = False

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if "id" in a:
            self.ids.append(a["id"])
        if tag == "h1":
            self.h1 += 1
        if tag == "title":
            self.title = True
        if tag == "meta":
            if a.get("name") == "description" and a.get("content"):
                self.description = True
            if a.get("name") == "viewport":
                self.viewport = True
        for key in ("href", "src", "poster"):
            value = a.get(key)
            if not value:
                continue
            if value.startswith("#"):
                self.fragments.append(value[1:])
                continue
            parsed = urlsplit(value)
            if parsed.scheme or parsed.netloc or not parsed.path:
                continue
            path = unquote(parsed.path).lstrip("/")
            self.assets.append(path)

audit = Audit()
source = HTML.read_text(encoding="utf-8")
audit.feed(source)
errors = []
duplicates = sorted({item for item in audit.ids if audit.ids.count(item) > 1})
if duplicates:
    errors.append("Duplicate HTML ids: " + ", ".join(duplicates))
missing_fragments = sorted(set(audit.fragments) - set(audit.ids))
if missing_fragments:
    errors.append("Broken in-page links: " + ", ".join(missing_fragments))
missing_assets = sorted({p for p in audit.assets if not (ROOT / p).is_file()})
if missing_assets:
    errors.append("Missing local assets: " + ", ".join(missing_assets))
if audit.h1 != 1:
    errors.append(f"Expected exactly one h1, found {audit.h1}")
if not audit.title:
    errors.append("Missing title element")
if not audit.description:
    errors.append("Missing meta description")
if not audit.viewport:
    errors.append("Missing viewport meta")
if 'class="vzhlad"' not in source:
    errors.append("Missing accessible appearance toggle")
if 'prefers-reduced-motion:reduce' not in source:
    errors.append("Missing reduced-motion CSS fallback")
if source.count('data-en=') < 30:
    errors.append("Expected bilingual copy across the portfolio")

if re.search("[\u2013\u2014]", source):
    errors.append("No dashes in the copy")

# The browser refuses the inline script when its hash in _headers is out of date.
inline = re.search(r"<script>(.*?)</script>", source, re.S).group(1)
digest = base64.b64encode(hashlib.sha256(inline.encode()).digest()).decode()
if digest not in (ROOT / "_headers").read_text(encoding="utf-8"):
    errors.append(f"_headers needs 'sha256-{digest}' for the inline script")
script = (ROOT / "site.js").read_text(encoding="utf-8")
if hashlib.sha256(script.encode()).hexdigest()[:10] not in source:
    errors.append("site.js changed: update its ?v= in index.html")
# $ returns one element, $$ a list. Mixing them up stops the whole script.
if re.search(r"(?<!\$)\$\([^()]*\)\.forEach", script):
    errors.append("$(...).forEach in site.js: use $$ for lists")

if errors:
    print("\n".join("FAIL: " + e for e in errors))
    sys.exit(1)
print(f"PASS: {len(audit.ids)} unique IDs, {len(audit.fragments)} in-page links, {len(audit.assets)} local asset references.")

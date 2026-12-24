"""Serve the site locally the way Vercel serves it.

Clean URLs (/about, /projects/h-house), the custom 404 page, and the redirects and headers
from vercel.json (local hosts get the preview policy, including noindex). Source files are
sent with "no-store" so edits show on reload.

    python3 serve.py              # the source tree, for development
    python3 serve.py --root dist  # the production build (npm run preview)
"""

import argparse
import gzip
import io
import json
import re
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlsplit

PROJECT = Path(__file__).resolve().parent
CONFIG = json.loads((PROJECT / "vercel.json").read_text(encoding="utf-8"))
HOSTS = ("localhost", "127.0.0.1")
COMPRESSED = {".html", ".css", ".js", ".svg", ".json", ".xml", ".webmanifest"}


def source_regex(source):
    """Turn a vercel.json source such as /assets/:file([^/]+) into an anchored regex."""
    pattern = re.sub(r":(\w+)\(([^)]*)\)", r"(?P<\1>\2)", source)
    return re.compile(f"^{pattern}$")


def py_regex(pattern):
    """vercel.json uses JavaScript named groups, (?<name>...); Python spells them (?P<name>...)."""
    return pattern.replace("(?<", "(?P<")


def conditions_hold(rule, query):
    def matches(condition):
        if condition["type"] == "host":
            return condition["value"] in HOSTS
        if condition["type"] == "query":
            values = query.get(condition["key"])
            pattern = condition.get("value")
            return bool(values) and (pattern is None or re.fullmatch(py_regex(pattern), values[0]))
        return False

    return all(matches(c) for c in rule.get("has", [])) and not any(
        matches(c) for c in rule.get("missing", [])
    )


class PreviewHandler(SimpleHTTPRequestHandler):
    root = PROJECT
    dev = True

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(self.root), **kwargs)

    def send_head(self):
        url = urlsplit(self.path)
        query = parse_qs(url.query)
        for rule in CONFIG.get("redirects", []):
            match = source_regex(rule["source"]).match(url.path)
            if match and conditions_hold(rule, query):
                target = rule["destination"]
                for key, value in {**match.groupdict()}.items():
                    target = target.replace(f":{key}", value or "")
                for condition in rule.get("has", []):
                    if condition["type"] == "query":
                        found = re.fullmatch(py_regex(condition["value"]), query[condition["key"]][0])
                        for key, value in found.groupdict().items():
                            target = target.replace(f":{key}", value)
                self.send_response(rule.get("statusCode", 308))
                self.send_header("Location", target)
                self.end_headers()
                return None
        path = Path(self.translate_path(self.path))
        if not self.dev and path.suffix in COMPRESSED and path.is_file():
            if "gzip" in self.headers.get("Accept-Encoding", ""):
                return self.send_compressed(path)
        return super().send_head()

    def send_compressed(self, path):
        """Compress text files as Vercel does, so speed tests of the build are realistic."""
        body = gzip.compress(path.read_bytes())
        self.send_response(200)
        self.send_header("Content-Type", self.guess_type(str(path)))
        self.send_header("Content-Encoding", "gzip")
        self.send_header("Vary", "Accept-Encoding")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        return io.BytesIO(body)

    def translate_path(self, path):
        target = Path(super().translate_path(path))
        if target.is_dir() and (target / "index.html").is_file():
            return str(target / "index.html")
        if not target.suffix and not target.exists():
            page = target.with_suffix(".html")
            if page.is_file():
                return str(page)
        return str(target)

    def send_error(self, code, message=None, explain=None):
        page = self.root / "404.html"
        if code != 404 or not page.is_file():
            return super().send_error(code, message, explain)
        body = page.read_bytes()
        self.send_response(404)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(body)
        return None

    def end_headers(self):
        url = urlsplit(self.path)
        query = parse_qs(url.query)
        for rule in CONFIG.get("headers", []):
            if source_regex(rule["source"]).match(url.path) and conditions_hold(rule, query):
                for header in rule["headers"]:
                    if self.dev and header["key"] == "Cache-Control":
                        continue
                    if header["key"] == "Strict-Transport-Security":
                        continue  # never pin localhost to HTTPS
                    self.send_header(header["key"], header["value"])
        if self.dev:
            self.send_header("Cache-Control", "no-store")
        super().end_headers()


class PreviewServer(ThreadingHTTPServer):
    # The default backlog of 5 resets connections when a page requests many files at once.
    request_queue_size = 128


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawTextHelpFormatter)
    parser.add_argument("port", type=int, nargs="?", default=8080)
    parser.add_argument("--root", default=".", help="folder to serve (default: the project)")
    args = parser.parse_args()
    PreviewHandler.root = (PROJECT / args.root).resolve()
    PreviewHandler.dev = PreviewHandler.root == PROJECT
    with PreviewServer(("127.0.0.1", args.port), PreviewHandler) as server:
        print(f"Serving {PreviewHandler.root} at http://localhost:{args.port}", flush=True)
        server.serve_forever()


if __name__ == "__main__":
    main()

"""Serve the local preview with the same clean page URLs as production."""

import argparse
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parent


class PreviewHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def translate_path(self, path):
        target = Path(super().translate_path(path))
        if target.parent == ROOT and not target.suffix and not target.exists():
            page = target.with_suffix(".html")
            if page.is_file():
                return str(page)
        return str(target)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("port", type=int, nargs="?", default=8080)
    args = parser.parse_args()
    with ThreadingHTTPServer(("127.0.0.1", args.port), PreviewHandler) as server:
        print(f"Preview available at http://localhost:{args.port}", flush=True)
        server.serve_forever()

# LAN static server for phone-checking the CytoLED builds (2026-07-23).
# Python because the firewall already allows python.exe inbound (node.exe has
# explicit Block rules). Adds the Range support plain `python -m http.server`
# lacks - iOS Safari refuses to play <video> without HTTP 206.
#
# 2026-07-24 (Maurits): POST /save-variant persists the variant lab's dials to
# files under variant-state/ ("currentcardsvariant" etc.) so the site can load
# the last-saved picks on boot, from any device. CORS is open so the save
# works no matter which port serves the page (8146 static or this server).
import json
import os
import re
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler

ROOT = os.path.dirname(os.path.abspath(__file__))
PORT = 8255  # snapshot copy: 8155 is owned by the web worker's server on the OLD folder
STATE_DIR = os.path.join(ROOT, 'variant-state')
NAME_RE = re.compile(r'^[a-z0-9][a-z0-9-]{0,63}$')


class RangeHandler(SimpleHTTPRequestHandler):
    def _cors(self):
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')

    def do_OPTIONS(self):
        self.send_response(204)
        self._cors()
        super().end_headers()

    def do_POST(self):
        if self.path.rstrip('/') != '/save-variant':
            self.send_response(404)
            self.end_headers()
            return
        try:
            length = int(self.headers.get('Content-Length', '0'))
            body = json.loads(self.rfile.read(length).decode('utf-8'))
            name = body['name']
            if not NAME_RE.match(name):
                raise ValueError('bad name')
            os.makedirs(STATE_DIR, exist_ok=True)
            path = os.path.join(STATE_DIR, name + '.json')
            with open(path, 'w', encoding='utf-8') as f:
                json.dump(body['data'], f, indent=1)
            out = json.dumps({'ok': True, 'file': f'variant-state/{name}.json'}).encode()
            self.send_response(200)
        except Exception as e:  # noqa: BLE001 - report any save failure to the lab UI
            out = json.dumps({'ok': False, 'error': str(e)}).encode()
            self.send_response(400)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Content-Length', str(len(out)))
        self.end_headers()
        self.wfile.write(out)
    def send_head(self):
        path = self.translate_path(self.path)
        if os.path.isdir(path):
            return super().send_head()
        rng = self.headers.get('Range')
        if not rng or not os.path.isfile(path):
            return super().send_head()
        m = re.match(r'bytes=(\d*)-(\d*)$', rng.strip())
        if not m:
            return super().send_head()
        size = os.path.getsize(path)
        start = int(m.group(1)) if m.group(1) else 0
        end = int(m.group(2)) if m.group(2) else size - 1
        if start >= size:
            self.send_response(416)
            self.send_header('Content-Range', f'bytes */{size}')
            self.end_headers()
            return None
        end = min(end, size - 1)
        f = open(path, 'rb')
        f.seek(start)
        self.send_response(206)
        self.send_header('Content-Type', self.guess_type(path))
        self.send_header('Content-Range', f'bytes {start}-{end}/{size}')
        self.send_header('Content-Length', str(end - start + 1))
        self.send_header('Accept-Ranges', 'bytes')
        self.end_headers()
        self._range_remaining = end - start + 1
        return f

    def copyfile(self, source, outputfile):
        remaining = getattr(self, '_range_remaining', None)
        if remaining is None:
            return super().copyfile(source, outputfile)
        self._range_remaining = None
        while remaining > 0:
            chunk = source.read(min(64 * 1024, remaining))
            if not chunk:
                break
            outputfile.write(chunk)
            remaining -= len(chunk)

    def end_headers(self):
        # phones cache aggressively; keep review builds fresh
        self.send_header('Cache-Control', 'no-cache')
        self.send_header('Access-Control-Allow-Origin', '*')
        super().end_headers()


if __name__ == '__main__':
    os.chdir(ROOT)
    RangeHandler.extensions_map.update({'.mjs': 'text/javascript', '.woff2': 'font/woff2', '.webm': 'video/webm'})
    print(f'LAN server on http://0.0.0.0:{PORT}/ root={ROOT}')
    ThreadingHTTPServer(('0.0.0.0', PORT), RangeHandler).serve_forever()

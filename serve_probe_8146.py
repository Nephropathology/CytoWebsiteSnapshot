# Probe/static server on 127.0.0.1:8146, serving the PROJECT ROOT.
#
# Why this file exists (created 2026-08-04 after the second post-reboot rediscovery):
# every scripts/_verify-*.mjs probe hardcodes http://127.0.0.1:8146 and the pre-commit
# hook runs them, so when this port is down EVERY commit blocks on phantom probe FAILs.
# Restoring it is the first post-reboot action. This is the durable launcher, so it
# does not have to be reinvented each time.
#
# It reuses serve_lan.py's RangeHandler (HTTP 206 support - the video elements need it,
# and CDP/puppeteer will not decode without it). Localhost-only: the LAN/phone-review
# server is the separate one on 8155 (`python serve_lan.py`), which also owns
# POST /save-variant. Both can run at once; they share a root and a handler.
import os
import sys
from http.server import ThreadingHTTPServer

from serve_lan import ROOT, RangeHandler

PORT = 8246  # snapshot copy: 8146 is owned by the web worker's probe server on the OLD folder


class ProbeServer(ThreadingHTTPServer):
    # MEASURED 2026-08-04: with the stdlib default (allow_reuse_address = 1) a SECOND
    # run of this script on Windows binds 8146 again and prints success - SO_REUSEADDR
    # there permits hijacking a port that is already listening. Two competing servers on
    # one port is exactly the kind of silent split-brain that makes probe results
    # irreproducible. Refuse instead, and say so.
    allow_reuse_address = False


if __name__ == '__main__':
    os.chdir(ROOT)
    RangeHandler.extensions_map.update({'.mjs': 'text/javascript', '.woff2': 'font/woff2', '.webm': 'video/webm'})
    try:
        httpd = ProbeServer(('127.0.0.1', PORT), RangeHandler)
    except OSError as e:
        print(f'REFUSING TO START: 127.0.0.1:{PORT} is already in use ({e}). '
              f'A probe server is presumably already up; check with `netstat -ano -p tcp`.', file=sys.stderr)
        raise SystemExit(1)
    print(f'probe server on http://127.0.0.1:{PORT}/ root={ROOT}', flush=True)
    httpd.serve_forever()

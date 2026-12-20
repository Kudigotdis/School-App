#!/usr/bin/env python3
"""serve.py - local static server for this project (replaces `python -m http.server`).

Every response carries Cache-Control: no-store / Pragma: no-cache / Expires: 0,
so the browser re-fetches HTML, JS and JSON on each navigation. Edit a file,
tap the link, see the change - no manual refresh and no cache clearing.

Also refuses to stack a second server on an already-listening port.

Usage:  python serve.py [port]      (default port 8080)
Stdlib only - no packages to install.
"""
import functools
import os
import socket
import sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

ROOT = os.path.dirname(os.path.abspath(__file__))


class NoCacheHandler(SimpleHTTPRequestHandler):
    """Static file handler that tells the browser not to reuse anything."""

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0')
        self.send_header('Pragma', 'no-cache')
        self.send_header('Expires', '0')
        super().end_headers()


def listener_on(port):
    """True if something is already accepting connections on this port."""
    for host in ('127.0.0.1', '::1'):
        try:
            with socket.create_connection((host, port), timeout=0.4):
                return True
        except OSError:
            pass
    return False


def main():
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8080

    if listener_on(port):
        print(f'Port {port} already has a server listening.')
        print(f'That server is being reused: http://localhost:{port}/index.html')
        print('Close its window (Ctrl+C) first to switch to the no-store server.')
        return 1

    handler = functools.partial(NoCacheHandler, directory=ROOT)
    httpd = ThreadingHTTPServer(('', port), handler)
    httpd.daemon_threads = True
    print(f'Serving {ROOT}')
    print(f'http://localhost:{port}/index.html  (no-store: edits show on the next tap)')
    print('Press Ctrl+C to stop.')
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print('\nStopped.')
    finally:
        httpd.server_close()
    return 0


if __name__ == '__main__':
    sys.exit(main())

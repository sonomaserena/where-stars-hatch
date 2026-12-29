"""Build and photograph a private Test room garden on loopback."""
import argparse
import re
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from shutil import which
from subprocess import run
from threading import Thread
from urllib.parse import urlencode

from playwright.sync_api import sync_playwright

game = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('hair')
parser.add_argument('haircolour')
parser.add_argument('view', choices=['front', 'side', 'back'], nargs='?', default='front')
parser.add_argument('--skin', help='Skin key from src/core/you.js')
args = parser.parse_args()
if not all(re.fullmatch(r'[a-z0-9-]+', key) for key in (args.hair, args.haircolour, args.skin or 'very-light')):
    parser.error('Use hairstyle, colour and skin keys from src/core/you.js')
query = urlencode(dict(snap='hair', **{k: v for k, v in vars(args).items() if v is not None}))
run(['node', 'build.mjs', '--host'], cwd=game, check=True)


class Handler(SimpleHTTPRequestHandler):
    def log_request(self, *args):
        pass


with ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=str(game / 'dist-host'))) as server, sync_playwright() as pw:
    Thread(target=server.serve_forever, daemon=True).start()
    browser = pw.chromium.launch(executable_path=which('chromium'), args=['--enable-unsafe-swiftshader', '--use-angle=swiftshader'])
    page = browser.new_page(viewport={'width': 800, 'height': 800})
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.route('**/favicon.ico', lambda route: route.fulfill(status=204))
    page.goto(f'http://127.0.0.1:{server.server_port}/?{query}')
    page.wait_for_function("""!document.getElementById('error').hidden || window.__wsh?.T.playerReady && __wsh.T.firstFrame &&
        document.getElementById('title').hidden""", timeout=120000)
    page.evaluate('new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())))')
    if errors or page.evaluate("document.getElementById('menu-btn').getClientRects().length || !document.getElementById('error').hidden"):
        raise RuntimeError(errors or 'Garden UI still visible')
    suffix = f'-{args.skin}' if args.skin else ''
    output = f'{args.hair}-{args.haircolour}-{args.view}{suffix}.png'
    page.screenshot(path=output, timeout=120000)
    print(f'?{query} → {output}')
    browser.close()
    server.shutdown()

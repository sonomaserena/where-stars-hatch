"""Build and photograph a private Test room garden on loopback."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from shutil import which
from subprocess import run
from threading import Thread

from playwright.sync_api import sync_playwright

game = Path(__file__).resolve().parents[1]


class Handler(SimpleHTTPRequestHandler):
    def log_request(self, *args):
        pass


def capture(query, output, pose=None):
    run(['node', 'build.mjs', '--host'], cwd=game, check=True)
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=str(game / 'dist-host'))) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=which('chromium'), args=['--enable-unsafe-swiftshader', '--use-angle=swiftshader'])
        page = browser.new_page(viewport={'width': 800, 'height': 800})
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.route('**/favicon.ico', lambda route: route.fulfill(status=204))
        page.add_init_script("window.addEventListener('error', () => { window.snapshotFailed = true })")
        page.goto(f'http://127.0.0.1:{server.server_port}/?{query}')
        page.wait_for_function("""pose => window.snapshotFailed || !document.getElementById('error').hidden || window.__wsh?.T.playerReady && __wsh.T.firstFrame &&
            document.getElementById('title').hidden && (!pose || __wsh.parts.player.state.clip === pose)""", arg=pose, timeout=300000)
        page.evaluate('new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())))')
        if errors or page.evaluate("document.getElementById('menu-btn').getClientRects().length || !document.getElementById('error').hidden"):
            raise RuntimeError(errors or 'Garden UI still visible')
        page.screenshot(path=output, timeout=300000)
        print(f"?{query} → {output}", flush=True)
        browser.close()
        server.shutdown()

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE);
const [build, output, ...previews] = process.argv.slice(2);

async function run() {
  const browser = await chromium.launch({
    executablePath: '/usr/bin/chromium', headless: true,
    args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']
  });
  const results = { browser: await browser.version(), mode: 'Chromium SwiftShader touch emulation', build, runs: [] };
  try {
    for (const preview of previews) {
      const [label, url] = preview.split('=');
      const context = await browser.newContext({
        viewport: { width: 375, height: 547 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true
      });
      const page = await context.newPage();
      const errors = [], requests = [], browserIconMessages = [];
      page.on('pageerror', (error) => errors.push(error.message));
      page.on('console', (message) => {
        if (message.type() !== 'error') return;
        const { url: resource } = message.location();
        if (resource === new URL('/favicon.ico', url).href) browserIconMessages.push(message.text());
        else errors.push(message.text());
      });
      page.on('request', (request) => requests.push(request.url()));
      const evidence = { label, url, errors, requests, browserIconMessages, states: {} };
      results.runs.push(evidence);
      async function read(label, count, color, height) {
        const snapshot = await page.evaluate(() => window.gate1Snapshot());
        evidence.states[label] = snapshot;
        assert.equal(snapshot.build, build);
        assert.equal(snapshot.engine, '2.24.2');
        assert.equal(snapshot.backend, 'webgl2');
        assert.match(snapshot.gl, /^WebGL 2\.0/);
        assert.equal(snapshot.count, count);
        assert.equal(await page.locator('#count').textContent(), String(count));
        assert.equal(snapshot.color, color);
        assert.equal(snapshot.dpr, 2);
        assert.deepEqual(snapshot.viewport, [375, height]);
        assert.deepEqual(snapshot.render, [375, height]);
        assert.deepEqual(snapshot.meshes, [
          { name: 'egg', vertices: 1617, indices: 9216 },
          { name: 'ground', vertices: 2425, indices: 13824 }
        ]);
        assert.match(await page.locator('#build').textContent(), new RegExp(build));
      }

      await page.goto(url);
      await page.waitForFunction(() => typeof window.gate1Snapshot === 'function');
      await read('initial', 0, '#C58A32', 547);
      if (label === 'A' || label === 'B') {
        await page.screenshot({ path: path.join(output, label + '-amber.png'), scale: 'css' });
      }
      await page.touchscreen.tap(32, 185);
      await read('outside', 0, '#C58A32', 547);
      await page.touchscreen.tap(187, 240);
      await page.waitForFunction(() => window.gate1Snapshot().count === 1);
      await read('firstTap', 1, '#327AC5', 547);
      if (label === 'A' || label === 'B') {
        await page.screenshot({ path: path.join(output, label + '-blue.png'), scale: 'css' });
      }
      await page.touchscreen.tap(187, 240);
      await read('repeatedTap', 1, '#327AC5', 547);
      await page.reload();
      await page.waitForFunction(() => typeof window.gate1Snapshot === 'function');
      await read('reload', 0, '#C58A32', 547);
      await page.setViewportSize({ width: 375, height: 667 });
      await page.waitForFunction(() => window.gate1Snapshot().render[1] === 667);
      await read('resized', 0, '#C58A32', 667);
      if (label === 'A') {
        await page.screenshot({ path: path.join(output, 'A-667-amber.png') });
      }
      await page.touchscreen.tap(187, 300);
      await page.waitForFunction(() => window.gate1Snapshot().count === 1);
      await read('resizedTap', 1, '#327AC5', 667);
      if (label === 'A') {
        await page.screenshot({ path: path.join(output, 'A-667-blue.png') });
      }
      assert.deepEqual(errors, []);
      assert.deepEqual([...new Set(requests)].sort(), [url, new URL('app.js', url).href].sort());
      await context.close();
    }
  } finally {
    fs.writeFileSync(path.join(output, 'browser.json'), JSON.stringify(results, null, 2) + '\n');
    await browser.close();
  }
}
run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

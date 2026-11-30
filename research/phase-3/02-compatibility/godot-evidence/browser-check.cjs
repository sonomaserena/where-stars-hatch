const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { performance } = require('node:perf_hooks');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE);
const [build, output, ...previews] = process.argv.slice(2);

async function check(browser, evidence) {
  const { label, url } = evidence;
  const context = await browser.newContext({
    viewport: { width: 375, height: 547 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true
  });
  try {
    const page = await context.newPage();
    page.on('pageerror', error => evidence.errors.push(error.message));
    page.on('console', message => {
      if (message.type() === 'error') evidence.errors.push(message.text());
      if (message.type() === 'warning') evidence.warnings.push(message.text());
    });
    page.on('request', request => evidence.requests.push(request.url()));
    page.on('requestfailed', request => evidence.errors.push(`${request.url()}: ${request.failure()?.errorText}`));
    page.on('response', response => {
      if (response.status() >= 400) evidence.errors.push(`${response.status()} ${response.url()}`);
    });
    const waitForState = (count, height) => page.waitForFunction(([count, height]) => {
      const snapshot = window.gate1Snapshot?.();
      return snapshot?.count === count && snapshot.engineViewport[1] === height;
    }, [count, height], { timeout: 25000 });
    async function read(label, count, color, height) {
      await waitForState(count, height);
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      const snapshot = await page.evaluate(() => window.gate1Snapshot());
      evidence.states[label] = snapshot;
      assert.equal(snapshot.build, build);
      assert.equal(snapshot.engine, '4.7.2-stable (official)');
      assert.equal(snapshot.renderer, 'gl_compatibility');
      assert.equal(snapshot.backend, 'webgl2');
      assert.match(snapshot.gl, /^WebGL 2\.0/);
      assert.equal(snapshot.crossOriginIsolated, false);
      assert.equal(snapshot.count, count);
      assert.equal(await page.locator('#count').textContent(), String(count));
      assert.equal(snapshot.color, color);
      assert.equal(snapshot.dpr, 2);
      for (const size of [snapshot.viewport, snapshot.render, snapshot.engineViewport]) {
        assert.deepEqual(size, [375, height]);
      }
      assert.deepEqual(snapshot.meshes, [
        { name: 'egg', vertices: 1617, indices: 9216 },
        { name: 'ground', vertices: 2425, indices: 13824 }
      ]);
      assert.match(await page.locator('#build').textContent(), new RegExp(build));
    }
    async function capture(suffix) {
      if (label === 'A' || label === 'B') {
        await page.screenshot({ path: path.join(output, `${label}-${suffix}.png`), scale: 'css' });
      }
    }

    const amber = '#C58A32';
    const blue = '#327AC5';
    const start = performance.now();
    await page.goto(url);
    await waitForState(0, 547);
    evidence.firstReadyMs = Math.round(performance.now() - start);
    await read('initial', 0, amber, 547);
    await capture('amber');

    await page.touchscreen.tap(32, 185);
    await read('outside', 0, amber, 547);
    await page.touchscreen.tap(187, 240);
    await read('firstTap', 1, blue, 547);
    await capture('blue');
    await page.touchscreen.tap(187, 240);
    await read('repeatedTap', 1, blue, 547);
    await page.reload();
    await read('reload', 0, amber, 547);

    await page.setViewportSize({ width: 375, height: 667 });
    await read('resized', 0, amber, 667);
    await capture('667-amber');
    await page.touchscreen.tap(187, 300);
    await read('resizedTap', 1, blue, 667);
    await capture('667-blue');
    assert.deepEqual(evidence.errors, []);
    const base = new URL(url);
    assert.ok(evidence.requests.every(request => {
      const resource = new URL(request);
      return resource.origin === base.origin &&
        (resource.protocol === 'blob:' || resource.pathname.startsWith(base.pathname));
    }));
  } finally {
    await context.close();
  }
}

async function run() {
  const browser = await chromium.launch({
    executablePath: '/usr/bin/chromium', headless: true,
    args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']
  });
  const results = { browser: await browser.version(), mode: 'Chromium SwiftShader touch emulation', build, runs: [] };
  try {
    for (const preview of previews) {
      const [label, url] = preview.split('=');
      const evidence = { label, url, errors: [], warnings: [], requests: [], states: {} };
      results.runs.push(evidence);
      await check(browser, evidence);
    }
  } finally {
    fs.writeFileSync(path.join(output, 'browser.json'), JSON.stringify(results, null, 2) + '\n');
    await browser.close();
  }
}

run().catch(error => {
  console.error(error);
  process.exitCode = 1;
});

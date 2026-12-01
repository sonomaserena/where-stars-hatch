const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');

const playwright = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const [, , url, directory, phase = 'baseline'] = process.argv;
const spec = require('../../../../research/phase-3/03-assets/fixture-manifest.json');
const neutral = 'neutral';
const ready = async page => {
  await page.waitForFunction(() => window.p3Probe || document.querySelector('#status').textContent.includes('failed'),
    undefined, { timeout: 30000 });
  if (!(await page.evaluate(() => Boolean(window.p3Probe)))) throw new Error(await page.locator('#measurements').textContent());
};
const snapshot = page => page.evaluate(() => p3Probe.snapshot());
const call = (page, method, ...args) => page.evaluate(([name, values]) => p3Probe[name](...values), [method, args]);
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

async function capture(page, name, kind) {
  const encoded = kind ? await call(page, 'diagnostic', kind) : await call(page, 'capture');
  const png = Buffer.from(encoded, 'base64');
  fs.writeFileSync(path.join(directory, name + '.png'), png);
  return createHash('sha256').update(png).digest('hex');
}

async function baseline(page, result) {
  result.initial = await snapshot(page);
  result.rest = await call(page, 'pose');
  result.captures = [];
  for (const fixture of ['knight', 'textile', 'environment']) {
    for (const distance of ['close', 'gameplay']) {
      for (const lighting of ['neutral', 'dusk']) {
        await call(page, 'view', fixture, distance, lighting);
        const name = [fixture, distance, lighting].join('-');
        const sha256 = await capture(page, name);
        const { displayed, camera, viewport, lighting: nativeLighting } = await snapshot(page);
        result.captures.push({ name, sha256, displayed, camera, viewport, nativeLighting });
      }
    }
  }

  await call(page, 'view', 'knight', 'gameplay', neutral);
  result.samples = [];
  for (const clip of spec.assets['kaykit-knight'].animation_reference.clips) {
    for (const [requested, ...expected] of clip.samples) {
      const measured = await call(page, 'sample', clip.name, requested);
      const actual = [measured.joints.hips[1], measured.joints['hand.r'][2], measured.joints['foot.l'][1],
        measured.min[1], measured.max[1]];
      result.samples.push({ clip: clip.name, requested, timeErrorS: measured.seconds - requested, expected,
        measured, absoluteErrorsM: actual.map((value, i) => Math.abs(value - expected[i])) });
      if ((clip.name === 'Interact' && requested === 0.65) || (clip.name === 'Walking_A' && requested > 0 && requested < 0.9)) {
        await capture(page, clip.name + '-' + requested.toFixed(3));
        await call(page, 'view', 'knight', 'close', neutral);
        await capture(page, clip.name + '-close-' + requested.toFixed(3));
        await call(page, 'view', 'knight', 'gameplay', neutral);
      }
    }
  }
  result.playback = [];
  async function playState(label) {
    const s = await snapshot(page);
    result.playback.push({ label, state: s.state, activeAnimations: s.activeAnimations });
  }
  for (const clip of ['Idle', 'Walking_A']) {
    await call(page, 'play', clip);
    await wait(300);
    await playState(clip + ' 300ms');
    await wait(1000);
    await playState(clip + ' 1300ms');
  }
  await call(page, 'play', 'Idle');
  await call(page, 'play', 'Interact');
  await wait(450);
  await playState('Interact 450ms');
  await wait(1100);
  await playState('Interact 1550ms');
}

async function diagnostics(page, result) {
  result.checks = [];
  for (const lighting of ['neutral', 'dusk']) {
    await call(page, 'view', 'textile', 'close', lighting);
    const before = await capture(page, lighting + '-baseline');
    const normalOff = await capture(page, lighting + '-normal-off', 'normal-off');
    const restoredNormal = await capture(page, lighting + '-restored-normal');
    const roughness075 = await capture(page, lighting + '-roughness-075', 'roughness-075');
    const restoredRoughness = await capture(page, lighting + '-restored-roughness');
    result.checks.push({ lighting, before, normalOff, restoredNormal, roughness075, restoredRoughness });
  }
}

(async () => {
  if (!['baseline', 'diagnostics', 'touch', 'default', 'reimport'].includes(phase)) throw new Error('Unknown phase');
  fs.mkdirSync(path.dirname(directory), { recursive: true });
  fs.mkdirSync(directory);
  const browser = await playwright.chromium.launch({
    executablePath: process.env.CHROMIUM || '/usr/bin/chromium', headless: true,
    args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  });
  const result = { phase, browser: browser.version(), mode: 'Headless Chromium, SwiftShader, touch/mobile emulated viewport',
    console: [], errors: [], requests: [] };
  const ctx = await browser.newContext({ viewport: { width: 375, height: 547 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  try {
    const page = await ctx.newPage();
    page.on('console', msg => result.console.push({ level: msg.type(), text: msg.text() }));
    page.on('pageerror', error => result.errors.push(error.message));
    page.on('requestfailed', request => result.errors.push(request.url() + ' ' + request.failure()?.errorText));
    page.on('response', response => result.requests.push({ url: response.url(), status: response.status() }));
    if (phase === 'default') {
      await page.goto(url);
      await page.locator('#lighting').tap({ timeout: 30000 });
      await page.locator('#motion').selectOption('Interact');
      await page.waitForFunction(() => document.querySelector('#motion').value === 'Idle');
      await page.locator('#motion').selectOption('Walking_A');
      await page.locator('#motion').selectOption('Interact');
      await page.waitForFunction(() => document.querySelector('#motion').value === 'Idle');
      await page.locator('#fixture').selectOption('textile');
      await page.locator('#distance').tap();
      await page.locator('#status').tap();
      result.visible = await page.locator('main').innerText();
      await page.screenshot({ path: path.join(directory, 'portrait.png') });
      if (result.errors.length) process.exitCode = 1;
      return;
    }
    await page.goto(url + '?inspect=1');
    await ready(page);
    if (phase === 'baseline') await baseline(page, result);
    else if (phase === 'diagnostics') await diagnostics(page, result);
    else {
      result.initial = await snapshot(page);
      await page.locator('#lighting').tap();
      result.tapped = await snapshot(page);
      await page.reload();
      await ready(page);
      result.refreshed = await snapshot(page);
      if (result.tapped.state.lighting !== 'dusk' || result.refreshed.state.lighting !== 'neutral')
        throw new Error('Unexpected touch or refresh state');
    }
  } catch (error) {
    result.errors.push(error.message);
    const page = ctx.pages()[0];
    if (page) await page.screenshot({ path: path.join(directory, 'failure.png') }).catch(() => {});
    process.exitCode = 1;
  } finally {
    fs.writeFileSync(path.join(directory, phase + '.json'), JSON.stringify(result, null, 2) + '\n');
    await browser.close();
  }
  if (result.errors.length) process.exitCode = 1;
})().catch(error => { console.error(error); process.exitCode = 1; });

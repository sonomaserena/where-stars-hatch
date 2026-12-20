import puppeteer from 'puppeteer-core'; import { spawn } from 'child_process'; import { writeFileSync } from 'fs';
const srv = spawn('python3', ['-m', 'http.server', '8765', '--bind', '127.0.0.1'], { stdio: 'ignore' }); await new Promise(r => setTimeout(r, 800));
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try { const p = await b.newPage(); p.on('console', m => m.type() === 'error' && console.log('page:', m.text()));
  await p.goto('http://127.0.0.1:8765/compare.html'); await p.waitForFunction('window.__result', { timeout: 240000 });
  const r = await p.evaluate('window.__result'); if (r.error) { console.log(r.error); process.exit(1); }
  console.table(r.report); writeFileSync('shots.json', JSON.stringify({ A: r.A, B: r.B, names: r.report.map(x => x.pose) }));
} finally { await b.close(); srv.kill(); }

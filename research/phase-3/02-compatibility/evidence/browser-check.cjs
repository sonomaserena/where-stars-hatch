const {chromium}=require('/workspace/astral-bloom/node_modules/playwright');
const fs=require('fs');
(async()=>{
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const results={browser:await browser.version(),mode:'headless Chromium SwiftShader; synthetic viewport, not physical iPhone',runs:[]};
for(const label of ['A','B']){
const context=await browser.newContext({viewport:{width:375,height:667},deviceScaleFactor:2,hasTouch:true,isMobile:true});
const page=await context.newPage();const errors=[],requests=[];
page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>requests.push(r.url()));
await page.goto('http://127.0.0.1:8765/'+label+'/experiments/phase-3/gate-1/babylon/dist/');
await page.waitForFunction(()=>window.gate1Snapshot);
await page.waitForTimeout(700);
const before=await page.evaluate(()=>gate1Snapshot());
await page.screenshot({path:'/workspace/where-stars-hatch/research/phase-3/02-compatibility/evidence/'+label+'-amber.png'});
await page.touchscreen.tap(187,300);
await page.waitForTimeout(300);
const after=await page.evaluate(()=>gate1Snapshot());
await page.screenshot({path:'/workspace/where-stars-hatch/research/phase-3/02-compatibility/evidence/'+label+'-blue.png'});
await page.touchscreen.tap(187,300);
const repeated=await page.evaluate(()=>gate1Snapshot());
await page.reload();await page.waitForFunction(()=>window.gate1Snapshot);
const reload=await page.evaluate(()=>gate1Snapshot());
await page.setViewportSize({width:375,height:550});await page.waitForTimeout(200);
const smaller=await page.evaluate(()=>gate1Snapshot());
results.runs.push({label,before,after,repeated,reload,smaller,errors,requests});
await context.close();
}
await browser.close();
fs.writeFileSync('/workspace/where-stars-hatch/research/phase-3/02-compatibility/evidence/browser.json',JSON.stringify(results,null,2));
console.log(JSON.stringify(results,null,2));
if(results.runs.some(r=>r.before.count!==0||r.after.count!==1||r.after.color!=='#327AC5'||r.repeated.count!==1||r.reload.count!==0||r.errors.length)) process.exitCode=1;
})();

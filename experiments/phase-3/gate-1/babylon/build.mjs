import { build } from 'esbuild';
import { createHash } from 'node:crypto';
import { readFileSync, mkdirSync, rmSync, copyFileSync, writeFileSync } from 'node:fs';
const inputs=['package.json','package-lock.json','scene.json','index.html','main.js','build.mjs'];
const h=createHash('sha256');for(const f of inputs){h.update(f+'\0');h.update(readFileSync(f));}
const source=h.digest('hex');
rmSync('dist',{recursive:true,force:true});mkdirSync('dist');
await build({entryPoints:['main.js'],outfile:'dist/app.js',bundle:true,minify:true,legalComments:'eof',target:['safari15'],define:{BUILD_ID:JSON.stringify('P3-02A-'+source.slice(0,12))}});
copyFileSync('index.html','dist/index.html');
copyFileSync('node_modules/@babylonjs/core/license.md','dist/BABYLON-LICENSE.txt');
copyFileSync('node_modules/@babylonjs/core/NOTICE.md','dist/BABYLON-NOTICE.txt');
writeFileSync('dist/build.json',JSON.stringify({source,inputs,engine:'@babylonjs/core@9.38.0',bundler:'esbuild@0.27.0'},null,2)+'\n');
console.log(JSON.stringify({source,build:'P3-02A-'+source.slice(0,12)}));

export function validateLibrary(lib,profiles){
 const errors=[];const hex=v=>typeof v==="string"&&/^#[0-9a-f]{6}$/i.test(v);const unit=v=>Number.isFinite(v)&&v>=0&&v<=1;
 for(const [key,value] of Object.entries(lib.palette??{}))if(!hex(value))errors.push("Invalid palette "+key);
 if(!Object.keys(lib.recipes??{}).length)errors.push("No recipes");
 for(const [key,m] of Object.entries(lib.recipes??{})){
  if(!hex(m.baseColor))errors.push(key+" invalid baseColor");
  for(const p of ["roughness","metallic","variation","bumpStrength","bumpDistance"])if(!unit(m[p]))errors.push(key+" invalid "+p);
  if(!Number.isFinite(m.noiseScale)||m.noiseScale<=0||!Number.isFinite(m.detail)||m.detail<0||m.detail>15)errors.push(key+" invalid noise");
  if(!["noise","weave","grain"].includes(m.pattern)||!m.usage)errors.push(key+" missing pattern/usage");
 }
 for(const season of ["spring","summer","autumn","winter"]) {const s=lib.seasons?.[season];if(!s||!hex(s.foliage)||!hex(s.grass)||!s.direction)errors.push("Invalid season "+season);}
 for(const phase of ["morning","afternoon","dusk","night"]){const p=profiles.dayPhases?.[phase];if(!p||!hex(p.key)||!hex(p.fill)||!p.intent)errors.push("Invalid day phase "+phase);}
 for(const name of ["baseline","detail","fallback"]){const p=profiles.profiles?.[name];if(!p){errors.push("Missing profile "+name);continue}for(const k of ["textureMax","heroTextureMax","shadowMap"])if(![128,256,512,1024,2048,4096].includes(p[k]))errors.push(name+" invalid "+k);if(p.heroTextureMax<p.textureMax||!Number.isFinite(p.maxPixelRatio)||p.maxPixelRatio<.5||p.maxPixelRatio>3||typeof p.bloom!=="boolean"||typeof p.screenSpaceAO!=="boolean")errors.push(name+" invalid quality limits");}
 return {ok:!errors.length,errors};
}
export function roughnessToGloss(roughness,glossInvert=false){if(!Number.isFinite(roughness)||roughness<0||roughness>1)throw Error("Roughness outside 0..1");return glossInvert?roughness:1-roughness;}

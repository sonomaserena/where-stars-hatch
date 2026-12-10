import {readFileSync} from "node:fs";
import {validateLibrary,roughnessToGloss} from "../materials/contract.mjs";
const library=JSON.parse(readFileSync(new URL("../materials/library.json",import.meta.url),"utf8"));
const profiles=JSON.parse(readFileSync(new URL("../rendering/quality-profiles.json",import.meta.url),"utf8"));
function test(lib,profiles,validate,convert){let count=0;const check=(b,n)=>{if(!b)throw Error(n);count++};check(validate(lib,profiles).ok,"valid library");const bad=JSON.parse(JSON.stringify(lib));bad.recipes["needle-felt"].roughness=2;check(!validate(bad,profiles).ok,"roughness");bad.recipes["needle-felt"].roughness=.8;bad.seasons.winter.grass="invalid";check(!validate(bad,profiles).ok,"season");const q=JSON.parse(JSON.stringify(profiles));q.profiles.detail.textureMax=300;check(!validate(lib,q).ok,"texture size");check(convert(0)===1,"smooth");check(convert(1)===0,"rough");check(convert(.8,true)===.8,"import inversion");let threw=false;try{convert(-1)}catch{threw=true}check(threw,"invalid roughness");return count;}
console.log("PASS "+test(library,profiles,validateLibrary,roughnessToGloss)+" visual contract assertions");

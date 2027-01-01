// The Axolotl Budling's studio page behind a private link, as the game is (D-034, game/worker/gate.js). The key is the Worker secret GATE_KEY.
// Opening the link sets a cookie and drops the key from the address. Everyone else gets "Not found". With no key, nobody gets in.
import PAGE from './index.html';
const QUIET={'X-Robots-Tag':'noindex, nofollow','Referrer-Policy':'no-referrer','Cache-Control':'no-store'};
const no=()=>new Response('Not found',{status:404,headers:{...QUIET,'Content-Type':'text/plain'}});
const pass=async k=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('wsh-axolotl-budling:'+k)))].map(b=>b.toString(16).padStart(2,'0')).join('');
const same=(a,b)=>{if(a.length!==b.length)return false;let x=0;for(let i=0;i<a.length;i++)x|=a.charCodeAt(i)^b.charCodeAt(i);return x===0};
export default{async fetch(q,env){const key=env.GATE_KEY;if(!key||key.length<24)return no();const u=new URL(q.url),want=await pass(key),k=u.searchParams.get('k');if(u.pathname!=='/')return no();
  if(k!==null)return same(await pass(k),want)?new Response(null,{status:302,headers:{...QUIET,Location:'/','Set-Cookie':`budling=${want}; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=31536000`}}):no();
  const c=(q.headers.get('Cookie')||'').split(/;\s*/).find(c=>c.startsWith('budling='));if(!c||!same(c.slice(8),want))return no();
  return new Response(PAGE,{headers:{...QUIET,'Content-Type':'text/html; charset=utf-8'}})}};

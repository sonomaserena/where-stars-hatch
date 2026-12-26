// The diagonal yarn painting from ARC-018 (nest-in-room.js).
const seeded=s=>()=> (s=s*16807%2147483647)/2147483647, RAD=Math.PI/180;
  const wool = (g, n) => { const r = seeded(31); g.fillStyle = '#e2d6c8'; g.fillRect(0, 0, n, n); g.lineCap = 'round'; for (let i = 0; i < 9000; i++) { const x = r() * n, y = r() * n, l = n * (0.03 + 0.09 * r()), a = (45 + 26 * (r() - 0.5)) * RAD, k = r(); g.strokeStyle = k < 0.42 ? `rgba(120,82,56,${0.14 + 0.30 * r()})` : k < 0.86 ? `rgba(255,240,214,${0.2 + 0.4 * r()})` : `rgba(255,248,226,${0.2 + 0.5 * r()})`; g.lineWidth = n * (0.0010 + 0.0022 * r()); for (const [u, v] of [[0, 0], [n, 0], [-n, 0], [0, n], [0, -n]]) { if (x + u > n * 1.1 || x + u < -n * 0.1 || y + v > n * 1.1 || y + v < -n * 0.1) continue; g.beginPath(); g.moveTo(x + u, y + v); g.lineTo(x + u + Math.cos(a) * l, y + v + Math.sin(a) * l); g.stroke(); } } };

export function fabrics(pc,device,make,recipes){
  const c=document.createElement('canvas');
  c.width=c.height=1024; wool(c.getContext('2d'),1024);
  const yarn=new pc.Texture(device,{width:1024,height:1024,format:pc.PIXELFORMAT_SRGBA8,anisotropy:4});
  yarn.setSource(c);
  const woven={tile:1.55,paint:{map:yarn,tiling:new pc.Vec2(1.55,1.55)}};
  const painted=document.createElement('canvas');
  painted.width=painted.height=512;
  const g=painted.getContext('2d');
  g.fillStyle='#fff';g.fillRect(0,0,512,512);
  g.globalAlpha=.29;
  g.drawImage(recipes.sage[1].paint.map.getSource(),0,0);
  const sage=new pc.Texture(device,{width:512,height:512,format:pc.PIXELFORMAT_SRGBA8,anisotropy:4});
  sage.setSource(painted);
  return (color,type='FELT_BODY',tile=1)=>{
    const timber=type==='WOOD_PAINTED',stone=type==='STONE_COBBLE',cord=type==='YARN_BRAID';
    const key=timber?(color==='#8F825E'?'sage':'wood'):stone?'stone':type==='FELT_BODY'?'rose':null;
    const [id,opts]=key?recipes[key]:['MAT_'+type,cord?woven:{tile}];
    const m=make(id,{...opts,color,snow:0,vertexColor:true});
    // Garden turf and moss have their own dyes. Never inherit the last meadow draw.
    if(type==='MOSS_TERRAIN')m.setParameter('uSeasonTint',[1,1,1]);
    if(color==='#F4E6CE'){
      // The dark rose fibres are much stronger against undyed wool.
      m.diffuseMap=null;
      m.setParameter('uFleck',.46);
      m.setParameter('uGrainTake',1.15);
    }
    if(cord)m.bumpiness=1.25;
    // The paint is cool over the warm, dark wood. Let the cut ends
    // show through without multiplying the entire seat by brown.
    if(key==='sage'){
      m.diffuseMap=sage;
      m.setParameter('uCrevice',.26);
      m.bumpiness=.58;
      m.diffuse.r*=1.03;
      m.diffuse.b*=1.42;
      m.diffuse.g*=1.18;
    }
    if(stone)m.bumpiness*=3.6;
    if(key==='rose')m.bumpiness*=color==='#F4E6CE'?1.55:2.4;
    m.gloss=Math.max(.88,m.folk.roughness)/m.folk.mean;
    // Instanced scales differ along the three axes. Transform normals
    // with the inverse transpose so flattened petals light like cloth.
    const chunks=m.getShaderChunks(pc.SHADERLANGUAGE_GLSL);
    chunks.set('normalVS',`
      mat3 dNormalMatrix;
      vec3 getNormal(){
        dNormalMatrix=transpose(inverse(mat3(dModelMatrix)));
        return normalize(dNormalMatrix * getLocalNormal(vertex_normal));
      }`);
    m.update();
    return m;
  };
}

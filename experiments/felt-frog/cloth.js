// The frog's cloth, for the studio in game/src/render/felt.js: matted moss and olive felt, raised ochre spots, finer cream
// plush, and wet dark beads. No loose wool. Colours are WLD-005's own. The studio paints felt as it's seen, so nothing here has
// a roughness number: the wool takes no shine at all, and the beads take all of it.
const f3 = x => Number(x).toFixed(3), rgb = h => [1, 3, 5].map(i => f3(parseInt(h.slice(i, i + 2), 16) / 255)).join(',');
export const PALETTE = { moss: '#91AA78', olive: '#7C824D', ochre: '#D8B259', cream: '#FFF3DF', bead: '#3E302A' };
export const frogCloth = ({ VERT, skin, air }) => {
  // the rim is the brief's warm cream glow, a bit stronger than the hatchlings' so its outline reads against dark water
  const AIR = air({ dim: '.86,.80,.72', bright: '1.05,1.05,1.03', under: '.88,.86,.80', crease: '.58,.48,.34', rim: '1.,.955,.80', edge: '.46' });
  const COAT_VS = n => `attribute vec3 aPos;attribute vec3 aNor;attribute vec4 aCol;attribute vec4 aJ;attribute vec4 aW;attribute float aZ;attribute float aCut;
varying vec3 vP;varying vec3 vN;varying vec3 vW;varying vec4 vC;varying float vZ;varying float vS;varying vec3 m0;varying vec3 m1;varying vec3 m2;\n${VERT}${skin(n)}
void main(){vP=aPos;vN=aNor;vC=aCol;vZ=aZ;vS=aCut;mat4 S=skin(aJ,aW);mat3 M=mat3(matrix_model)*mat3(S);m0=M[0];m1=M[1];m2=M[2];vec4 w=matrix_model*(S*vec4(aPos,1.));vW=w.xyz;gl_Position=matrix_viewProjection*w;}`;
  const COAT_FS = P => `uniform sampler2D uTex;\nuniform vec3 view_position;\nvarying vec3 vP;varying vec3 vN;varying vec3 vW;varying vec4 vC;varying float vZ;varying float vS;varying vec3 m0;varying vec3 m1;varying vec3 m2;\n${AIR}
const vec3 MOSS=vec3(${rgb(PALETTE.moss)}),OLIVE=vec3(${rgb(PALETTE.olive)}),OCHRE=vec3(${rgb(PALETTE.ochre)}),CREAM=vec3(${rgb(PALETTE.cream)}),BEAD=vec3(${rgb(PALETTE.bead)});
float lip(float z){return z>.60?2.22-.36*(2.25-z):1.626-1.05*(.60-z);}   // the same line as lip() in frog.py
// a wet black bead: the sky as a broad soft window, the sun or moon as one hard point, and the lantern as another
vec3 glass(vec3 n,vec3 v){vec3 r=reflect(-v,n);float f=pow(1.-clamp(dot(n,v),0.,1.),3.);
 vec3 c=BEAD*mix(.52,1.55,smoothstep(.05,-.95,dot(n,uUp)))*uSky;            // light gathers low in a bead, opposite where it came in
 vec3 room=mix(vec3(.80,.78,.92),vec3(1.),.35)*mix(uSky,vec3(1.),.45);
 float win=smoothstep(.62,.88,dot(r,normalize(uLight+uUp*.35)));c=mix(c,room,win*.62);
 c+=vec3(1.,.98,.94)*pow(max(dot(r,uLight),0.),90.)*.95;
 vec3 l=uLamp.xyz-vW;c+=vec3(1.,.80,.46)*(pow(max(dot(r,normalize(l+1e-4)),0.),46.)*1.5*clamp(uLamp.w,0.,1.));
 return c+room*f*.22;}
void main(){vec3 n=normalize(vN),v=normalize(view_position-vW);mat3 M=mat3(m0,m1,m2);
 if(vZ>1.5&&vZ<2.5){gl_FragColor=vec4(min(glass(normalize(M*n),v),vec3(1.)),1.);return;}
 float body=1.-step(.5,vZ),rim=step(2.5,vZ);vec3 b=pow(abs(n),vec3(4.));b/=b.x+b.y+b.z;
 // the wool, at three sizes: strands, fine fuzz, and big soft lumps
 vec3 q=vP*.20;vec3 tx=texture2D(uTex,q.zy).xyz,ty=texture2D(uTex,q.xz+.37).xyz,tz=texture2D(uTex,q.xy+.71).xyz;
 vec3 g=(vec3(0.,tx.y-.5,tx.x-.5)*b.x+vec3(ty.x-.5,0.,ty.y-.5)*b.y+vec3(tz.x-.5,tz.y-.5,0.)*b.z)*2.;float h1=(tx.z*b.x+ty.z*b.y+tz.z*b.z)-.5;
 vec3 q2=vP*.52+.13;vec3 ux=texture2D(uTex,q2.zy).xyz,uy=texture2D(uTex,q2.xz).xyz,uz=texture2D(uTex,q2.xy).xyz;
 vec3 g2=(vec3(0.,ux.y-.5,ux.x-.5)*b.x+vec3(uy.x-.5,0.,uy.y-.5)*b.y+vec3(uz.x-.5,uz.y-.5,0.)*b.z)*2.;float h2=(ux.z*b.x+uy.z*b.y+uz.z*b.z)-.5;
 vec3 q3=vP*.11+.51;float h3=(texture2D(uTex,q3.zy,2.).z*b.x+texture2D(uTex,q3.xz,2.).z*b.y+texture2D(uTex,q3.xy,2.).z*b.z)-.5;
 // which felt this is: cream under the lip, ochre where a spot sits, each with a ragged woolly edge
 float under=body*smoothstep(.030,-.030,vP.y-lip(vP.z)+h1*.16*smoothstep(1.2,.4,vP.z)+h2*.03)*smoothstep(-1.35,-.95,vP.z);
 float sp=body*smoothstep(-.010,.012,vS+h2*.030),edge=body*(smoothstep(-.075,-.006,vS)-smoothstep(-.004,.030,vS));
 vec3 c=mix(vC.rgb,mix(OLIVE,MOSS,clamp(.08+h3*2.2+h1*1.7,0.,1.)),.50*(1.-smoothstep(.02,.16,vC.r-vC.g))*(1.-rim));
 c=mix(c,OCHRE,.50*smoothstep(-.02,.26,h3+h1*.55)*(1.-under)*(1.-rim)*step(vZ,1.5));      // stray ochre fibres worked into the green
 c=mix(c,CREAM,under);c=mix(c,OCHRE,max(sp,rim));float warm=max(sp,rim),toe=smoothstep(.06,.14,vC.r-vC.g)*(1.-body)*(1.-rim);
 float k=mix(h1*1.05+h2*.55,h2*mix(1.05,1.0,under)+h1*mix(.25,1.05,under),max(under,max(warm,toe)));                    // plush, spots and toes are finer wool than the back
 float comb=(texture2D(uTex,vec2(vP.x*.95+sin(vP.y*2.1+vP.x*1.3)*.10,vP.y*.24+vP.z*.12)).z+texture2D(uTex,vec2(vP.x*1.5+sin(vP.y*1.7)*.12+.4,vP.y*.33-vP.z*.10)).z)*.5-.5;k=mix(k,comb*1.5+h2*.35,under);
 vec3 dk=mix(vec3(.66,.60,.46),vec3(.87,.74,.60),under);dk=mix(dk,vec3(.80,.62,.36),max(warm,toe));vec3 li=mix(vec3(.86,.83,.50),vec3(1.,.985,.94),under);li=mix(li,vec3(.97,.84,.52),max(warm,toe));
 c=k<0.?mix(c,c*dk,clamp(-k*3.,0.,1.)*mix(1.,.80,under)):mix(c,li,clamp(k*2.4,0.,1.)*mix(.50,.72,under));
 float line=body*smoothstep(.042,.010,abs(vP.y-lip(vP.z)-.004+h2*.02))*smoothstep(.62,.95,vP.z);c=mix(c,c*vec3(.44,.38,.26),line*.80);
 vec3 no=(vec3(abs(vP.x),vP.yz)-vec3(${P.X.nose.map(f3).join(',')}))/vec3(.075,.055,.10);c=mix(c,vec3(.17,.16,.09),body*smoothstep(1.15,.55,length(no)));
 c*=1.-edge*.22;c*=mix(vec3(1.),vec3(1.045,.985,.90),(1.-under)*(1.-max(warm,toe)));c=mix(c,c*vec3(1.13,1.0,.80),${f3(P.X.gold||0)}*(1.-under)*(1.-max(warm,toe)));                                                                        // the little shadow a sewn-on patch throws
 vec3 bump=g*mix(1.35,.35,max(under,max(warm,toe)))+g2*mix(.55,.85,max(under,max(warm,toe)));vec3 nn=normalize(n+bump-n*dot(bump,n));
 vec3 N=normalize(M*nn);vec3 o=lit(c,N,vC.a,v);
 o=mix(o,o*vec3(1.03,.99,.93),under*(1.-smoothstep(.35,1.,.5+.5*dot(N,uLight))*vC.a));          // cream wool goes warm in the shade, never grey
 gl_FragColor=vec4(min(air(vW)*o,vec3(1.)),1.);}`;
  const SHADE_FS = `uniform vec3 uSky;\nuniform float uAir;\nvarying vec2 v;void main(){float r=length(v);float a=pow(max(0.,1.-r),1.2)*.50+smoothstep(.66,.15,r)*.24;gl_FragColor=vec4(vec3(.16,.17,.12)*uSky,a*(1.-uAir*.55));}`;
  return {
    bends: 0, COAT_VS, COAT_FS, SHADE_FS, start: { uAir: 0 },
    face: (P, { set, shade }) => more => { const a = more.air || 0, z = more.under || 0; set('uAir', a); shade.e.setLocalPosition(0, 0.02, z - 0.1); shade.e.setLocalScale(2.55 * (1 - a * 0.22), 1, 2.75 * (1 - a * 0.16)); },
  };
};

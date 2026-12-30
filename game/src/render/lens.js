// Photo mode's second look at the picture (D-136): Miniature Focus, the films, and stills bigger than the screen. Asleep, it costs nothing: the
// garden is drawn straight to the screen as it always was. Awake, the same drawing goes to one side first, sky and all, and comes back through here.
// The sums are core/lens.js.
import { FILMS, STILL } from '../core/lens.js';

const QUAD = 'attribute vec2 aPosition; varying vec2 at; void main(void) { at = aPosition * 0.5 + 0.5; gl_Position = vec4(aPosition, 0.0, 1.0); }';
const SEEN = `varying vec2 at; uniform sampler2D uPic, uSky; uniform highp sampler2D uDeep; uniform vec2 uClip; uniform vec4 uFocus; uniform float uEmpty;
vec3 picture(vec2 p) { vec4 c = texture2D(uPic, p); return c.rgb + texture2D(uSky, vec2(p.x, 1.0 - p.y)).rgb * (1.0 - c.a); }
float metres(float d) { return uClip.x * uClip.y / (uClip.y - d * (uClip.y - uClip.x)); }
// 0 sharp, 1 as soft as it goes, less than 0 in front of the subject. uFocus: how far off, how much either side is sharp, how fast it softens
float soft(vec2 p) { float d = texture2D(uDeep, p).r; if (d > 0.99999 && uEmpty < 0.5) return 0.0; float z = metres(d), x = z - uFocus.x; return clamp(sign(x) * max(0.0, abs(x) - uFocus.y) / z * uFocus.z, -1.0, 1.0); }
`;
// half the size: the picture, and in alpha how soft each spot is. Of four neighbours it keeps the sharpest, so the subject's edge stays put
const HALVE = SEEN + `uniform vec2 uDot; void main(void) { vec4 s = vec4(soft(at + uDot * vec2(-0.5, -0.5)), soft(at + uDot * vec2(0.5, -0.5)), soft(at + uDot * vec2(-0.5, 0.5)), soft(at + uDot * vec2(0.5, 0.5)));
  float k = abs(s.x) < abs(s.y) ? s.x : s.y, j = abs(s.z) < abs(s.w) ? s.z : s.w; gl_FragColor = vec4(picture(at), (abs(k) < abs(j) ? k : j) * 0.5 + 0.5); }`;
// a round, even blur, the shape a lens makes. What's sharp never bleeds into what's soft behind it; what's soft in front does lap over the edge
const BLUR = `varying vec2 at; uniform sampler2D uHalf; uniform vec2 uReach; void main(void) { vec4 c = texture2D(uHalf, at); float mine = c.a * 2.0 - 1.0, all = 1.0, front = 0.0; vec3 sum = c.rgb;
  for (int i = 0; i < 40; i++) { float r = sqrt((float(i) + 0.5) / 40.0), a = float(i) * 2.3999632; vec4 s = texture2D(uHalf, at + vec2(cos(a), sin(a)) * r * uReach); float k = s.a * 2.0 - 1.0, wide = abs(k); if (k > mine) wide = min(wide, abs(mine)); float m = smoothstep(r - 0.14, r + 0.14, wide + 0.02); sum += s.rgb * m; all += m; if (k < 0.0) front += m; }
  gl_FragColor = vec4(sum / all, min(1.0, front / 24.0)); }`;
const LAST = SEEN + `uniform sampler2D uSoft; uniform vec3 uShade, uLight; uniform vec4 uFilm; uniform vec4 uMore; uniform vec2 uGrain;
float speck(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
void main(void) { vec3 c = picture(at);
  if (uFocus.w > 0.5) { vec4 b = texture2D(uSoft, at); c = mix(c, b.rgb, max(smoothstep(0.05, 0.35, abs(soft(at))), smoothstep(0.08, 0.6, b.a))); }
  // the film: the same sum as develop() in core/lens.js. uFilm: colour kept, lamps, black lifted, how strong. uMore: grain, vignette, the picture's shape, lamps' own colour
  float L = dot(c, vec3(0.299, 0.587, 0.114)), warm = smoothstep(0.12, 0.45, c.r - c.b) * smoothstep(0.45, 0.85, L);
  vec3 y = mix(vec3(L), c, uFilm.x) * mix(mix(uShade, uLight, smoothstep(0.08, 0.85, L)), vec3(1.0), warm * uMore.w); y *= 1.0 + uFilm.y * warm; y = uFilm.z + y * (1.0 - uFilm.z); c = mix(c, y, uFilm.w);
  // grain: two sizes of speck, softest in the darks and the lights, redrawn twelve times a second like a puppet film
  if (uMore.x > 0.0) { vec2 g = at * vec2(uMore.z, 1.0) * uGrain.x; float n = speck(floor(g) + uGrain.y) * 0.6 + speck(floor(g * 0.5) + uGrain.y * 1.7) * 0.4 - 0.5; c += n * uMore.x * uFilm.w * (0.35 + 1.3 * L * (1.0 - L)); }
  // the garden's own dark corners, which are the page's on the screen and have to be put into a picture that's kept
  vec2 q = (at - vec2(0.5, 0.52)) / vec2(0.78, 0.74); float e = length(q) ; c = mix(c, vec3(0.180, 0.110, 0.227), uMore.y * (e < 0.88 ? 0.13 * clamp((e - 0.58) / 0.30, 0.0, 1.0) : 0.13 + 0.11 * clamp((e - 0.88) / 0.12, 0.0, 1.0)));
  gl_FragColor = vec4(c, 1.0); }`;
const PEEK = SEEN + 'uniform vec2 uSpot; void main(void) { float d = texture2D(uDeep, uSpot).r; vec4 e = fract(d * vec4(1.0, 255.0, 65025.0, 16581375.0)); gl_FragColor = d >= 1.0 ? vec4(1.0) : e - e.yzww * vec4(1.0 / 255.0, 1.0 / 255.0, 1.0 / 255.0, 0.0); }';

/** pc: what it needs of PlayCanvas. camera: the garden's. straight(fn): do this with shaders made on the spot, not off to one side */
export function lensStudio(pc, app, camera, straight) {
  const device = app.graphicsDevice, gl = device.gl, cam = camera.camera, value = (n, x) => device.scope.resolve(n).setValue(x);
  let passes = null, set = null, sky = null, want = null, wake = 0, broken = false, skyFor = '', seed = 0, clock = 0, still = null;
  function shaders() {
    if (passes || broken) return; passes = {}; for (const [k, code] of Object.entries({ HALVE, BLUR, LAST, PEEK })) { const p = passes[k] = new pc.RenderPassShaderQuad(device); p.name = 'lens ' + k; p.shader = pc.ShaderUtils.createShader(device, { uniqueName: 'lens-' + k, attributes: { aPosition: pc.SEMANTIC_POSITION }, vertexGLSL: QUAD, fragmentGLSL: code }); }
  }
  const made = () => !!passes && Object.values(passes).every(p => p.shader.ready || p.shader.impl.isLinked(device));
  const texture = (w, h, format, filter) => new pc.Texture(device, { name: 'lens', width: w, height: h, format, mipmaps: false, minFilter: filter, magFilter: filter, addressU: pc.ADDRESS_CLAMP_TO_EDGE, addressV: pc.ADDRESS_CLAMP_TO_EDGE });
  // what it draws into, made when it wakes and let go when it sleeps. keep: also somewhere to put a finished still
  function room(w, h, keep = false) {
    if (set && set.w === w && set.h === h && !!set.out === keep) return set; clear();
    const pic = texture(w, h, pc.PIXELFORMAT_RGBA8, pc.FILTER_LINEAR), deep = texture(w, h, pc.PIXELFORMAT_DEPTH, pc.FILTER_NEAREST), hw = Math.max(2, w >> 1), hh = Math.max(2, h >> 1), side = () => new pc.RenderTarget({ colorBuffer: texture(hw, hh, pc.PIXELFORMAT_RGBA8, pc.FILTER_LINEAR), depth: false });
    return set = { w, h, main: new pc.RenderTarget({ name: 'lens', colorBuffer: pic, depthBuffer: deep, samples: 4 }), half: side(), blur: side(), out: keep ? new pc.RenderTarget({ colorBuffer: texture(w, h, pc.PIXELFORMAT_RGBA8, pc.FILTER_LINEAR), depth: false }) : null };
  }
  function clear() { if (!set) return; if (cam.renderTarget === set.main) cam.renderTarget = null; for (const k of ['main', 'half', 'blur', 'out']) { set[k]?.destroyTextureBuffers(); set[k]?.destroy(); } set = null; }
  function backdrop(w, h, paint, key) {
    key = [w, h, key].join('/'); if (sky && key === skyFor) return; skyFor = key;
    if (!sky || sky.canvas.width !== w || sky.canvas.height !== h) { sky?.texture.destroy(); const canvas = document.createElement('canvas'); canvas.width = w; canvas.height = h; sky = { canvas, texture: texture(w, h, pc.PIXELFORMAT_RGBA8, pc.FILTER_LINEAR) }; }
    paint(sky.canvas.getContext('2d'), w, h); sky.texture.setSource(sky.canvas);
  }
  // copying the distances out leaves PlayCanvas mistaken about where it's drawing, so it's made to look again before each of these
  const run = (name, target) => { const p = passes[name]; device.activeFramebuffer = undefined; p.init(target); p.render(); device.activeFramebuffer = undefined; };
  function through(W, S, target) {
    const F = W.focus, film = W.film && FILMS[W.film.name] || FILMS.storybook, k = W.film?.strength ?? 0; value('uPic', S.main.colorBuffer); value('uDeep', S.main.depthBuffer); value('uSky', sky.texture); value('uClip', [cam.nearClip, cam.farClip]); value('uEmpty', W.stage ? 0 : 1);
    value('uFocus', F ? [F.at, F.crisp, F.open, 1] : [1, 1, 0, 0]);
    if (F) { S.main.resolve(false, true); value('uDot', [1 / S.w, 1 / S.h]); run('HALVE', S.half); value('uHalf', S.half.colorBuffer); value('uReach', [F.most * S.h / S.w, F.most]); run('BLUR', S.blur); }
    value('uSoft', (F ? S.blur : S.half).colorBuffer); value('uShade', film.shade); value('uLight', film.light); value('uFilm', [film.keep, film.lamps, film.lift, k]); value('uMore', [film.grain, W.corners ? 1 : 0, S.w / S.h, film.spare]); value('uGrain', [900, seed]); run('LAST', target);
  }
  // before the garden's drawn: to one side if anybody's using the lens, straight to the screen if not. Somebody else's target is left alone
  app.on('prerender', () => {
    if (still) return; const mine = set && cam.renderTarget === set.main; if (cam.renderTarget && !mine) return;
    if (!want || broken || !made()) { if (mine) cam.renderTarget = null; return; }
    const k = Math.min(1, STILL.small / Math.max(device.width, device.height)), w = Math.round(device.width * k), h = Math.round(device.height * k);      // no bigger than a still, on the biggest screens
    try { cam.renderTarget = room(w, h).main; backdrop(w, h, want.paint, want.sky); } catch (err) { console.error(err); fail(); }
  });
  app.on('postrender', () => { if (still || !want || !set || cam.renderTarget !== set.main) return; try { straight(() => through(want, set, null)); if (!set.sound) { set.sound = true; if (!whole(set)) fail(); } } catch (err) { console.error(err); fail(); } });
  function whole(S) { const was = gl.getParameter(gl.FRAMEBUFFER_BINDING); let ok = !gl.isContextLost(); for (const k of ['main', 'half', 'blur', 'out']) { const f = S[k]?.impl?._glFrameBuffer; if (f) { gl.bindFramebuffer(gl.FRAMEBUFFER, f); ok &&= gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE; } } gl.bindFramebuffer(gl.FRAMEBUFFER, was); return ok; }
  function fail() { broken = true; cam.renderTarget = null; clear(); want = null; }
  function pixels(target, w, h) { const data = new Uint8Array(w * h * 4), was = gl.getParameter(gl.FRAMEBUFFER_BINDING), pack = gl.getParameter(gl.PIXEL_PACK_BUFFER_BINDING); if (pack) gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null); gl.bindFramebuffer(gl.FRAMEBUFFER, target.impl._glFrameBuffer); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, data); gl.bindFramebuffer(gl.FRAMEBUFFER, was); if (pack) gl.bindBuffer(gl.PIXEL_PACK_BUFFER, pack); return data; }
  let dot = null;
  return {
    get ready() { return made() && !broken; }, get broken() { return broken; }, get awake() { return !!want && !!set; },
    /** Asleep for one drawing. Gives a way to wake it again */
    rest() { const was = want, at = cam.renderTarget; want = null; if (set && at === set.main) cam.renderTarget = null; return () => { want = was; }; },
    /** Gets the shaders on their way before they're needed. */
    warm: shaders,
    /** W: { focus, film: { name, strength }, paint(g, w, h), sky: a word that changes when the sky does, stage } or null to go back to sleep */
    look(W, dt = 0, quiet = false) { if (W) shaders(); else if (want || dot) { dot?.destroyTextureBuffers(); dot?.destroy(); dot = null; clear(); sky?.texture.destroy(); sky = null; skyFor = ''; } want = W; clock += dt; if (clock > 1 / 12) { clock = 0; if (!quiet) seed = Math.floor(Math.random() * 97); } },
    /** How far off whatever's drawn at x, y is (0 to 1 from the top left), in metres straight ahead. null: nothing there but sky, or nothing drawn yet */
    metresAt(x, y) {
      if (!set || !made()) return null; dot ||= new pc.RenderTarget({ colorBuffer: texture(1, 1, pc.PIXELFORMAT_RGBA8, pc.FILTER_NEAREST), depth: false });
      set.main.resolve(false, true); value('uDeep', set.main.depthBuffer); value('uPic', set.main.colorBuffer); value('uSky', sky.texture); value('uSpot', [x, 1 - y]); straight(() => run('PEEK', dot)); const [a, b, c, d] = pixels(dot, 1, 1);
      const deep = a / 255 + b / 65025 + c / 16581375 + d / 4228250625; if (deep > 0.99998) return null; return cam.nearClip * cam.farClip / (cam.farClip - deep * (cam.farClip - cam.nearClip));
    },
    /** One finished picture at the first of these sizes the phone can manage, as a canvas. If none will do, null, and the screen's own picture has to serve.
     *  The buffers for it are let go before this comes back. */
    still(W, sizes) {
      shaders(); if (broken) return null; const before = cam.renderTarget; if (before && before !== set?.main) return null; still = W;
      try {
        for (const [w, h] of sizes) {
          while (gl.getError() !== gl.NO_ERROR && !gl.isContextLost()); let S;
          try {
            S = room(w, h, true); cam.renderTarget = S.main; backdrop(w, h, W.paint, W.sky); app.render(); if (gl.isContextLost()) return null;
            straight(() => through(W, S, S.out)); if (!whole(S) || gl.getError() !== gl.NO_ERROR) throw new Error('too big');
            const data = pixels(S.out, w, h); if (gl.getError() !== gl.NO_ERROR) throw new Error('too big');
            // a picture that came back empty is a picture that didn't fit
            let seen = false; for (let i = 0; i < data.length && !seen; i += 4 * 997) seen = data[i + 3] > 0; if (!seen) throw new Error('too big');
            cam.renderTarget = null; clear(); sky.canvas.width = sky.canvas.height = 1;      // everything it needed goes before the picture's own canvas is made (D-152)
            // the chip draws from the bottom up, so it's turned over where it lies, a row at a time
            const row = w * 4, held = new Uint8Array(row); for (let y = 0; y < h >> 1; y++) { const a = y * row, b = (h - 1 - y) * row; held.set(data.subarray(a, a + row)); data.copyWithin(a, b, b + row); data.set(held, b); }
            // Crop during the existing copy. No second full-size canvas on the phone.
            const [x,y,a,b] = W.frame?.crop(w,h) || [0,0,w,h];
            const c = document.createElement('canvas'); c.width = a; c.height = b;
            const g = c.getContext('2d');
            g.putImageData(new ImageData(new Uint8ClampedArray(data.buffer), w, h), -x, -y);
            W.frame?.decorate(g,a,b);
            return c;
          } catch (err) { if (gl.isContextLost()) return null; cam.renderTarget = null; clear(); console.warn('a still at ' + w + ' by ' + h + ' didn’t work out: ' + err.message); }
        }
        return null;
      } finally { still = null; cam.renderTarget = null; clear(); sky?.texture.destroy(); sky = null; skyFor = ''; }
    },
  };
}

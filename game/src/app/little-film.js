// Hosted Photo only. Turn a copy of the composed view, leaving both camera rigs alone.
import { v, rotate, clamp } from '../core/math.js';
import { reach } from '../core/stage.js';
import { COTTAGE_FRAME as house } from '../core/world.js';

const lengthMs = 6000;
export function turn(view, base, pivot, inside, quiet) {
  if (quiet) return () => view;
  let angle = Math.PI / 6;
  if (inside) {
    // The stage limits are relative to its target, before Portrait re-aims the lens.
    pivot = base.target;
    const at = v.sub(pivot, house.o), d = v.sub(base.pos, pivot);
    const [lo,hi] = reach(v.dot(at,house.r),v.dot(at,house.f));
    const yaw = Math.atan2(v.dot(d,house.r),v.dot(d,house.f));
    angle = clamp(yaw + (yaw > (lo+hi)/2 ? -1 : 1)*Math.PI/12, lo,hi) - yaw;
  }
  return ms => {
    const t = clamp(ms/lengthMs,0,1), a = angle*t*t*(3-2*t);
    const swing = p => v.add(pivot,rotate(v.sub(p,pivot),view.up,a));
    return { ...view, pos:swing(view.pos), target:swing(view.target) };
  };
}

export function recorder(Recorder, stream, sound) {
  const types = ['video/mp4;codecs=avc1.42E01E'+(sound?',mp4a.40.2':''), 'video/mp4',
    'video/webm;codecs=vp8'+(sound?',opus':''), 'video/webm', ''];
  for (const mimeType of types) {
    try {
      if (mimeType && Recorder.isTypeSupported && !Recorder.isTypeSupported(mimeType)) continue;
      const r = new Recorder(stream, mimeType ? { mimeType } : {});
      r.start();
      return r;
    } catch { /* The next native combination may work with these tracks. */ }
  }
  throw Error('No recorder');
}

// An accepted request isn't proof of what the browser wrote.
export async function filmFile(parts) {
  const blob = new Blob(parts);
  const bytes = new Uint8Array(await blob.slice(0,12).arrayBuffer());
  const tag = String.fromCharCode(...bytes);
  const ext = tag.slice(4,8)==='ftyp' ? 'mp4' : tag.startsWith('\x1a\x45\xdf\xa3') ? 'webm' : null;
  if (!ext) throw Error('Unrecognised film');
  return new File([blob],'Where-Stars-Hatch.'+ext,{type:'video/'+ext});
}

export function littleFilm({ S, R, drawer, frame, audio, reduced, indoors, pivot, paint }) {
  const $ = id => document.getElementById(id), scene = $('scene');
  $('adjust').insertAdjacentHTML('beforeend','<div><button id="little-film">Little film</button></div>');
  const panel = document.createElement('dialog');
  panel.id = 'film-panel';
  panel.setAttribute('aria-label','Little film');
  panel.innerHTML = `<style>
    #film-panel{border:0;border-radius:22px;background:#34365f;color:#fff8ec;text-align:center;max-width:90vw;max-height:88vh;padding:16px}
    #film-panel::backdrop{background:#17123f88}
    #film-panel.taking{background:transparent;margin:auto auto calc(env(safe-area-inset-bottom) + 12px)}
    #film-panel.taking::backdrop{background:transparent}
    #film-panel p{margin:6px auto 12px;max-width:19em}
    #film-panel label{display:block;padding:10px}
    #film-panel video{max-width:78vw;max-height:56vh;border-radius:10px}
    #film-panel button{margin:4px}
    #game.filming :is(#photo,#stick,.pad,#look-btn){visibility:hidden}
  </style>
  <video controls playsinline hidden></video>
  <p role="status"></p>
  <label><input type="checkbox"> Include garden sound</label>
  <button class="pill" id="film-start">Record</button>
  <button class="pill" id="film-save" hidden>Save or share</button>
  <button class="pill" id="film-download" hidden>Download</button>
  <button class="pill" id="film-close">Cancel</button>`;
  document.body.append(panel);
  const video = panel.querySelector('video'), note = panel.querySelector('p');
  const sound = panel.querySelector('input'), label = sound.parentElement;
  const start = $('film-start'), save = $('film-save'), download = $('film-download'), back = $('film-close');
  let active, url, file, restore;
  function release(take) {
    clearTimeout(take.timer);
    take.off?.();
    S.turn = null;
    const r = take.rec;
    if (r) {
      r.ondataavailable = r.onerror = r.onstop = null;
      if (r.state !== 'inactive') try { r.stop(); } catch {}
    }
    take.disconnect?.();
    for (const track of take.stream?.getTracks() || []) track.stop();
    take.canvas.width = take.canvas.height = 0;
    take.parts.length = 0;
    active = null;
    panel.classList.remove('taking');
    $('game').classList.remove('filming');
    note.hidden = false;
  }
  function clear() {
    if (active) release(active);
    if (url) {
      video.onerror = null;
      video.pause(); video.removeAttribute('src'); video.load();
      URL.revokeObjectURL(url);
      url = null;
    }
    file = null;
    restore?.(); restore = null;
    video.hidden = save.hidden = download.hidden = true;
  }
  function close() {
    clear();
    if (panel.open) panel.close();
  }
  function fail(message) {
    clear();
    start.hidden = label.hidden = true;
    note.textContent = message;
    back.textContent = 'Close';
  }
  back.onclick = close;
  panel.oncancel = close;
  document.addEventListener('visibilitychange', () => { if (document.hidden) close(); });
  addEventListener('pagehide',close);
  $('little-film').onclick = () => {
    if (S.busy || !S.pose || !S.on) return;
    drawer(null);
    panel.showModal();
    if (!globalThis.MediaRecorder || !scene.captureStream)
      return fail('This browser can’t record a little film. You can still take a photograph.');
    sound.checked = false;
    start.hidden = label.hidden = false;
    back.textContent = 'Cancel';
    note.textContent = reduced() ? 'Six seconds with the camera still.' : 'One gentle turn in six seconds.';
  };
  download.onclick = () => {
    const link = document.createElement('a');
    link.href = url; link.download = file.name; link.click();
  };
  save.onclick = async () => {
    const current = file;
    try { await navigator.share({files:[current]}); }
    catch (e) {
      if (file === current && e.name !== 'AbortError') note.textContent = 'Sharing didn’t work. Try Download.';
    }
  };
  function preview(result, withSound) {
    file = result;
    url = URL.createObjectURL(file);
    const mix = audio.filmMix();
    if (mix) {
      const volume = mix.gain.value;
      mix.gain.value = 0;
      restore = () => { mix.gain.value = volume; };
    }
    video.hidden = download.hidden = false;
    try { save.hidden = !navigator.share || !navigator.canShare?.({files:[file]}); } catch { save.hidden = true; }
    back.textContent = 'Close';
    note.textContent = file.type.slice(6).toUpperCase() + (withSound ? ' · Garden sound selected' : ' · Silent');
    video.onerror = () => fail('This browser couldn’t play the film. Try another recording.');
    video.src = url;
  }
  start.onclick = () => {
    const canvas = document.createElement('canvas'), withSound = sound.checked;
    const take = active = { canvas, parts:[] };
    const error = () => {
      if (active === take) fail(withSound ? 'The film didn’t come out. Try without garden sound.' :
        'This browser couldn’t make the film. You can still take a photograph.');
    };
    try {
      const border = frame(), w = scene.width, h = scene.height;
      const [x,y,a,b] = border.crop(w,h);
      const scale = Math.min(1,1280/Math.max(a,b));
      const width = canvas.width = 2*Math.floor(a*scale/2), height = canvas.height = 2*Math.floor(b*scale/2);
      const g = canvas.getContext('2d',{alpha:false});
      const stream = take.stream = canvas.captureStream(24);
      if (!g || !stream.getVideoTracks().length) return error();
      if (withSound) {
        const mix = audio.filmMix();
        if (mix?.context.state !== 'running') return error();
        const dest = mix.context.createMediaStreamDestination();
        take.disconnect = () => {
          try { mix.disconnect(dest); } catch {}
          dest.stream.getTracks().forEach(t => t.stop());
        };
        mix.connect(dest);
        stream.addTrack(dest.stream.getAudioTracks()[0]);
      }
      const path = turn(S.pose,S.base,pivot(),indoors(),reduced());
      let began, last = -Infinity;
      S.turn = () => path(began === undefined ? 0 : performance.now()-began);
      start.hidden = label.hidden = note.hidden = true;
      panel.classList.add('taking');
      $('game').classList.add('filming');
      back.focus();
      take.timer = setTimeout(error,4000);
      take.off = R.afterPicture(() => {
        try {
          const now = performance.now();
          if (now-last < 1000/24) return;
          last = now;
          if (scene.width !== w || scene.height !== h) return fail('The picture changed size. Try again with the phone steady.');
          g.save(); g.scale(width/a,height/b); g.translate(-x,-y);
          paint(g,w,h); g.drawImage(scene,0,0); g.restore();
          border.decorate(g,width,height);
          if (take.rec) return;
          const r = take.rec = recorder(MediaRecorder,stream,withSound);
          began = performance.now();
          r.ondataavailable = e => { if (e.data.size) take.parts.push(e.data); };
          r.onerror = error;
          r.onstop = async () => {
            if (!take.finished) return error();
            try {
              const result = await filmFile(take.parts);
              if (active !== take) return;
              release(take);
              try { preview(result,withSound); }
              catch { fail('This browser couldn’t open the film.'); }
            } catch { error(); }
          };
          clearTimeout(take.timer);
          take.timer = setTimeout(() => {
            take.finished = true;
            take.off();
            take.timer = setTimeout(error,5000);
            try { r.stop(); } catch { error(); }
          },lengthMs);
        } catch { error(); }
      });
    } catch { error(); }
  };
  return close;
}

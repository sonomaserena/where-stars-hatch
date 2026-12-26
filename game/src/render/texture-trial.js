import { Asset, Texture, PIXELFORMAT_R8, PIXELFORMAT_ASTC_4x4, PIXELFORMAT_ASTC_4x4_SRGB } from 'playcanvas';
import { encodeTexture } from './texture-blocks.js';

// Keep the conversion queue serial. Only one full-size pixel buffer lives in
// the worker at a time, even when the wardrobe requests a dozen cloth maps.
function run(encode) {
  let tail = Promise.resolve();
  self.onmessage = ({ data: { id, blob, kind } }) => {
    tail = tail.then(async () => {
      const start = performance.now();
      const bitmap = await createImageBitmap(blob, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
      const { width, height } = bitmap;
      const canvas = new OffscreenCanvas(width, height);
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(bitmap, 0, 0);
      bitmap.close();
      const pixels = ctx.getImageData(0, 0, width, height).data;
      canvas.width = canvas.height = 0;
      const levels = encode(pixels, width, kind);
      self.postMessage({ id, width, levels, ms: performance.now() - start }, levels.map(l => l.buffer));
    }).catch(error => self.postMessage({ id, error: String(error) }));
  };
}

// Everyday hosted gardens use compression. Only the Test room overrides it.
export function textureTrial(app, hosted, textures = 'compressed') {
  const requested = hosted && textures === 'compressed';
  const device = app.graphicsDevice, pending = new Map();
  const report = { requested, converted: [], fallback: [], workerMs: 0 };
  let serial = 0, worker;
  if (requested && device.extCompressedTextureASTC && globalThis.OffscreenCanvas && globalThis.Worker) {
    const url = URL.createObjectURL(new Blob(['(', run.toString(), ')(', encodeTexture.toString(), ');'], { type: 'text/javascript' }));
    try {
      worker = new Worker(url);
      worker.onmessage = ({ data }) => {
        pending.get(data.id)?.(data);
        pending.delete(data.id);
      };
      worker.onerror = () => {
        worker?.terminate(); worker = null;
        for (const finish of pending.values()) finish({ error: 'Worker unavailable' });
        pending.clear();
      };
    } catch { worker = null; } finally { URL.revokeObjectURL(url); }
  }
  const convert = async (name, blob, kind) => {
    if (!worker) return null;
    try {
      const id = ++serial;
      const { width, levels, ms, error } = await new Promise((resolve, reject) => {
        pending.set(id, resolve);
        try { worker.postMessage({ id, blob, kind }); }
        catch (e) { pending.delete(id); reject(e); }
      });
      if (error) throw Error(error);
      const format = kind === 'scalar' ? PIXELFORMAT_R8 : kind === 'color' ? PIXELFORMAT_ASTC_4x4_SRGB : PIXELFORMAT_ASTC_4x4;
      const t = new Texture(device, { name, width, height: width, mipmaps: true, format, levels });
      report.converted.push(name);
      report.workerMs += ms;
      return t;
    } catch (e) {
      report.fallback.push(name);
      console.warn('Using original texture', name, e);
      return null;
    }
  };
  function container(bytes) {
    if (!worker) return {};
    // Only the embedded images of our verified r04 and resident GLBs.
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const end = 20 + view.getUint32(12, true);
    const { bufferViews } = JSON.parse(new TextDecoder().decode(bytes.subarray(20, end)));
    return { image: { processAsync(image, done) {
      const { name, mimeType, bufferView } = image;
      const kind = ['knit-colour', 'corduroy-colour', 'Head colour', 'Body colour'].includes(name) ? 'color'
        : ['Head normal', 'Body normal'].includes(name) ? 'normal' : null;
      if (!kind) return done(null, null);
      const v = bufferViews[bufferView], start = end + 8 + (v.byteOffset || 0);
      const blob = new Blob([bytes.subarray(start, start + v.byteLength)], { type: mimeType });
      convert(name, blob, kind).then(t => {
        if (!t) return done(null, null);
        const asset = new Asset(name, 'texture');
        asset.resource = t; asset.loaded = true; app.assets.add(asset);
        done(null, asset);
      });
    } } };
  }
  function picture(name, blob) {
    if (name === 'doll-face') return convert(name, blob, 'mask');
    if (/^cloth-.*_(normal|roughness|ao)$/.test(name)) return convert(name, blob, name.endsWith('_normal') ? 'normal' : 'scalar');
    return null;
  }
  return { container, picture, report: () => ({ ...report, supported: !!worker }) };
}

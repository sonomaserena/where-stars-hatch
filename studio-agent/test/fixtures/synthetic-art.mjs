// Synthetic test pictures, written as real PNG files with no dependencies. Each shows a plain "specimen" (dome on a
// stem, standing on a ground line) on a parchment-coloured ground, with SYN and its number stamped across it in
// block letters. Nothing here is concept art; every picture says it is synthetic.
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const FONT = {
  A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110', E: '111100110100111', F: '111100110100100',
  G: '011100101101011', H: '101101111101101', I: '111010010010111', J: '001001001101010', K: '101101110101101', L: '100100100100111',
  M: '101111111101101', N: '110101101101101', O: '010101101101010', P: '110101110100100', Q: '010101101110011', R: '110101110101101',
  S: '011100010001110', T: '111010010010010', U: '101101101101111', V: '101101101101010', W: '101101111111101', X: '101101010101101',
  Y: '101101010010010', Z: '111001010100111', 0: '111101101101111', 1: '010110010010111', 2: '110001010100111', 3: '110001010001110',
  4: '101101111001001', 5: '111100110001110', 6: '011100111101111', 7: '111001010010010', 8: '111101111101111', 9: '111101111001110',
  '-': '000000111000000', '/': '001001010100100', '&': '010101010101011', '.': '000000000000010', ' ': '000000000000000',
};

export function canvas(width, height, bg = [246, 238, 220]) {
  const px = Buffer.alloc(width * height * 4);
  for (let i = 0; i < width * height; i++) { px[i * 4] = bg[0]; px[i * 4 + 1] = bg[1]; px[i * 4 + 2] = bg[2]; px[i * 4 + 3] = 255; }
  const set = (x, y, c) => { if (x < 0 || y < 0 || x >= width || y >= height) return; const i = (y * width + x) * 4; px[i] = c[0]; px[i + 1] = c[1]; px[i + 2] = c[2]; px[i + 3] = 255; };
  return {
    width, height, px,
    rect(x, y, w, h, c) { for (let j = Math.max(0, Math.round(y)); j < Math.min(height, Math.round(y + h)); j++) for (let i = Math.max(0, Math.round(x)); i < Math.min(width, Math.round(x + w)); i++) set(i, j, c); },
    ellipse(cx, cy, rx, ry, c, { top = false } = {}) {
      for (let j = Math.floor(cy - ry); j <= Math.ceil(top ? cy : cy + ry); j++) for (let i = Math.floor(cx - rx); i <= Math.ceil(cx + rx); i++) {
        if (((i - cx) / rx) ** 2 + ((j - cy) / ry) ** 2 <= 1) set(i, j, c);
      }
    },
    text(str, x, y, size, c) {
      let cx = x;
      for (const ch of String(str).toUpperCase()) {
        const g = FONT[ch] ?? FONT[' '];
        for (let r = 0; r < 5; r++) for (let k = 0; k < 3; k++) if (g[r * 3 + k] === '1') this.rect(cx + k * size, y + r * size, size, size, c);
        cx += 4 * size;
      }
      return cx - x;
    },
    png() {
      const raw = Buffer.alloc(height * (width * 4 + 1));
      for (let y = 0; y < height; y++) { raw[y * (width * 4 + 1)] = 0; px.copy(raw, y * (width * 4 + 1) + 1, y * width * 4, (y + 1) * width * 4); }
      const chunk = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type, 'latin1'), data]); const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td) >>> 0); return Buffer.concat([len, td, crc]); };
      const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(width, 0); ihdr.writeUInt32BE(height, 4); ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
      return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
    },
  };
}

// One synthetic panel picture. scale sets the specimen's size in pixels (for matched turnaround views), shift moves it.
export function specimen({ width = 600, height = 640, n = 1, hue = 0, scale = 1, shift = 0, scene = false } = {}) {
  const tint = (r, g, b) => [Math.max(0, Math.min(255, r + hue)), g, Math.max(0, Math.min(255, b - hue))];
  const c = canvas(width, height, scene ? [214, 226, 196] : [246, 238, 220]);
  const ground = Math.round(height * 0.82);
  if (scene) c.rect(0, ground, width, height - ground, [150, 120, 92]);
  const cx = width / 2 + shift * width;
  const s = Math.min(width, height) * 0.34 * scale;
  c.ellipse(cx, ground, s * 0.9, s * 0.08, [214, 200, 176]); // contact shadow
  c.rect(cx - s * 0.16, ground - s * 0.62, s * 0.32, s * 0.62, [248, 235, 215]); // stem
  c.ellipse(cx, ground - s * 0.6, s * 0.62, s * 0.55, tint(232, 214, 180), { top: true }); // cap
  c.rect(cx - s * 0.62, ground - s * 0.62, s * 1.24, s * 0.05, [156, 128, 108]); // gills
  const label = `SYN ${String(n).padStart(2, '0')}`;
  const size = Math.max(2, Math.floor(s * 0.9 / (label.length * 4)));
  c.text(label, cx - (label.length * 4 * size) / 2, ground - s * 0.6 - size * 6.5, size, [79, 32, 43]);
  return c.png();
}

// A batch folder of synthetic pictures: [{ file, width, height, …specimen options }] -> paths written.
export function writeBatch(dir, list) {
  mkdirSync(dir, { recursive: true });
  return list.map((it, i) => { const path = join(dir, it.file); writeFileSync(path, specimen({ n: i + 1, ...it })); return path; });
}

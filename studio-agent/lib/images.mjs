// Artwork intake: read a batch from a folder or a ZIP, identify each file by its bytes, and refuse anything that is
// not a plain PNG, JPEG or WebP raster. No dependencies; Node only. Bytes are never altered: the checksum taken here
// is the identity the Studio verifies when it opens the project.
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { basename, extname, join, relative, sep } from 'node:path';
import { inflateRawSync } from 'node:zlib';

export const LIMITS = {
  fileBytes: 64 * 1024 * 1024, // one original
  batchBytes: 1536 * 1024 * 1024, // a whole batch, uncompressed
  files: 400,
  pixels: 80e6, // decoded width × height
  side: 16384,
};
export const ACCEPTED = ['image/png', 'image/jpeg', 'image/webp'];

export const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');

// Identify a raster by its signature and read its pixel dimensions from the header.
// Returns { mime, width, height } or throws with a reason a person can act on.
export function sniffImage(b) {
  if (b.length < 16) throw Error('file is too short to be an image');
  const u32 = (o) => b.readUInt32BE(o);
  if (b[0] === 0x89 && b.toString('latin1', 1, 4) === 'PNG') {
    if (b.toString('latin1', 12, 16) !== 'IHDR') throw Error('PNG without a header chunk');
    return checked({ mime: 'image/png', width: u32(16), height: u32(20) });
  }
  if (b[0] === 0xff && b[1] === 0xd8) {
    let o = 2;
    while (o + 9 < b.length) {
      if (b[o] !== 0xff) { o++; continue; }
      const m = b[o + 1];
      if (m === 0xd8 || m === 0x01 || (m >= 0xd0 && m <= 0xd7)) { o += 2; continue; }
      const len = b.readUInt16BE(o + 2);
      // Start-of-frame markers carry the dimensions (C0–CF except C4 DHT, C8 JPG, CC DAC).
      if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return checked({ mime: 'image/jpeg', width: b.readUInt16BE(o + 7), height: b.readUInt16BE(o + 5) });
      if (m === 0xda || len < 2) break;
      o += 2 + len;
    }
    throw Error('JPEG without a frame header');
  }
  if (b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP') {
    const kind = b.toString('latin1', 12, 16);
    if (kind === 'VP8X') return checked({ mime: 'image/webp', width: 1 + b.readUIntLE(24, 3), height: 1 + b.readUIntLE(27, 3) });
    if (kind === 'VP8L') { const v = b.readUInt32LE(21); return checked({ mime: 'image/webp', width: 1 + (v & 0x3fff), height: 1 + ((v >> 14) & 0x3fff) }); }
    if (kind === 'VP8 ') return checked({ mime: 'image/webp', width: b.readUInt16LE(26) & 0x3fff, height: b.readUInt16LE(28) & 0x3fff });
    throw Error('WebP of an unknown kind');
  }
  const head = b.toString('utf8', 0, Math.min(b.length, 512)).trimStart().toLowerCase();
  if (head.startsWith('<svg') || head.startsWith('<?xml') || head.startsWith('<!doctype') || head.startsWith('<html')) {
    throw Error('SVG or HTML is active content and is not accepted; supply a PNG, JPEG or WebP');
  }
  if (b.toString('latin1', 4, 8) === 'ftyp') throw Error('HEIC/AVIF is not accepted; export the picture as PNG or JPEG');
  throw Error('not a PNG, JPEG or WebP file');
}

function checked(r) {
  if (!(r.width > 0 && r.height > 0)) throw Error('image header has no dimensions');
  if (r.width > LIMITS.side || r.height > LIMITS.side) throw Error(`image is ${r.width} × ${r.height}; the limit is ${LIMITS.side} px a side`);
  if (r.width * r.height > LIMITS.pixels) throw Error(`image has ${(r.width * r.height / 1e6).toFixed(1)} million pixels; the limit is ${LIMITS.pixels / 1e6} million`);
  return r;
}

// ---------- ZIP (read-only, in memory) ----------

// Entries of a ZIP held in memory. Stored and deflated entries only; names are data, never paths to write.
export function readZip(buf) {
  let end = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65557); i--) if (buf.readUInt32LE(i) === 0x06054b50) { end = i; break; }
  if (end < 0) throw Error('not a ZIP file (no end-of-directory record)');
  const count = buf.readUInt16LE(end + 10);
  if (count > LIMITS.files * 4) throw Error(`ZIP lists ${count} entries; too many`);
  let p = buf.readUInt32LE(end + 16);
  const out = [];
  let total = 0;
  for (let i = 0; i < count; i++) {
    if (buf.readUInt32LE(p) !== 0x02014b50) throw Error('ZIP central directory is damaged');
    const flags = buf.readUInt16LE(p + 8), method = buf.readUInt16LE(p + 10);
    const csize = buf.readUInt32LE(p + 20), usize = buf.readUInt32LE(p + 24);
    const nlen = buf.readUInt16LE(p + 28), xlen = buf.readUInt16LE(p + 30), clen = buf.readUInt16LE(p + 32);
    const local = buf.readUInt32LE(p + 42);
    const name = buf.toString(flags & 0x800 ? 'utf8' : 'latin1', p + 46, p + 46 + nlen);
    p += 46 + nlen + xlen + clen;
    if (name.endsWith('/')) continue;
    if (flags & 1) throw Error(`${name}: encrypted ZIP entries are not accepted`);
    if (usize > LIMITS.fileBytes) throw Error(`${name}: ${usize} bytes is over the ${LIMITS.fileBytes / 1048576} MB limit for one file`);
    total += usize;
    if (total > LIMITS.batchBytes) throw Error('ZIP expands beyond the batch limit');
    if (buf.readUInt32LE(local) !== 0x04034b50) throw Error(`${name}: local header missing`);
    const start = local + 30 + buf.readUInt16LE(local + 26) + buf.readUInt16LE(local + 28);
    const body = buf.subarray(start, start + csize);
    let data;
    if (method === 0) data = Buffer.from(body);
    else if (method === 8) data = inflateRawSync(body, { maxOutputLength: LIMITS.fileBytes });
    else throw Error(`${name}: compression method ${method} is not supported`);
    if (data.length !== usize) throw Error(`${name}: size does not match its directory entry`);
    out.push({ name, data });
  }
  return out;
}

// ---------- batches ----------

const IGNORED = /(^|\/)(__MACOSX|\.DS_Store|Thumbs\.db|desktop\.ini)(\/|$)|(^|\/)\._/;

// Every file of a batch, from a folder (recursively) or a ZIP: [{ name (relative, forward slashes), bytes }].
export function readBatch(location) {
  const st = statSync(location);
  if (st.isFile()) {
    const bytes = readFileSync(location);
    if (/\.zip$/i.test(location) || bytes.readUInt32LE(0) === 0x04034b50) {
      return { kind: 'zip', root: location, files: readZip(bytes).filter((e) => !IGNORED.test(e.name)).map((e) => ({ name: e.name, bytes: e.data })) };
    }
    return { kind: 'file', root: location, files: [{ name: basename(location), bytes }] };
  }
  const files = [];
  const walk = (dir) => {
    for (const f of readdirSync(dir).sort()) {
      const full = join(dir, f);
      const rel = relative(location, full).split(sep).join('/');
      if (f.startsWith('.') || IGNORED.test(rel)) continue;
      const s = statSync(full);
      if (s.isDirectory()) walk(full);
      else if (s.isFile()) {
        if (files.length >= LIMITS.files) throw Error(`batch has more than ${LIMITS.files} files`);
        if (s.size > LIMITS.fileBytes) files.push({ name: rel, error: `${s.size} bytes is over the ${LIMITS.fileBytes / 1048576} MB limit for one file` });
        else files.push({ name: rel, bytes: readFileSync(full) });
      }
    }
  };
  walk(location);
  return { kind: 'folder', root: location, files };
}

// Inventory of a batch: identity, type and size of each file, byte-identical duplicates and refusals.
export function inventory(batch) {
  const items = [], refused = [], bySha = new Map();
  let total = 0;
  for (const f of batch.files) {
    if (f.error) { refused.push({ file: f.name, reason: f.error }); continue; }
    total += f.bytes.length;
    if (total > LIMITS.batchBytes) throw Error('batch is larger than the limit for one intake');
    let info;
    try { info = sniffImage(f.bytes); } catch (e) { refused.push({ file: f.name, reason: e.message }); continue; }
    const sha = sha256(f.bytes);
    const item = { file: f.name, originalName: basename(f.name), ext: extname(f.name).slice(1).toLowerCase(), bytes: f.bytes.length, sha256: sha, ...info };
    if (bySha.has(sha)) item.duplicateOf = bySha.get(sha);
    else bySha.set(sha, f.name);
    items.push(item);
  }
  return { items, refused, totalBytes: total };
}

export const dataUrl = (mime, bytes) => `data:${mime};base64,${Buffer.from(bytes).toString('base64')}`;

// Encode the existing JPEG/WebP/PNG pixels once, off the render thread. No second
// download or decoder. This function is self-contained so the worker can use it too.
export function encodeTexture(pixels, width, kind) {
  if (width < 4 || (width & (width - 1)) || pixels.length !== width * width * 4) throw Error('Unexpected image size');
  if (kind === 'scalar') {
    const red = new Uint8Array(width * width);
    for (let i = 0; i < red.length; i++) red[i] = pixels[4 * i];
    return [red]; // AO and roughness read only red. Hardware makes the mips.
  }
  const normal = kind === 'normal', color = kind === 'color';
  const linear = new Float32Array(256), gamma = new Uint8Array(65536);
  if (color) {
    for (let i = 0; i < 256; i++) linear[i] = 65535 * (i <= 10 ? i / 3294.6 : ((i / 255 + .055) / 1.055) ** 2.4);
    for (let i = 0; i < 65536; i++) gamma[i] = Math.round(255 * (i < 206 ? i / 65535 * 12.92 : 1.055 * (i / 65535) ** (1 / 2.4) - .055));
  }
  // ASTC weights run backwards from bit 127. Dual-plane mode uses two
  // independent weights per texel so a change in X needn't tilt Y.
  const reverse = new Uint8Array(256), endpoint = new Uint8Array(256);
  for (let i = 0; i < 256; i++) {
    for (let j = 0; j < 8; j++) reverse[i] |= ((i >> j) & 1) << (7 - j);
    // BISE 160-level endpoints, restricting quint digits to 0..3 so
    // triples can be packed independently. Odd codes reflect about 127.5.
    const x = Math.min(i, 255 - i), q = Math.min(15, (x + 1) >> 3);
    endpoint[i] = (q << 1) | +(i > 127) | (Math.min(3, Math.max(0, Math.round((x - q * 8) / 1.6))) << 5);
  }
  const levels = [], at = new Int32Array(16);
  for (let size = width; size; size >>= 1) {
    const blocks = new Uint8Array(Math.max(16, size * size));
    levels.push(blocks);
    let out = 0;
    for (let y = 0; y < size; y += 4) for (let x = 0; x < size; x += 4) {
      let r0 = 255, g0 = 255, b0 = 255, r1 = 0, g1 = 0, b1 = 0, blue = 0;
      let low = 766, high = -1, first = 0, last = 0;
      for (let j = 0; j < 16; j++) {
        const k = at[j] = 4 * ((y + ((j >> 2) & (size - 1))) * size + x + (j & 3 & (size - 1)));
        const r = pixels[k], g = pixels[k+1], b = pixels[k+2], sum = r + g + b;
        if (pixels[k+3] !== 255) throw Error('Non-opaque map');
        if (sum < low) { first = k; low = sum; }
        if (sum > high) { last = k; high = sum; }
        r0 = Math.min(r0,r); r1 = Math.max(r1,r); g0 = Math.min(g0,g); g1 = Math.max(g1,g); blue += b;
      }
      if (normal) {
        // 0x442: 4x4 dual plane, RGB direct, plane 2 selects green.
        // Z stays near the pole. Preserve its local mean at every mip.
        const z = endpoint[(blue + 8) >> 4];
        const a = 0x10442 | (endpoint[r0] << 17) | (endpoint[r1] << 25);
        const b = endpoint[g0] | (endpoint[g1] << 7) | (z << 15) | (z << 22) | (1 << 30);
        for (let i = 0; i < 4; i++) { blocks[out+i] = a >>> (8*i); blocks[out+4+i] = b >>> (8*i); }
        const rx = 3 / (r1 - r0 || 1), gy = 3 / (g1 - g0 || 1);
        for (let i = 0; i < 16; i++) {
          const k = at[i], w = Math.round((pixels[k]-r0)*rx) | (Math.round((pixels[k+1]-g0)*gy) << 2);
          blocks[out+15-(i>>1)] |= reverse[w] >> ((i&1)*4);
        }
      } else {
        // 0x053: 4x4 single plane, RGB direct, eight interpolation weights.
        r0 = pixels[first]; g0 = pixels[first+1]; b0 = pixels[first+2];
        r1 = pixels[last]; g1 = pixels[last+1]; b1 = pixels[last+2];
        blocks[out] = 0x53; blocks[out+2] = 1 | (r0 << 1);
        blocks[out+3] = (r0 >> 7) | (r1 << 1); blocks[out+4] = (r1 >> 7) | (g0 << 1);
        blocks[out+5] = (g0 >> 7) | (g1 << 1); blocks[out+6] = (g1 >> 7) | (b0 << 1);
        blocks[out+7] = (b0 >> 7) | (b1 << 1); blocks[out+8] = b1 >> 7;
        const dr = r1-r0, dg = g1-g0, db = b1-b0, scale = 7 / (dr*dr + dg*dg + db*db || 1);
        for (let i = 0; i < 16; i += 8) {
          let bits = 0;
          for (let j = 0; j < 8; j++) {
            const k = at[i+j], t = ((pixels[k]-r0)*dr + (pixels[k+1]-g0)*dg + (pixels[k+2]-b0)*db) * scale;
            bits |= Math.max(0, Math.min(7, Math.round(t))) << (3*j);
          }
          const end = out + 15 - 3*(i>>3);
          blocks[end] = reverse[bits&255]; blocks[end-1] = reverse[(bits>>8)&255]; blocks[end-2] = reverse[bits>>16];
        }
      }
      out += 16;
    }
    // Downsample in-place from the uncompressed level, in linear light.
    let dst = 0;
    for (let y = 0; y < size-1; y += 2) for (let x = 0; x < size; x += 2) {
      for (let c = 0; c < 3; c++) {
        const k = 4*(y*size+x)+c, l = k+4*size;
        const a = pixels[k], b = pixels[k+4], d = pixels[l], e = pixels[l+4];
        pixels[dst++] = color ? gamma[Math.round((linear[a]+linear[b]+linear[d]+linear[e])/4)] : (a+b+d+e+2)>>2;
      }
      dst++;
    }
  }
  return levels;
}

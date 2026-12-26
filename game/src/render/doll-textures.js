// r04 base colours only. Returning null asks PlayCanvas to use the embedded JPEG.
export const dollColours = ['Deep', 'knit-colour', 'corduroy-colour'];

export function mipChain(bytes) {
  const levels = [];
  let offset = 0;
  for (let size = 2048; size >= 1; size /= 2) {
    const length = 16 * Math.ceil(size / 4) ** 2;
    levels.push(bytes.subarray(offset, offset + length));
    offset += length;
  }
  if (offset !== bytes.byteLength) throw new Error('Incomplete doll texture');
  return levels;
}

export function dollImages(fetchBlocks, makeTexture) {
  return { image: { processAsync({ name }, done) {
    if (!dollColours.includes(name)) return done(null, null);
    fetchBlocks('doll-' + name).then(({ bytes }) => makeTexture(name, mipChain(bytes)))
      .then(asset => done(null, asset), error => {
        console.warn('Using original doll texture', name, error);
        done(null, null);
      });
  } } };
}

// .litematic: gzipped NBT with one or more regions. Each region has a palette of block states and
// an array of palette indexes packed as tightly as possible, with entries running across long boundaries.
// Returns each region as { dims, offset, palette, blocks }, blocks being a palette index per position (x, then z, then y).
export function readLitematic(root) {
  const regions = Object.values(root.Regions ?? {});
  if (!regions.length) throw new Error("This file has no regions.");

  const parts = regions.map((region) => {
    const size = ["x", "y", "z"].map((axis) => region.Size[axis]);
    const position = ["x", "y", "z"].map((axis) => region.Position[axis]);
    const dims = size.map(Math.abs); // sizes can be negative, which means the region extends the other way
    const palette = region.BlockStatePalette.map((state) => ({ id: state.Name, props: state.Properties ?? {} }));
    const bits = Math.max(2, Math.ceil(Math.log2(palette.length)));
    return {
      dims,
      offset: position.map((p, i) => (size[i] < 0 ? p + size[i] + 1 : p)),
      palette,
      blocks: unpack(region.BlockStates, bits, dims[0] * dims[1] * dims[2]),
    };
  });
  return { parts, size: parts.length === 1 ? parts[0].dims : null, regions: parts.length };
}

function unpack(words, bits, volume) {
  const out = new Uint16Array(volume);
  const mask = 2 ** bits - 1;
  for (let i = 0; i < volume; i++) {
    const bit = i * bits;
    const word = Math.floor(bit / 32);
    const offset = bit % 32;
    let value = words[word] >>> offset;
    if (offset + bits > 32) value |= words[word + 1] << (32 - offset);
    out[i] = value & mask;
  }
  return out;
}

// .schem (Sponge, versions 2 and 3): a palette of block states and a byte array of varint palette indexes.
export function readSchem(root) {
  const schematic = root.Schematic ?? root; // version 3 wraps everything in "Schematic"
  const blocks = schematic.Blocks ?? schematic; // and moves the palette and data into "Blocks"
  const data = blocks.Data ?? blocks.BlockData;
  if (!blocks.Palette || !data) throw new Error("This .schem file has no block data.");

  const dims = [schematic.Width, schematic.Height, schematic.Length];
  const volume = dims[0] * dims[1] * dims[2];
  const palette = [];
  for (const [state, index] of Object.entries(blocks.Palette)) palette[index] = parseState(state);

  const indexes = new Uint16Array(volume);
  for (let i = 0, n = 0; i < data.length && n < volume; ) {
    let value = 0, shift = 0, byte;
    do {
      byte = data[i++];
      value |= (byte & 0x7f) << shift;
      shift += 7;
    } while (byte & 0x80);
    indexes[n++] = value;
  }

  const filled = Array.from(palette, (state) => state ?? { id: "minecraft:air", props: {} });
  return { parts: [{ dims, offset: [0, 0, 0], palette: filled, blocks: indexes }], size: dims, regions: 1 };
}

/** "minecraft:oak_stairs[facing=north,half=bottom]" -> { id, props } */
function parseState(state) {
  const [id, rest = ""] = state.replace("]", "").split("[");
  const props = Object.fromEntries(rest.split(",").filter(Boolean).map((pair) => pair.split("=")));
  return { id, props };
}

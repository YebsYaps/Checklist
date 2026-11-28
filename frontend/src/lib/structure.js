// .nbt (vanilla structure files, as saved by structure blocks): a palette of block states plus a sparse list
// of { pos: [x, y, z], state } entries. Positions that are not listed are empty, so they become air here.
export function readStructure(root) {
  if (!Array.isArray(root.size) || root.size.length !== 3 || !Array.isArray(root.blocks) || !(root.palette || root.palettes)) {
    throw new Error("This .nbt file is not a structure file (no size, palette and blocks).");
  }
  const dims = root.size.map(Math.abs);
  const volume = dims[0] * dims[1] * dims[2];
  const source = root.palette ?? root.palettes[0]; // shipwrecks and some others keep several variants; use the first
  const palette = source.map((state) => ({ id: state.Name, props: state.Properties ?? {} }));

  let air = palette.findIndex((state) => state.id === "minecraft:air");
  if (air < 0) air = palette.push({ id: "minecraft:air", props: {} }) - 1;

  const blocks = new Uint16Array(volume).fill(air);
  const [X, Y, Z] = dims;
  for (const { pos, state } of root.blocks) {
    const [x, y, z] = pos;
    if (x < 0 || y < 0 || z < 0 || x >= X || y >= Y || z >= Z) continue;
    blocks[x + z * X + y * X * Z] = state;
  }
  return { parts: [{ dims, offset: [0, 0, 0], palette, blocks }], size: dims, regions: 1 };
}

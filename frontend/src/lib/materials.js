import { colorOf } from "./colors.js";

// Turns block states into the items you have to gather. Some blocks are not items (air, water),
// some are two blocks for one item (doors, beds), and some are several items in one block (double slabs).
const SKIP = new Set(["air", "cave_air", "void_air", "water", "lava", "bubble_column", "fire", "soul_fire", "piston_head", "moving_piston", "structure_void"]);

const RENAME = {
  redstone_wire: "redstone", redstone_wall_torch: "redstone_torch", wall_torch: "torch", soul_wall_torch: "soul_torch",
  tripwire: "string", kelp_plant: "kelp", bamboo_sapling: "bamboo", wheat: "wheat_seeds", carrots: "carrot",
  potatoes: "potato", beetroots: "beetroot_seeds", cave_vines: "glow_berries", cave_vines_plant: "glow_berries",
  water_cauldron: "cauldron", lava_cauldron: "cauldron", powder_snow_cauldron: "cauldron",
};

function toItem(id, props) {
  let name = id.replace("minecraft:", "");
  if (SKIP.has(name) || props.half === "upper" || props.part === "head") return null; // top of a door, head of a bed
  name = RENAME[name] ?? name.replace(/_wall_(sign|hanging_sign|banner|head|skull)$/, "_$1").replace(/^potted_.*/, "flower_pot");
  const each = props.type === "double" ? 2 : Number(props.pickles ?? props.candles ?? props.eggs ?? (name === "snow" ? props.layers : 1)) || 1;
  return { item: name, each };
}

export function stackSize(item) {
  if (/_bed$|shulker_box$|^cake$/.test(item)) return 1;
  if (/_sign$|_banner$/.test(item)) return 16;
  return 64;
}

const label = (item) => item.split("_").map((w) => w[0].toUpperCase() + w.slice(1)).join(" ");

/** Block-state entries -> one row per item, biggest first. */
export function toMaterials(entries) {
  const counts = new Map();
  for (const { id, props, count } of entries) {
    const found = toItem(id, props);
    if (found) counts.set(found.item, (counts.get(found.item) ?? 0) + count * found.each);
  }
  return [...counts].map(([item, count]) => {
    const stack = stackSize(item);
    return { item, name: label(item), count, stack, stacks: Math.floor(count / stack), rest: count % stack, color: colorOf(item) };
  }).sort((a, b) => b.count - a.count);
}

export function summarize(materials) {
  const total = materials.reduce((sum, m) => sum + m.count, 0);
  const stacks = materials.reduce((sum, m) => sum + Math.ceil(m.count / m.stack), 0);
  return { total, stacks, boxes: Math.ceil(stacks / 27), chests: Math.ceil(stacks / 54), kinds: materials.length };
}

/** Counts each block state across all regions. */
export function countStates(parts) {
  const entries = [];
  for (const { palette, blocks } of parts) {
    const counts = new Array(palette.length).fill(0);
    for (let i = 0; i < blocks.length; i++) if (blocks[i] < counts.length) counts[blocks[i]]++;
    palette.forEach((state, i) => counts[i] && entries.push({ ...state, count: counts[i] }));
  }
  return entries;
}

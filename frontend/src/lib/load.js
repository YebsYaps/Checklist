import { parseNbt } from "./nbt.js";
import { readLitematic } from "./litematic.js";
import { readSchem } from "./schem.js";
import { readStructure } from "./structure.js";
import { countStates, summarize, toMaterials } from "./materials.js";

/** Reads a schematic file in the browser. Nothing is uploaded. */
export async function readSchematic(file) {
  const ext = file.name.split(".").pop().toLowerCase();
  if (ext === "schematic") {
    throw new Error("Old .schematic files use numeric block ids. Open it in WorldEdit or Litematica and save it as .litematic or .schem first.");
  }
  const readers = { litematic: readLitematic, schem: readSchem, nbt: readStructure };
  if (!readers[ext]) throw new Error("Choose a .litematic, .schem or .nbt file.");

  let result;
  try {
    const root = parseNbt(await unzipIfNeeded(file));
    result = readers[ext](root);
  } catch (e) {
    throw new Error(e.message.startsWith("This") ? e.message : `Could not read ${file.name}. Is it a valid ${ext} file?`);
  }
  const materials = toMaterials(countStates(result.parts));
  return { name: file.name, size: result.size, regions: result.regions, parts: result.parts, materials, ...summarize(materials) };
}

// Schematics are gzipped. Structure .nbt files usually are too, but some tools save them uncompressed.
async function unzipIfNeeded(file) {
  const head = new Uint8Array(await file.slice(0, 2).arrayBuffer());
  if (head[0] === 0x1f && head[1] === 0x8b) {
    return new Response(file.stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
  }
  return file.arrayBuffer();
}

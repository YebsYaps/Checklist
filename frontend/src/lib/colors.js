// Rough block colours, matched by name, for the 3D preview and the swatches in the table. First match wins.
const COLORS = [
  [/glass/, "#bfe6ea"], [/water|ice/, "#5f8fe0"], [/lava|magma/, "#e8641a"],
  [/leaves|moss|grass|fern|vine|azalea|slime/, "#4f8a35"],
  [/cherry/, "#e3b5b0"], [/dark_oak/, "#4a2f19"], [/spruce/, "#6b4f2e"], [/birch/, "#d5c98c"], [/jungle/, "#b88764"],
  [/acacia/, "#ba683b"], [/mangrove/, "#76363c"], [/bamboo/, "#d6c25a"], [/crimson/, "#7a2e4a"], [/warped/, "#2b7a78"],
  [/oak|log|wood|barrel|chest|crafting|bookshelf|door|fence|ladder|sign|beehive/, "#b8945f"],
  [/sand/, "#dbcfa3"], [/gravel/, "#837f7e"], [/dirt|podzol|mud|farmland|path/, "#866043"],
  [/netherrack|nether_brick/, "#6f3636"], [/copper/, "#c26a4a"], [/gold|glowstone|lantern|torch|shroomlight|honey|lamp/, "#f5d442"],
  [/diamond|prismarine/, "#4fd8d1"], [/emerald/, "#2fb860"], [/iron|anvil|chain|cauldron|hopper/, "#cfcfcf"],
  [/obsidian|blackstone|coal|bedrock/, "#26222e"], [/deepslate/, "#4a4a52"],
  [/light_blue/, "#3ab3da"], [/light_gray/, "#9d9d97"], [/lime/, "#80c71f"], [/white|snow|quartz|calcite/, "#ece9e0"],
  [/gray/, "#474f52"], [/black/, "#1d1d21"], [/brown/, "#835432"], [/red/, "#b02e26"], [/orange/, "#f9801d"],
  [/yellow/, "#fed83d"], [/green/, "#5e7c16"], [/cyan/, "#169c9c"], [/blue/, "#3c44aa"], [/purple/, "#8932b8"],
  [/magenta/, "#c74ebd"], [/pink/, "#f38baa"], [/terracotta/, "#986a52"], [/brick/, "#96543f"],
  [/stone|andesite|diorite|granite|tuff|basalt|furnace|piston|dispenser|dropper|observer|smooth/, "#8a8a8a"],
];
const FALLBACK = ["#a07f9a", "#7f9aa8", "#a8a07f", "#7fa88b", "#a87f7f", "#8b7fa8"];

export function colorOf(item) {
  const hit = COLORS.find(([pattern]) => pattern.test(item));
  if (hit) return hit[1];
  return FALLBACK[[...item].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 997, 7) % FALLBACK.length];
}

import { colorOf } from "./colors.js";

const MAX_FACES = 1_500_000;
const EMPTY = /^(air|cave_air|void_air|structure_void)$/;
// Drawn as nothing: they would show up as misleading full cubes.
const THIN = /torch|button|lever|sign|banner|rail|pressure_plate|tripwire|redstone_wire|carpet|candle|^(soul_)?fire$|sapling|fern|flower|^(short_|tall_)?grass$|vine/;
// Faces are shaded by direction so the shape reads without any lighting.
const DIRS = [[1, 0, 0, 0.8], [-1, 0, 0, 0.8], [0, 1, 0, 1], [0, -1, 0, 0.5], [0, 0, 1, 0.65], [0, 0, -1, 0.65]];
const CORNERS = [[0, 0], [1, 0], [1, 1], [0, 1]];

/** Only the faces you can see, as one buffer. Null if the build is too big to preview. */
export function buildMesh(parts) {
  const count = walk(parts, null);
  if (count > MAX_FACES) return null;
  const out = { pos: new Float32Array(count * 12), col: new Float32Array(count * 12), idx: new Uint32Array(count * 6) };
  walk(parts, out);
  return { ...out, count, ...bounds(parts) };
}

// Called twice: once to count faces, once to fill the buffers.
function walk(parts, out) {
  let n = 0;
  for (const { dims: [X, Y, Z], offset, palette, blocks } of parts) {
    const names = palette.map((s) => s.id.replace("minecraft:", ""));
    const solid = names.map((name) => !EMPTY.test(name) && !THIN.test(name));
    const rgb = names.map((name) => {
      const c = parseInt(colorOf(name).slice(1), 16);
      return [(c >> 16) / 255, ((c >> 8) & 255) / 255, (c & 255) / 255];
    });
    const at = (x, y, z) => x >= 0 && y >= 0 && z >= 0 && x < X && y < Y && z < Z && solid[blocks[x + z * X + y * X * Z]];

    for (let y = 0; y < Y; y++) for (let z = 0; z < Z; z++) for (let x = 0; x < X; x++) {
      const state = blocks[x + z * X + y * X * Z];
      if (!solid[state]) continue;
      for (const [dx, dy, dz, shade] of DIRS) {
        if (at(x + dx, y + dy, z + dz)) continue; // hidden by the block next to it
        if (out) quad(out, n, [x + offset[0], y + offset[1], z + offset[2]], [dx, dy, dz], rgb[state], shade);
        n++;
      }
    }
  }
  return n;
}

function quad(out, n, base, dir, color, shade) {
  const a = dir[0] ? 0 : dir[1] ? 1 : 2; // the axis the face is perpendicular to
  const [u, v] = [0, 1, 2].filter((k) => k !== a); // and the two it spans
  CORNERS.forEach(([cu, cv], k) => {
    const at = (n * 4 + k) * 3;
    const point = [...base];
    point[a] += dir[a] > 0 ? 1 : 0;
    point[u] += cu;
    point[v] += cv;
    out.pos.set(point, at);
    out.col.set([color[0] * shade, color[1] * shade, color[2] * shade], at);
  });
  out.idx.set([0, 1, 2, 0, 2, 3].map((i) => n * 4 + i), n * 6);
}

function bounds(parts) {
  const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
  for (const { dims, offset } of parts) {
    for (let k = 0; k < 3; k++) {
      min[k] = Math.min(min[k], offset[k]);
      max[k] = Math.max(max[k], offset[k] + dims[k]);
    }
  }
  return { center: min.map((m, k) => (m + max[k]) / 2), size: min.map((m, k) => max[k] - m) };
}

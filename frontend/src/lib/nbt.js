// Reads Minecraft's NBT format (big-endian). Long arrays come back as a Uint32Array of 32-bit words,
// the low half of each long first, which is the order the bit unpacking in litematic.js wants.
const decoder = new TextDecoder();

export function parseNbt(buffer) {
  const view = new DataView(buffer);
  const bytes = new Uint8Array(buffer);
  let pos = 0;

  const int = () => { const v = view.getInt32(pos); pos += 4; return v; };
  const readers = {
    1: () => view.getInt8(pos++),
    2: () => { const v = view.getInt16(pos); pos += 2; return v; },
    3: int,
    4: () => { const v = Number(view.getBigInt64(pos)); pos += 8; return v; },
    5: () => { const v = view.getFloat32(pos); pos += 4; return v; },
    6: () => { const v = view.getFloat64(pos); pos += 8; return v; },
    7: () => { const n = int(); const v = bytes.subarray(pos, pos + n); pos += n; return v; },
    8: () => { const n = view.getUint16(pos); pos += 2; const s = decoder.decode(bytes.subarray(pos, pos + n)); pos += n; return s; },
    9: () => { const type = view.getInt8(pos++); const n = int(); const out = []; for (let i = 0; i < n; i++) out.push(readers[type]()); return out; },
    10: () => {
      const out = {};
      for (;;) {
        const type = view.getInt8(pos++);
        if (type === 0) return out;
        const name = readers[8]();
        out[name] = readers[type]();
      }
    },
    11: () => { const n = int(); const out = new Int32Array(n); for (let i = 0; i < n; i++) out[i] = int(); return out; },
    12: () => {
      const n = int();
      const words = new Uint32Array(n * 2);
      for (let i = 0; i < n; i++) {
        words[2 * i + 1] = view.getUint32(pos);
        words[2 * i] = view.getUint32(pos + 4);
        pos += 8;
      }
      return words;
    },
  };

  if (view.getInt8(pos++) !== 10) throw new Error("Not an NBT file");
  readers[8](); // the root's name
  return readers[10]();
}

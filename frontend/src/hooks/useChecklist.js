import { useCallback, useState } from "react";

// Ticks are saved per file in this browser, so a half-gathered list survives a refresh.
function read(key) {
  try { return new Set(JSON.parse(localStorage.getItem(key)) ?? []); } catch { return new Set(); }
}
function write(key, set) {
  try { localStorage.setItem(key, JSON.stringify([...set])); } catch { /* storage blocked: ticks last for this visit only */ }
}

export function useChecklist(key) {
  const [done, setDone] = useState(() => read(key));

  const toggle = useCallback((item) => setDone((current) => {
    const next = new Set(current);
    if (!next.delete(item)) next.add(item);
    write(key, next);
    return next;
  }), [key]);

  const clear = useCallback(() => { write(key, new Set()); setDone(new Set()); }, [key]);

  return { done, toggle, clear };
}

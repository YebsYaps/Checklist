import { useState } from "react";
import { readSchematic } from "./lib/load.js";
import DropZone from "./components/DropZone.jsx";
import Results from "./components/Results.jsx";

export default function App() {
  const [state, setState] = useState({ schematic: null, busy: false, error: "" });
  const { schematic, busy, error } = state;

  async function open(file) {
    setState((s) => ({ ...s, busy: true, error: "" }));
    try {
      setState({ schematic: await readSchematic(file), busy: false, error: "" });
    } catch (e) {
      setState((s) => ({ ...s, busy: false, error: e.message }));
    }
  }

  return (
    <>
      <header className="topbar"><span className="brand">Checklist</span></header>

      {!schematic && (
        <section className="hero">
          <h1>Know what to gather before you build</h1>
          <p>Get the block count of a Litematica or WorldEdit schematic, or a structure .nbt file, as stacks, double chests and shulker boxes, with a checklist to tick off.</p>
        </section>
      )}

      <main className="page">
        <DropZone onFile={open} busy={busy} compact={!!schematic} />
        {error && <p className="error">{error}</p>}
        {schematic && <Results key={`${schematic.name}:${schematic.total}`} schematic={schematic} />}
      </main>

      <footer className="footer">Not affiliated with Mojang or Microsoft.</footer>
    </>
  );
}

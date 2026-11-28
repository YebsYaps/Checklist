import { useMemo, useState } from "react";
import { useChecklist } from "../hooks/useChecklist.js";
import MaterialTable from "./MaterialTable.jsx";
import SchematicViewer from "./SchematicViewer.jsx";

const fmt = (n) => n.toLocaleString("en-GB");

export default function Results({ schematic }) {
  const { done, toggle, clear } = useChecklist(`materials:${schematic.name}:${schematic.total}`);
  const [sort, setSort] = useState("count");
  const [hideDone, setHideDone] = useState(false);
  const [copied, setCopied] = useState(false);

  const rows = useMemo(() => {
    const byName = (a, b) => a.name.localeCompare(b.name);
    const byCount = (a, b) => b.count - a.count;
    const list = [...schematic.materials].sort(sort === "name" ? byName : byCount);
    return hideDone ? list.filter((m) => !done.has(m.item)) : list;
  }, [schematic, sort, hideDone, done]);

  const finished = schematic.materials.filter((m) => done.has(m.item)).length;
  const size = schematic.size ? schematic.size.join(" × ") : `${schematic.regions} regions`;

  function copyList() {
    const text = schematic.materials.map((m) => `${fmt(m.count)} ${m.name}`).join("\n");
    navigator.clipboard.writeText(text).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500); });
  }

  return (
    <section className="panel">
      <h2>{schematic.name}</h2>
      <SchematicViewer parts={schematic.parts} />
      <p className="summary">
        <b>{fmt(schematic.total)}</b> blocks across <b>{schematic.kinds}</b> materials ({size}).
      </p>
      <ul className="storage">
        <li><b>{fmt(schematic.stacks)}</b> {schematic.stacks === 1 ? "Stack" : "Stacks"}</li>
        <li><b>{fmt(schematic.boxes)}</b> Shulker {schematic.boxes === 1 ? "box" : "boxes"}</li>
        <li><b>{fmt(schematic.chests)}</b> Double {schematic.chests === 1 ? "chest" : "chests"}</li>
      </ul>

      <div className="progress" role="progressbar" aria-valuemin="0" aria-valuemax={schematic.kinds} aria-valuenow={finished}>
        <div style={{ width: `${(finished / schematic.kinds) * 100}%` }} />
      </div>
      <p className="muted">{finished} of {schematic.kinds} materials gathered</p>

      <div className="toolbar">
        <div className="modes">
          <button className={sort === "count" ? "active" : ""} onClick={() => setSort("count")}>Most needed</button>
          <button className={sort === "name" ? "active" : ""} onClick={() => setSort("name")}>A to Z</button>
        </div>
        <label className="check"><input type="checkbox" checked={hideDone} onChange={(e) => setHideDone(e.target.checked)} /> Hide gathered</label>
        <button className="button" onClick={copyList}>{copied ? "Copied" : "Copy list"}</button>
        <button className="button" onClick={clear} disabled={finished === 0}>Clear ticks</button>
      </div>

      <MaterialTable rows={rows} done={done} onToggle={toggle} empty="Everything is gathered." />
      <p className="note">
        Doors, beds and tall plants count once, and double slabs count twice. Water and lava are left out. A few
        blocks (crops, cauldrons, wall signs) are matched to the item you place, so check anything unusual. The 3D preview draws every block as a cube and leaves out small things like torches and signs. Drag to turn it, scroll to zoom.
      </p>
    </section>
  );
}

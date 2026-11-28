import { useRef, useState } from "react";

export default function DropZone({ onFile, busy, compact }) {
  const [over, setOver] = useState(false);
  const input = useRef(null);
  const pick = (files) => files[0] && onFile(files[0]);

  return (
    <div
      className={`drop${over ? " over" : ""}${compact ? " compact" : ""}`}
      onDragOver={(e) => { e.preventDefault(); setOver(true); }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); pick(e.dataTransfer.files); }}
    >
      <p className="drop-title">
        {busy ? "Reading…" : compact ? "Drop another file to replace this list" : "Drop a .litematic, .schem or .nbt file here"}
      </p>
      <button className="button primary" disabled={busy} onClick={() => input.current.click()}>Choose a file</button>
      {!compact && <small>Your file is read in your browser and never uploaded.</small>}
      <input ref={input} type="file" accept=".litematic,.schem,.nbt,.schematic" hidden onChange={(e) => { pick(e.target.files); e.target.value = ""; }} />
    </div>
  );
}

const fmt = (n) => n.toLocaleString("en-GB");

function amount(m) {
  if (m.stacks === 0) return `${m.rest}`;
  const stacks = `${m.stacks} ${m.stacks === 1 ? "stack" : "stacks"}`;
  return m.rest ? `${stacks} + ${m.rest}` : stacks;
}

export default function MaterialTable({ rows, done, onToggle, empty }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr><th className="col-tick"><span className="sr">Done</span></th><th>Material</th><th>Needed</th><th>As stacks</th></tr>
        </thead>
        <tbody>
          {rows.map((m) => (
            <tr key={m.item} className={done.has(m.item) ? "done" : ""}>
              <td className="col-tick">
                <input type="checkbox" checked={done.has(m.item)} onChange={() => onToggle(m.item)} aria-label={`${m.name} gathered`} />
              </td>
              <td><span className="swatch" style={{ background: m.color }} />{m.name}</td>
              <td className="num">{fmt(m.count)}</td>
              <td className="muted">{amount(m)}{m.stack !== 64 && <small> ({m.stack} per stack)</small>}</td>
            </tr>
          ))}
          {rows.length === 0 && <tr><td colSpan="4" className="empty">{empty}</td></tr>}
        </tbody>
      </table>
    </div>
  );
}

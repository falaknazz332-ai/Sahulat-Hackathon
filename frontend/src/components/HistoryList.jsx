import { dateTime } from "../utils";

// Read-only. The server never lets history be edited or deleted.
export default function HistoryList({ history }) {
  return (
    <ul className="divide-y divide-line">
      {history.map((h) => (
        <li key={h._id} className="flex flex-wrap items-baseline justify-between gap-2 py-2.5 text-sm">
          <div>
            <span className="font-bold">{h.status}</span>
            <span className="text-muted"> by {h.changedBy ? h.changedBy.name : "unknown"} ({h.role})</span>
            {h.note && <p className="text-muted">"{h.note}"</p>}
          </div>
          <time className="text-xs text-muted">{dateTime(h.at)}</time>
        </li>
      ))}
    </ul>
  );
}

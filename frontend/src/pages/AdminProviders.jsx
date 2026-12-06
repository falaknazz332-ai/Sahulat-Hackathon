import { useEffect, useState } from "react";
import api, { errMsg } from "../api/axios";
import { cap, dateTime, money } from "../utils";

export default function AdminProviders() {
  const [status, setStatus] = useState("pending");
  const [list, setList] = useState(null);
  const [rejecting, setRejecting] = useState(null);
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");

  const load = () =>
    api.get("/providers/admin/all", { params: status ? { status } : {} })
      .then((r) => setList(r.data.providers))
      .catch((e) => setError(errMsg(e)));

  useEffect(() => { load(); /* eslint-disable-next-line */ }, [status]);

  const act = async (id, action, body) => {
    setError("");
    try {
      await api.patch(`/providers/${id}/${action}`, body);
      setRejecting(null);
      setReason("");
      load();
    } catch (e) {
      setError(errMsg(e));
    }
  };

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">Providers</h1>
        <select className="input w-auto" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
          <option value="pending">Waiting for review</option>
          <option value="verified">Verified</option>
          <option value="rejected">Rejected</option>
          <option value="">All</option>
        </select>
      </div>

      {error && <p className="mb-3 text-danger">{error}</p>}
      {list && list.length === 0 && <p className="rounded-md border border-dashed border-line p-8 text-center text-muted">No providers in this list.</p>}

      <ul className="divide-y divide-line border-y border-line">
        {list && list.map((p) => (
          <li key={p._id} className="py-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-display text-lg font-bold">{p.user.name} <span className="text-sm font-normal text-muted">({p.user.email})</span></p>
                <p className="text-sm text-muted">{p.category} · {money(p.baseRate)} · {p.areas.map(cap).join(", ")}</p>
                <p className="text-xs text-muted">Applied {dateTime(p.createdAt)} · status: {p.status}</p>
                {p.bio && <p className="mt-1 text-sm">{p.bio}</p>}
                <p className="mt-2 text-sm">
                  Documents:{" "}
                  {p.documents.length === 0 && <span className="text-muted">none</span>}
                  {p.documents.map((d, i) => (
                    <a key={i} href={d.url} target="_blank" rel="noreferrer" className="mr-3 font-bold text-pine underline">{d.name}</a>
                  ))}
                </p>
              </div>
              {p.status === "pending" && (
                <div className="flex gap-2">
                  <button className="btn-primary" onClick={() => act(p._id, "verify")}>Verify</button>
                  <button className="btn-danger" onClick={() => setRejecting(rejecting === p._id ? null : p._id)}>Reject</button>
                </div>
              )}
            </div>
            {rejecting === p._id && (
              <div className="mt-3 flex gap-2">
                <input className="input" placeholder="Reason for rejection" value={reason} onChange={(e) => setReason(e.target.value)} />
                <button className="btn-danger whitespace-nowrap" disabled={!reason.trim()} onClick={() => act(p._id, "reject", { reason })}>Send rejection</button>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

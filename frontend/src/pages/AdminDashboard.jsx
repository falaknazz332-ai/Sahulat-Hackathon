import { useEffect, useState } from "react";
import api, { errMsg } from "../api/axios";
import BookingRow from "../components/BookingRow";
import { STATUS_FLOW, cap, money } from "../utils";

function Bars({ title, rows, format = (x) => x }) {
  const max = Math.max(1, ...rows.map((r) => r.count));
  return (
    <section>
      <h2 className="mb-2 text-lg font-bold">{title}</h2>
      {rows.length === 0 && <p className="text-sm text-muted">No data yet.</p>}
      <ul className="space-y-1.5">
        {rows.map((r) => (
          <li key={r._id} className="text-sm">
            <div className="flex justify-between"><span>{format(r._id)}</span><span className="font-bold">{r.count}</span></div>
            <div className="h-2 rounded-full bg-line"><div className="h-2 rounded-full bg-pine" style={{ width: `${(r.count / max) * 100}%` }} /></div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [list, setList] = useState({ bookings: [], total: 0, page: 1, limit: 20 });
  const [filters, setFilters] = useState({ search: "", status: "", category: "", area: "" });
  const [applied, setApplied] = useState(filters);
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");

  useEffect(() => { api.get("/admin/stats").then((r) => setStats(r.data)).catch((e) => setError(errMsg(e))); }, []);

  useEffect(() => {
    const params = { page };
    Object.entries(applied).forEach(([k, v]) => v && (params[k] = v));
    api.get("/admin/bookings", { params }).then((r) => setList(r.data)).catch((e) => setError(errMsg(e)));
  }, [applied, page]);

  const set = (k) => (e) => setFilters({ ...filters, [k]: e.target.value });
  const submit = (e) => { e.preventDefault(); setPage(1); setApplied(filters); };
  const pages = Math.max(1, Math.ceil(list.total / list.limit));

  return (
    <div className="space-y-10">
      <h1 className="text-3xl font-bold">Dashboard</h1>
      {error && <p className="text-danger">{error}</p>}

      {stats && (
        <>
          <section className="grid gap-6 sm:grid-cols-3">
            <div><p className="text-sm text-muted">Total bookings</p><p className="font-display text-4xl font-bold">{stats.totalBookings}</p></div>
            <div><p className="text-sm text-muted">Revenue (simulated)</p><p className="font-display text-4xl font-bold">{money(stats.revenue.total)}</p></div>
            <div><p className="text-sm text-muted">Paid bookings</p><p className="font-display text-4xl font-bold">{stats.revenue.paidBookings}</p></div>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-bold">Bookings by status</h2>
            <ul className="flex flex-wrap gap-x-8 gap-y-2">
              {[...STATUS_FLOW, "Cancelled"].map((s) => (
                <li key={s}><span className="font-display text-2xl font-bold">{stats.byStatus[s]}</span> <span className="text-sm text-muted">{s}</span></li>
              ))}
            </ul>
          </section>

          <div className="grid gap-10 md:grid-cols-2">
            <Bars title="By category" rows={stats.byCategory} />
            <Bars title="By area" rows={stats.byArea} format={cap} />
          </div>
        </>
      )}

      <section>
        <h2 className="mb-3 text-lg font-bold">All bookings</h2>
        <form onSubmit={submit} className="mb-4 flex flex-wrap gap-2">
          <input className="input w-56" placeholder="Search tracking number or address" value={filters.search} onChange={set("search")} aria-label="Search" />
          <select className="input w-auto" value={filters.status} onChange={set("status")} aria-label="Status">
            <option value="">All statuses</option>
            {[...STATUS_FLOW, "Cancelled"].map((s) => <option key={s}>{s}</option>)}
          </select>
          <input className="input w-36" placeholder="Category" value={filters.category} onChange={set("category")} aria-label="Category" />
          <input className="input w-36" placeholder="Area" value={filters.area} onChange={set("area")} aria-label="Area" />
          <button className="btn-primary">Apply filters</button>
        </form>

        {list.bookings.length === 0 && <p className="rounded-md border border-dashed border-line p-8 text-center text-muted">No bookings match.</p>}
        <div className="divide-y divide-line border-y border-line">
          {list.bookings.map((b) => <BookingRow key={b._id} b={b} />)}
        </div>

        <div className="mt-4 flex items-center justify-between text-sm">
          <span className="text-muted">{list.total} bookings · page {page} of {pages}</span>
          <div className="flex gap-2">
            <button className="btn-ghost" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
            <button className="btn-ghost" disabled={page >= pages} onClick={() => setPage(page + 1)}>Next</button>
          </div>
        </div>
      </section>
    </div>
  );
}

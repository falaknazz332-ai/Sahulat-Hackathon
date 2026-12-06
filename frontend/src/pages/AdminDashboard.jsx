import { useEffect, useState } from "react";
import api, { errMsg } from "../api/axios";
import BookingRow from "../components/BookingRow";
import { STATUS_FLOW, cap, money } from "../utils";

function Breakdown({ title, rows, format = (value) => value, emptyMessage }) {
  const max = Math.max(1, ...rows.map((row) => row.count));

  return (
    <section className="rounded-2xl border border-line bg-white p-5 shadow-sm">
      <div className="mb-5">
        <h2 className="text-lg font-bold">{title}</h2>
        <p className="mt-1 text-sm text-muted">Bookings grouped by {title.toLowerCase().replace("bookings by ", "")}.</p>
      </div>
      {rows.length === 0 ? (
        <p className="rounded-lg bg-paper px-4 py-6 text-center text-sm text-muted">{emptyMessage}</p>
      ) : (
        <ul className="space-y-4">
          {rows.map((row) => (
            <li key={row._id}>
              <div className="mb-1.5 flex justify-between gap-3 text-sm">
                <span className="truncate">{format(row._id)}</span>
                <span className="font-bold tabular-nums">{row.count}</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-pine-wash">
                <div
                  className="h-full rounded-full bg-pine"
                  style={{ width: `${(row.count / max) * 100}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function RevenueChart({ days }) {
  const recentDays = days.slice(-7);
  const max = Math.max(1, ...recentDays.map((day) => day.revenue));

  return (
    <section className="rounded-2xl border border-line bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold">Revenue activity</h2>
          <p className="mt-1 text-sm text-muted">Successful payments by day</p>
        </div>
        {recentDays.length > 0 && (
          <span className="text-xs font-medium text-muted">Latest {recentDays.length} active days</span>
        )}
      </div>
      {recentDays.length === 0 ? (
        <p className="rounded-lg bg-paper px-4 py-8 text-center text-sm text-muted">No successful payments yet.</p>
      ) : (
        <div className="flex h-40 items-end gap-3 sm:gap-5" aria-label="Revenue chart">
          {recentDays.map((day) => {
            const date = new Date(`${day._id}T00:00:00`);
            const label = date.toLocaleDateString("en-PK", { day: "numeric", month: "short" });
            const height = Math.max(8, (day.revenue / max) * 100);

            return (
              <div key={day._id} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2">
                <span className="max-w-full truncate text-[10px] font-medium text-muted sm:text-xs">
                  {money(day.revenue)}
                </span>
                <div className="flex h-24 w-full items-end rounded-t-md bg-pine-wash">
                  <div
                    className="w-full rounded-t-md bg-pine transition-[height]"
                    style={{ height: `${height}%` }}
                    title={`${label}: ${money(day.revenue)}`}
                  />
                </div>
                <span className="text-[10px] text-muted sm:text-xs">{label}</span>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

function Metric({ label, value, note, accent = false }) {
  return (
    <section className={`rounded-2xl border p-5 shadow-sm ${accent ? "border-pine bg-pine text-white" : "border-line bg-white"}`}>
      <p className={`text-sm ${accent ? "text-white/75" : "text-muted"}`}>{label}</p>
      <p className="mt-3 font-display text-3xl font-bold tracking-tight tabular-nums">{value}</p>
      <p className={`mt-2 text-xs ${accent ? "text-white/70" : "text-muted"}`}>{note}</p>
    </section>
  );
}

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [list, setList] = useState({ bookings: [], total: 0, page: 1, limit: 20 });
  const [listLoading, setListLoading] = useState(true);
  const [filters, setFilters] = useState({ search: "", status: "", category: "", area: "" });
  const [applied, setApplied] = useState(filters);
  const [page, setPage] = useState(1);
  const [statsError, setStatsError] = useState("");
  const [listError, setListError] = useState("");

  useEffect(() => {
    let active = true;
    setStatsLoading(true);
    api.get("/admin/stats")
      .then((response) => {
        if (active) setStats(response.data);
      })
      .catch((error) => {
        if (active) setStatsError(errMsg(error));
      })
      .finally(() => {
        if (active) setStatsLoading(false);
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    const params = { page };
    Object.entries(applied).forEach(([key, value]) => {
      if (value) params[key] = value;
    });

    setListLoading(true);
    setListError("");
    api.get("/admin/bookings", { params })
      .then((response) => {
        if (active) setList(response.data);
      })
      .catch((error) => {
        if (active) setListError(errMsg(error));
      })
      .finally(() => {
        if (active) setListLoading(false);
      });
    return () => { active = false; };
  }, [applied, page]);

  const updateFilter = (key) => (event) => {
    setFilters((current) => ({ ...current, [key]: event.target.value }));
  };
  const submit = (event) => {
    event.preventDefault();
    setPage(1);
    setApplied({ ...filters });
  };
  const pages = Math.max(1, Math.ceil(list.total / list.limit));
  const statuses = [...STATUS_FLOW, "Cancelled"];

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-pine-soft">Sahulat operations</p>
          <h1 className="text-3xl font-bold sm:text-4xl">Dashboard</h1>
          <p className="mt-2 text-sm text-muted">A current overview of bookings and service activity.</p>
        </div>
        <span className="rounded-full border border-line bg-white px-3 py-1.5 text-xs font-medium text-muted">
          Admin overview
        </span>
      </header>

      {statsError && <p className="rounded-lg border border-danger/20 bg-danger-wash px-4 py-3 text-sm text-danger" role="alert">{statsError}</p>}

      {statsLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Loading dashboard statistics">
          {[0, 1, 2, 3].map((item) => <div key={item} className="h-32 animate-pulse rounded-2xl bg-line/70" />)}
        </div>
      ) : stats ? (
        <>
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Metric label="Total bookings" value={stats.totalBookings} note="All service requests" accent />
            <Metric label="Revenue" value={money(stats.revenue.total)} note="From successful payments" />
            <Metric label="Paid bookings" value={stats.revenue.paidBookings} note="Payments completed" />
            <Metric label="Awaiting action" value={stats.byStatus.Requested || 0} note="New requests to review" />
          </section>

          <section className="grid gap-5 xl:grid-cols-[1.4fr_1fr]">
            <RevenueChart days={stats.revenue.byDay} />
            <section className="rounded-2xl border border-line bg-white p-5 shadow-sm sm:p-6">
              <div className="mb-5">
                <h2 className="text-lg font-bold">Booking status</h2>
                <p className="mt-1 text-sm text-muted">Current distribution across all requests</p>
              </div>
              <ul className="grid grid-cols-2 gap-3">
                {statuses.map((status) => (
                  <li key={status} className="rounded-xl bg-paper p-3">
                    <p className="font-display text-2xl font-bold tabular-nums">{stats.byStatus[status] || 0}</p>
                    <p className="mt-1 text-xs text-muted">{status}</p>
                  </li>
                ))}
              </ul>
            </section>
          </section>

          <section className="grid gap-5 md:grid-cols-2">
            <Breakdown title="Bookings by category" rows={stats.byCategory} emptyMessage="No category data yet." />
            <Breakdown title="Bookings by area" rows={stats.byArea} format={cap} emptyMessage="No area data yet." />
          </section>
        </>
      ) : null}

      <section className="overflow-hidden rounded-2xl border border-line bg-white shadow-sm">
        <div className="border-b border-line p-5 sm:p-6">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="text-xl font-bold">All bookings</h2>
              <p className="mt-1 text-sm text-muted">Search and review service requests.</p>
            </div>
            <span className="text-sm text-muted">{list.total} total</span>
          </div>
          <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(220px,2fr)_repeat(3,minmax(120px,1fr))_auto]">
            <input
              className="input"
              placeholder="Tracking number or address"
              value={filters.search}
              onChange={updateFilter("search")}
              aria-label="Search tracking number or address"
            />
            <select className="input" value={filters.status} onChange={updateFilter("status")} aria-label="Filter by status">
              <option value="">All statuses</option>
              {statuses.map((status) => <option key={status}>{status}</option>)}
            </select>
            <input className="input" placeholder="Category" value={filters.category} onChange={updateFilter("category")} aria-label="Filter by category" />
            <input className="input" placeholder="Area" value={filters.area} onChange={updateFilter("area")} aria-label="Filter by area" />
            <button type="submit" className="btn-primary whitespace-nowrap">Apply filters</button>
          </form>
        </div>

        {listError && <p className="m-5 rounded-lg border border-danger/20 bg-danger-wash px-4 py-3 text-sm text-danger" role="alert">{listError}</p>}
        {listLoading ? (
          <p className="px-5 py-10 text-center text-sm text-muted" role="status">Loading bookings...</p>
        ) : list.bookings.length === 0 ? (
          <p className="px-5 py-10 text-center text-sm text-muted">No bookings match these filters.</p>
        ) : (
          <div className="divide-y divide-line px-4 sm:px-6">
            {list.bookings.map((booking) => <BookingRow key={booking._id} b={booking} />)}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-5 py-4 text-sm sm:px-6">
          <span className="text-muted">Page {page} of {pages}</span>
          <div className="flex gap-2">
            <button type="button" className="btn-ghost" disabled={page <= 1 || listLoading} onClick={() => setPage((current) => current - 1)}>
              Previous
            </button>
            <button type="button" className="btn-ghost" disabled={page >= pages || listLoading} onClick={() => setPage((current) => current + 1)}>
              Next
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

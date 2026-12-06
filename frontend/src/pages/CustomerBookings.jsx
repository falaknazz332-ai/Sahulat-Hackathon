import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { errMsg } from "../api/axios";
import BookingRow from "../components/BookingRow";
import { STATUS_FLOW } from "../utils";
import { useNotifications } from "../context/NotificationsContext";

export default function CustomerBookings() {
  const [bookings, setBookings] = useState(null);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const { statusEvent } = useNotifications();

  // Reload on filter change and whenever a live status event arrives
  useEffect(() => {
    api.get("/bookings", { params: status ? { status } : {} })
      .then((r) => setBookings(r.data.bookings))
      .catch((e) => setError(errMsg(e)));
  }, [status, statusEvent]);

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-3xl font-bold">My bookings</h1>
        <div className="flex items-center gap-2">
          <select className="input w-auto" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
            <option value="">All statuses</option>
            {[...STATUS_FLOW, "Cancelled"].map((s) => <option key={s}>{s}</option>)}
          </select>
          <Link to="/bookings/new" className="btn-accent">Book a service</Link>
        </div>
      </div>

      {error && <p className="text-danger">{error}</p>}
      {!bookings && !error && <p className="text-muted">Loading...</p>}
      {bookings && bookings.length === 0 && (
        <p className="rounded-md border border-dashed border-line p-8 text-center text-muted">
          No bookings yet. <Link to="/bookings/new" className="font-bold text-pine underline">Book your first service</Link>.
        </p>
      )}
      <div className="divide-y divide-line border-y border-line">
        {bookings && bookings.map((b) => <BookingRow key={b._id} b={b} />)}
      </div>
    </div>
  );
}

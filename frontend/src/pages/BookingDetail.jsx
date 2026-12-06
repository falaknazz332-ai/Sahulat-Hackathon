import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api, { errMsg } from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { useNotifications } from "../context/NotificationsContext";
import Tracker from "../components/Tracker";
import StatusBadge from "../components/StatusBadge";
import VerifiedBadge from "../components/VerifiedBadge";
import HistoryList from "../components/HistoryList";
import { cap, dateTime, money } from "../utils";

// What the provider does next at each step
const PROVIDER_NEXT = {
  Requested: ["Accepted", "Accept job"],
  Accepted: ["On the way", "I'm on the way"],
  "On the way": ["In Progress", "Start work"],
  "In Progress": ["Completed", "Mark completed"],
};

export default function BookingDetail() {
  const { id } = useParams();
  const { user, refreshUser } = useAuth();
  const { statusEvent } = useNotifications();
  const [booking, setBooking] = useState(null);
  const [history, setHistory] = useState([]);
  const [paid, setPaid] = useState(false);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // One key per booking page. If the customer clicks Pay twice or retries after a network error,
  // the server sees the same key and never charges twice.
  const payKey = useRef(crypto.randomUUID());

  const load = useCallback(async () => {
    try {
      const [b, h] = await Promise.all([api.get(`/bookings/${id}`), api.get(`/bookings/${id}/history`)]);
      setBooking(b.data.booking);
      setHistory(h.data.history);
      try {
        await api.get(`/payments/bookings/${id}/receipt`);
        setPaid(true);
      } catch {
        setPaid(false);
      }
    } catch (e) {
      setError(errMsg(e));
    }
  }, [id]);

  useEffect(() => { load(); }, [load]);

  // Live update: reload when the server says this booking changed
  useEffect(() => {
    if (statusEvent && statusEvent.bookingId === id) load();
  }, [statusEvent, id, load]);

  const run = async (fn) => {
    setBusy(true);
    setError("");
    try { await fn(); } catch (e) { setError(errMsg(e)); }
    setBusy(false);
  };

  const changeStatus = (status) =>
    run(async () => {
      await api.patch(`/bookings/${id}/status`, { status, note: note || undefined });
      setNote("");
      await load();
    });

  const pay = () =>
    run(async () => {
      await api.post(`/payments/bookings/${id}/pay`, {}, { headers: { "Idempotency-Key": payKey.current } });
      await refreshUser();
      await load();
    });

  if (error && !booking) return <p className="text-danger">{error}</p>;
  if (!booking) return <p className="text-muted">Loading...</p>;

  const s = booking.status;
  const terminal = s === "Completed" || s === "Cancelled";
  const role = user.role;
  const canCancel =
    (role === "customer" && ["Requested", "Accepted"].includes(s)) ||
    (role === "provider" && s === "Accepted") ||
    (role === "admin" && !terminal);
  const providerNext = role === "provider" ? PROVIDER_NEXT[s] : null;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">{booking.trackingNumber}</h1>
          <p className="text-muted">{booking.category} in {cap(booking.area)}</p>
        </div>
        <StatusBadge status={s} />
      </div>

      <section className="rounded-md border border-line bg-white p-6">
        <Tracker status={s} />
      </section>

      <div className="grid gap-8 md:grid-cols-2">
        <section>
          <h2 className="mb-2 text-lg font-bold">Details</h2>
          <dl className="divide-y divide-line border-y border-line text-sm">
            {[
              ["Customer", booking.customer && booking.customer.name],
              ["Provider", booking.provider ? <span className="inline-flex items-center gap-2">{booking.provider.name} <VerifiedBadge /></span> : "Waiting for a provider"],
              ["Address", booking.address],
              ["Scheduled", dateTime(booking.scheduledAt)],
              ["Price", money(booking.price)],
              ["Notes", booking.description || "None"],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 py-2">
                <dt className="text-muted">{k}</dt>
                <dd className="text-right font-medium">{v}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="space-y-6">
          {(providerNext || canCancel) && (
            <div>
              <h2 className="mb-2 text-lg font-bold">Update this booking</h2>
              <input className="input mb-3" placeholder="Add a note (optional)" value={note} onChange={(e) => setNote(e.target.value)} />
              <div className="flex flex-wrap gap-2">
                {providerNext && (
                  <button className="btn-primary" disabled={busy} onClick={() => changeStatus(providerNext[0])}>{providerNext[1]}</button>
                )}
                {canCancel && (
                  <button className="btn-danger" disabled={busy} onClick={() => changeStatus("Cancelled")}>Cancel booking</button>
                )}
              </div>
            </div>
          )}

          {role === "customer" && s !== "Cancelled" && (
            <div>
              <h2 className="mb-2 text-lg font-bold">Payment</h2>
              {paid ? (
                <div className="flex items-center justify-between rounded-md bg-pine-wash px-4 py-3">
                  <p className="font-bold text-pine">Paid from your wallet</p>
                  <Link to={`/bookings/${id}/receipt`} className="btn-primary">View receipt</Link>
                </div>
              ) : (
                <div className="flex items-center justify-between rounded-md border border-line bg-white px-4 py-3">
                  <p className="text-sm text-muted">Your wallet: {money(user.walletBalance)}</p>
                  <button className="btn-accent" disabled={busy} onClick={pay}>Pay {money(booking.price)}</button>
                </div>
              )}
            </div>
          )}

          {role !== "customer" && paid && (
            <Link to={`/bookings/${id}/receipt`} className="btn-ghost">View receipt</Link>
          )}

          {error && <p className="rounded-md bg-danger-wash px-3 py-2 text-sm text-danger" role="alert">{error}</p>}
        </section>
      </div>

      <section>
        <h2 className="mb-1 text-lg font-bold">History</h2>
        <HistoryList history={history} />
      </section>
    </div>
  );
}

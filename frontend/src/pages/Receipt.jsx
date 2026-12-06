import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api, { errMsg } from "../api/axios";
import { cap, dateTime, money } from "../utils";

export default function Receipt() {
  const { id } = useParams();
  const [r, setR] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get(`/payments/bookings/${id}/receipt`).then((x) => setR(x.data.receipt)).catch((e) => setError(errMsg(e)));
  }, [id]);

  if (error) return <p className="text-danger">{error}</p>;
  if (!r) return <p className="text-muted">Loading...</p>;

  const rows = [
    ["Booking", r.trackingNumber],
    ["Customer", r.customer],
    ["Provider", r.provider || "Not assigned"],
    ["Service", `${r.category} in ${cap(r.area)}`],
    ["Scheduled", dateTime(r.scheduledAt)],
    ["Paid on", dateTime(r.paidAt)],
    ["Method", r.method],
  ];

  return (
    <div className="mx-auto max-w-md">
      <div className="no-print mb-4 flex justify-between">
        <Link to={`/bookings/${id}`} className="text-sm font-bold text-pine underline">Back to booking</Link>
        <button className="btn-ghost" onClick={() => window.print()}>Print</button>
      </div>
      <div className="border-2 border-dashed border-pine bg-white p-8">
        <p className="font-display text-2xl font-bold">Sahulat receipt</p>
        <p className="text-sm text-muted">{r.receiptNumber}</p>
        <dl className="my-6 divide-y divide-line border-y border-line text-sm">
          {rows.map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4 py-2">
              <dt className="text-muted">{k}</dt>
              <dd className="text-right font-medium">{v}</dd>
            </div>
          ))}
        </dl>
        <p className="flex items-baseline justify-between">
          <span className="font-bold">Total paid</span>
          <span className="font-display text-3xl font-bold">{money(r.amount)}</span>
        </p>
      </div>
    </div>
  );
}

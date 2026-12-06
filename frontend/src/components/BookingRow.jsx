import { Link } from "react-router-dom";
import StatusBadge from "./StatusBadge";
import { cap, dateTime, money } from "../utils";

export default function BookingRow({ b }) {
  return (
    <Link
      to={`/bookings/${b._id}`}
      className="flex flex-wrap items-center justify-between gap-3 py-3 hover:bg-pine-wash/60 sm:px-2"
    >
      <div>
        <p className="font-display text-base font-bold">{b.trackingNumber}</p>
        <p className="text-sm text-muted">
          {b.category} in {cap(b.area)} · {dateTime(b.scheduledAt)}
        </p>
      </div>
      <div className="flex items-center gap-3">
        <span className="text-sm font-bold">{money(b.price)}</span>
        <StatusBadge status={b.status} />
      </div>
    </Link>
  );
}

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useNotifications } from "../context/NotificationsContext";
import { dateTime } from "../utils";

export default function NotificationBell() {
  const { notifications, unreadCount, markRead, markAllRead } = useNotifications();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const openItem = async (n) => {
    if (!n.read) await markRead(n._id);
    setOpen(false);
    if (n.booking) navigate(`/bookings/${n.booking}`);
  };

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="relative rounded-md p-2 text-white hover:bg-white/10"
        aria-label={`Notifications, ${unreadCount} unread`}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 01-3.4 0" />
        </svg>
        {unreadCount > 0 && (
          <span className="absolute -right-0.5 -top-0.5 min-w-[18px] rounded-full bg-saffron px-1 text-center text-[11px] font-bold leading-[18px] text-ink">
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-30 mt-2 w-80 max-w-[85vw] rounded-md border border-line bg-white text-ink shadow-lg">
          <div className="flex items-center justify-between border-b border-line px-3 py-2">
            <p className="text-sm font-bold">Notifications</p>
            {unreadCount > 0 && (
              <button onClick={markAllRead} className="text-xs font-bold text-pine underline">
                Mark all as read
              </button>
            )}
          </div>
          <ul className="max-h-80 overflow-y-auto">
            {notifications.length === 0 && <li className="px-3 py-6 text-center text-sm text-muted">Nothing here yet.</li>}
            {notifications.map((n) => (
              <li key={n._id}>
                <button
                  onClick={() => openItem(n)}
                  className={`block w-full border-b border-line px-3 py-2.5 text-left hover:bg-pine-wash/60 ${n.read ? "" : "bg-saffron-wash/60"}`}
                >
                  <p className="text-sm font-bold">{n.title}</p>
                  {n.message && <p className="text-sm text-muted">{n.message}</p>}
                  <p className="mt-0.5 text-xs text-muted">{dateTime(n.createdAt)}</p>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

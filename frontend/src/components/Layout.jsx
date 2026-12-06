import { useEffect } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useNotifications } from "../context/NotificationsContext";
import NotificationBell from "./NotificationBell";
import { money } from "../utils";

const LINKS = {
  customer: [["/bookings", "My bookings"], ["/bookings/new", "Book a service"], ["/wallet", "Wallet"]],
  provider: [["/jobs", "Jobs"], ["/apply", "My application"]],
  admin: [["/admin", "Dashboard"], ["/admin/providers", "Providers"]],
};

function Toast() {
  const { toast, clearToast } = useNotifications();
  const navigate = useNavigate();
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(clearToast, 5000);
    return () => clearTimeout(t);
  }, [toast, clearToast]);
  if (!toast) return null;
  return (
    <button
      onClick={() => { clearToast(); if (toast.booking) navigate(`/bookings/${toast.booking}`); }}
      className="no-print fixed bottom-4 right-4 z-40 max-w-xs rounded-md border-l-4 border-saffron bg-pine px-4 py-3 text-left text-white shadow-lg"
      role="status"
    >
      <p className="text-sm font-bold">{toast.title}</p>
      {toast.message && <p className="text-sm text-white/80">{toast.message}</p>}
    </button>
  );
}

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen">
      <header className="no-print bg-pine text-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-3">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
            <p className="font-display text-xl font-bold">
              Sahulat <span className="ml-1 text-base font-medium text-saffron">سہولت</span>
            </p>
            <nav className="flex gap-1">
              {LINKS[user.role].map(([to, label]) => (
                <NavLink
                  key={to}
                  to={to}
                  end
                  className={({ isActive }) =>
                    `rounded-md px-3 py-1.5 text-sm ${isActive ? "bg-white/15 font-bold" : "text-white/80 hover:bg-white/10"}`
                  }
                >
                  {label}
                </NavLink>
              ))}
            </nav>
          </div>
          <div className="flex items-center gap-2">
            {user.role === "customer" && (
              <span className="hidden text-sm text-white/80 sm:inline">{money(user.walletBalance)}</span>
            )}
            <NotificationBell />
            <span className="hidden text-sm sm:inline">{user.name}</span>
            <button
              onClick={() => { logout(); navigate("/login"); }}
              className="rounded-md border border-white/30 px-3 py-1.5 text-sm hover:bg-white/10"
            >
              Log out
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8">
        <Outlet />
      </main>
      <Toast />
    </div>
  );
}

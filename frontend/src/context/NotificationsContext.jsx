import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { io } from "socket.io-client";
import api, { API_URL } from "../api/axios";
import { useAuth } from "./AuthContext";

const Ctx = createContext(null);
export const useNotifications = () => useContext(Ctx);

export function NotificationsProvider({ children }) {
  const { token } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [statusEvent, setStatusEvent] = useState(null); // last live status change
  const [toast, setToast] = useState(null);

  const load = useCallback(async () => {
    const { data } = await api.get("/notifications");
    setNotifications(data.notifications);
    setUnreadCount(data.unreadCount);
  }, []);

  useEffect(() => {
    if (!token) {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }
    load().catch(() => {});

    // JWT-authenticated socket
    const socket = io(API_URL, { auth: { token } });
    socket.on("notification:new", (n) => {
      setNotifications((prev) => [n, ...prev]);
      setUnreadCount((c) => c + 1);
      setToast(n);
    });
    socket.on("booking:status", (e) => setStatusEvent({ ...e, at: Date.now() }));
    return () => socket.disconnect();
  }, [token, load]);

  const markRead = async (id) => {
    await api.patch(`/notifications/${id}/read`);
    setNotifications((prev) => prev.map((n) => (n._id === id ? { ...n, read: true } : n)));
    setUnreadCount((c) => Math.max(0, c - 1));
  };

  const markAllRead = async () => {
    await api.patch("/notifications/read-all");
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    setUnreadCount(0);
  };

  return (
    <Ctx.Provider value={{ notifications, unreadCount, markRead, markAllRead, statusEvent, toast, clearToast: () => setToast(null) }}>
      {children}
    </Ctx.Provider>
  );
}

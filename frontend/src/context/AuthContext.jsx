import { createContext, useContext, useState } from "react";
import api from "../api/axios";

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export const homeFor = (role) => ({ customer: "/bookings", provider: "/jobs", admin: "/admin" }[role] || "/login");

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem("sahulat_user") || "null"));
  const [token, setToken] = useState(() => localStorage.getItem("sahulat_token"));

  const save = (u, t) => {
    localStorage.setItem("sahulat_user", JSON.stringify(u));
    if (t) localStorage.setItem("sahulat_token", t);
    setUser(u);
    if (t) setToken(t);
  };

  const login = async (email, password) => {
    const { data } = await api.post("/auth/login", { email, password });
    save(data.user, data.token);
    return data.user;
  };

  const signup = async (body) => {
    const { data } = await api.post("/auth/signup", body);
    save(data.user, data.token);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem("sahulat_user");
    localStorage.removeItem("sahulat_token");
    setUser(null);
    setToken(null);
  };

  // Re-read the user (e.g. new wallet balance after a payment)
  const refreshUser = async () => {
    const { data } = await api.get("/auth/me");
    save(data.user);
  };

  return (
    <AuthContext.Provider value={{ user, token, login, signup, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

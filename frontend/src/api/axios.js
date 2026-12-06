import axios from "axios";

export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const api = axios.create({ baseURL: `${API_URL}/api` });

// Attach the JWT to every request
api.interceptors.request.use((cfg) => {
  const token = localStorage.getItem("sahulat_token");
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

// Expired or invalid token: send the user back to login
api.interceptors.response.use(
  (res) => res,
  (err) => {
    const isLogin = err.config && err.config.url && err.config.url.includes("/auth/login");
    if (err.response && err.response.status === 401 && !isLogin) {
      localStorage.removeItem("sahulat_token");
      localStorage.removeItem("sahulat_user");
      window.location.href = "/login";
    }
    return Promise.reject(err);
  }
);

export const errMsg = (e) => (e.response && e.response.data && e.response.data.message) || e.message || "Something went wrong";

export default api;

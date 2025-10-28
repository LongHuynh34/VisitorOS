// web/src/api.js
import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api";

export function setToken(token) { localStorage.setItem("token", token); }
export function getToken() { return localStorage.getItem("token"); }
export function clearToken() { localStorage.removeItem("token"); }

const http = axios.create({
  baseURL: API_URL,
  headers: { "Content-Type": "application/json" },
});

// attach token
http.interceptors.request.use((config) => {
  const t = getToken();
  if (t) config.headers.Authorization = `Bearer ${t}`;
  return config;
});

// handle 401
http.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err?.response?.status === 401) {
      clearToken();
      window.location.href = "/login";
    }
    return Promise.reject(err);
  }
);

const api = {
  // health & auth
  health: () => http.get("/health").then(r => r.data),
  me:     () => http.get("/auth/me").then(r => r.data),
  login:  (email, password) => http.post("/auth/login", { email, password }).then(r => r.data),

  // invitations
  listActive:  () => http.get("/invite/active").then(r => r.data),
  listMine:    () => http.get("/invite/mine").then(r => r.data),
  createInvite:(payload) => http.post("/invite/", payload).then(r => r.data),
  cancelInvite:(id) => http.delete(`/invite/${id}`).then(r => r.data),
  resendInvite:(id) => http.post(`/invite/resend/${id}`).then(r => r.data),

  // ---- admin: users ----
  adminListUsers: () => http.get("/admin/users").then(r => r.data),
  adminCreateUser: (payload) => http.post("/admin/users", payload).then(r => r.data),
  adminSetRole: (id, role) => http.patch(`/admin/users/${id}/role`, null, { params: { role } }).then(r => r.data),
  adminDeleteUser: (id) => http.delete(`/admin/users/${id}`).then(r => r.data),


  listUsers: () => http.get("/admin/users").then(r => r.data),
  createUser: (payload) => http.post("/admin/users", payload).then(r => r.data),
  updateUser: (id, payload) => http.patch('/admin/users/${id}', payload).then(r => r.data),
  deleteUser: (id) => http.delete('/admin/users/${id}').then(r => r.data),
};

export default api;

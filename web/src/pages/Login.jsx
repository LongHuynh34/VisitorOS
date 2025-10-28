import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import api, { setToken } from "../api";

export default function Login() {
  const [email, setEmail] = useState("long.huynh@graphicpkg.com");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const onSubmit = async (e) => {
    e.preventDefault();
    setMsg("");
    setBusy(true);
    try {
      const login = await api.login(email, password); // {access_token, token_type}
      setToken(login.access_token);

      // fetch user to decide destination
      const me = await api.me(); // { role: "host" | "safety_admin", ... }
      const from = location.state?.from;

      if (from) {
        navigate(from, { replace: true });
      } else if (me.role === "safety_admin") {
        navigate("/safety", { replace: true });
      } else {
        navigate("/dashboard", { replace: true });
      }
    } catch (err) {
      setMsg(err?.response?.data?.detail || err.message || "Login failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ maxWidth: 360, margin: "10vh auto", fontFamily: "Inter, system-ui, Arial" }}>
      <h1 style={{ marginBottom: 12 }}>VisitorOS Login</h1>
      <form onSubmit={onSubmit} style={{ display: "grid", gap: 10 }}>
        <input
          type="email"
          placeholder="Email"
          autoComplete="email"
          value={email}
          onChange={(e)=>setEmail(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Password"
          autoComplete="current-password"
          value={password}
          onChange={(e)=>setPassword(e.target.value)}
          required
        />
        <button type="submit" disabled={busy}>{busy ? "Signing in…" : "Sign In"}</button>
      </form>
      {msg && <p style={{ color: "crimson", marginTop: 10 }}>{msg}</p>}
    </div>
  );
}

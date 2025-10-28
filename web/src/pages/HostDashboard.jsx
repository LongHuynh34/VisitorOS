// web/src/pages/HostDashboard.jsx
import React, { useEffect, useState } from "react";
import InviteForm from "../components/InviteForm";
import api, { clearToken } from "../api";

export default function HostDashboard() {
  const [me, setMe] = useState(null);
  const [active, setActive] = useState([]);
  const [mine, setMine] = useState([]);
  const [msg, setMsg] = useState("");

  async function refreshInvites() {
    const [a, m] = await Promise.all([api.listActive(), api.listMine()]);
    setActive(a || []);
    setMine(m || []);
  }

  useEffect(() => {
    (async () => {
      try {
        const user = await api.me();
        setMe(user);
        await refreshInvites();
      } catch {
        // handled by interceptor if 401
        setMsg("Please log in again.");
      }
    })();
  }, []);

  async function handleInviteSubmit(payload) {
    setMsg("");
    try {
      await api.createInvite(payload);
      setMsg(`Invite created for ${payload.visitor_name}`);
      await refreshInvites();
    } catch (err) {
      setMsg(err?.response?.data?.detail || err.message || "Failed to create invite");
    }
  }

  async function cancelInvite(id) {
    setMsg("");
    try {
      await api.cancelInvite(id);
      await refreshInvites();
    } catch (err) {
      setMsg(err?.response?.data?.detail || err.message || "Failed to cancel invite");
    }
  }

  return (
    <div style={{ padding: 24, fontFamily: "Inter, system-ui, Arial" }}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <h1>Host Dashboard</h1>
        <div>
          {me && <span style={{ marginRight: 12 }}>{me.name} ({me.role})</span>}
          <button onClick={() => { clearToken(); window.location.href = "/login"; }}>Logout</button>
        </div>
      </header>

      {/* Shared form used here */}
      <InviteForm onSubmit={handleInviteSubmit} />

      <section style={{ marginTop: 20, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <div style={{ border: "1px solid #ddd", borderRadius: 8, padding: 12 }}>
          <h3>Active Invitations</h3>
          <ul>
            {active.map((inv) => (
              <li key={inv.id} style={{ display: "flex", justifyContent: "space-between", margin: "6px 0" }}>
                <span>
                  {inv.visitor_name} — {inv.company || "—"} — {new Date(inv.visit_date).toLocaleString()}
                </span>
                <button onClick={() => cancelInvite(inv.id)}>Cancel</button>
              </li>
            ))}
            {!active?.length && <li>None</li>}
          </ul>
        </div>
        <div style={{ border: "1px solid #ddd", borderRadius: 8, padding: 12 }}>
          <h3>My Invitations</h3>
          <ul>
            {mine.map((inv) => (
              <li key={inv.id} style={{ display: "flex", justifyContent: "space-between", margin: "6px 0" }}>
                <span>
                  {inv.visitor_name} — {inv.company || "—"} — {new Date(inv.visit_date).toLocaleString()}
                </span>
                <button onClick={() => cancelInvite(inv.id)}>Cancel</button>
              </li>
            ))}
            {!mine?.length && <li>None</li>}
          </ul>
        </div>
      </section>

      {msg && <p style={{ marginTop: 12, background: "#f6f8fa", padding: 10, borderRadius: 6 }}>{msg}</p>}
    </div>
  );
}

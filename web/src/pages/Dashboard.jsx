import React, { useEffect, useState } from "react";
import api, { clearToken } from "../api";
import dayjs from "dayjs";

export default function Dashboard() {
  const [health, setHealth] = useState("…");
  const [active, setActive] = useState([]);
  const [mine, setMine] = useState([]);
  const [msg, setMsg] = useState("");
  const [form, setForm] = useState({
    visitor_name: "",
    visitor_email: "",
    company: "",
    visit_date: "",
  });

  async function load() {
    setMsg("");
    try {
      const h = await api.health();
      setHealth(h.data.status || "ok");
      const a = await api.listActive().catch(() => ({ data: [] }));
      const m = await api.listMine().catch(() => ({ data: [] }));
      setActive(a.data || []);
      setMine(m.data || []);
    } catch {
      setHealth("error");
    }
  }

  useEffect(() => { load(); }, []);

  async function onInvite(e) {
    e.preventDefault();
    setMsg("");
    try {
      const payload = {
        visitor_name: form.visitor_name,
        visitor_email: form.visitor_email,
        company: form.company || null,
        visit_date: new Date(form.visit_date).toISOString(),
      };
      await api.createInvite(payload);
      setMsg("Invitation sent.");
      setForm({ visitor_name: "", visitor_email: "", company: "", visit_date: "" });
      load();
    } catch (err) {
      setMsg(err?.response?.data?.detail || err.message || "Failed to invite");
    }
  }

  async function onCancel(id) {
    try { await api.cancelInvite(id); load(); }
    catch (err) { setMsg(err?.response?.data?.detail || err.message); }
  }

  async function onResend(id) {
    try { await api.resendInvite(id); setMsg("Resent"); }
    catch (err) { setMsg(err?.response?.data?.detail || err.message); }
  }

  function logout() {
    clearToken();
    window.location.href = "/login";
  }

  return (
    <div style={{ padding: 24, fontFamily: "Inter, sans-serif" }}>
      <header style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
        <h1>VisitorOS — Dashboard</h1>
        <div>
          <span style={{ marginRight: 16 }}>API: <b>{health}</b></span>
          <button onClick={logout}>Logout</button>
        </div>
      </header>

      <section style={{ marginTop: 24 }}>
        <h2>Create Invitation</h2>
        <form onSubmit={onInvite} style={{ display:"grid", gap:8, maxWidth:480 }}>
          <input placeholder="Visitor name" value={form.visitor_name}
                 onChange={(e)=>setForm({ ...form, visitor_name: e.target.value })} required />
          <input type="email" placeholder="Visitor email" value={form.visitor_email}
                 onChange={(e)=>setForm({ ...form, visitor_email: e.target.value })} required />
          <input placeholder="Company (optional)" value={form.company}
                 onChange={(e)=>setForm({ ...form, company: e.target.value })} />
          <input type="datetime-local" value={form.visit_date}
                 onChange={(e)=>setForm({ ...form, visit_date: e.target.value })} required />
          <button type="submit">Send Invite</button>
        </form>
        {msg && <p style={{ marginTop: 10 }}>{msg}</p>}
      </section>

      <section style={{ marginTop: 24 }}>
        <h2>Active Visitors</h2>
        <ul>
          {active.map((x) => (
            <li key={x.id}>
              <b>{x.visitor_name}</b> — {x.company || "—"} — {dayjs(x.visit_date).format("YYYY-MM-DD HH:mm")}
              <button style={{ marginLeft: 8 }} onClick={()=>onResend(x.id)}>Resend</button>
              <button style={{ marginLeft: 8 }} onClick={()=>onCancel(x.id)}>Cancel</button>
            </li>
          ))}
          {!active.length && <li>None</li>}
        </ul>
      </section>

      <section style={{ marginTop: 24 }}>
        <h2>My Invites</h2>
        <ul>
          {mine.map((x) => (
            <li key={x.id}>
              <b>{x.visitor_name}</b> — {x.company || "—"} — {dayjs(x.visit_date).format("YYYY-MM-DD HH:mm")}
              <button style={{ marginLeft: 8 }} onClick={()=>onResend(x.id)}>Resend</button>
              <button style={{ marginLeft: 8 }} onClick={()=>onCancel(x.id)}>Cancel</button>
            </li>
          ))}
          {!mine.length && <li>None</li>}
        </ul>
      </section>

      {/* NEXT: add a “Users” section to create hosts (after we add the backend endpoint) */}
    </div>
  );
}

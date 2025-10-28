import React, { useEffect, useState } from "react";
import api from "../api";

export default function ManageUsers() {
  const [me, setMe] = useState(null);
  const [users, setUsers] = useState([]);
  const [msg, setMsg] = useState("");
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "host",
    is_active: true,
  });

  async function load() {
    setMsg("");
    try {
      const meData = await api.me();
      setMe(meData);
      const list = await api.listUsers();
      setUsers(list);
    } catch (err) {
      setMsg(err?.response?.data?.detail || err.message || "Failed to load users");
    }
  }

  useEffect(() => { load(); }, []);

  async function createUser(e) {
    e.preventDefault();
    setMsg("");
    try {
      await api.createUser(form);
      setForm({ name: "", email: "", password: "", role: "host", is_active: true });
      await load();
      setMsg("User created");
    } catch (err) {
      setMsg(err?.response?.data?.detail || err.message || "Failed to create user");
    }
  }

  async function toggleActive(u) {
    try {
      await api.updateUser(u.id, { is_active: !u.is_active });
      await load();
    } catch (err) {
      setMsg(err?.response?.data?.detail || err.message || "Failed to update user");
    }
  }

  async function changeRole(u, role) {
    try {
      await api.updateUser(u.id, { role });
      await load();
    } catch (err) {
      setMsg(err?.response?.data?.detail || err.message || "Failed to change role");
    }
  }

  async function resetPassword(u) {
    const pw = prompt(`New password for ${u.email}:`);
    if (!pw) return;
    try {
      await api.updateUser(u.id, { password: pw });
      setMsg("Password updated");
    } catch (err) {
      setMsg(err?.response?.data?.detail || err.message || "Failed to reset password");
    }
  }

  async function remove(u) {
    if (!confirm(`Delete user ${u.email}?`)) return;
    try {
      await api.deleteUser(u.id);
      await load();
    } catch (err) {
      setMsg(err?.response?.data?.detail || err.message || "Failed to delete user");
    }
  }

  if (me && me.role !== "safety_admin") {
    return <div style={{ padding: 24 }}><h2>Not allowed</h2></div>;
  }

  return (
    <div style={{ padding: 24, fontFamily: "Inter, system-ui, Arial" }}>
      <h1>Manage Users</h1>

      <section style={{ marginTop: 20, padding: 16, border: "1px solid #ddd", borderRadius: 8 }}>
        <h2>Create</h2>
        <form onSubmit={createUser} style={{ display: "grid", gap: 8, maxWidth: 520 }}>
          <input placeholder="Name" value={form.name} onChange={(e)=>setForm({ ...form, name:e.target.value })} required />
          <input type="email" placeholder="Email" value={form.email} onChange={(e)=>setForm({ ...form, email:e.target.value })} required />
          <input type="password" placeholder="Password" value={form.password} onChange={(e)=>setForm({ ...form, password:e.target.value })} required />
          <select value={form.role} onChange={(e)=>setForm({ ...form, role:e.target.value })}>
            <option value="host">host</option>
            <option value="safety_admin">safety_admin</option>
          </select>
          <label style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <input type="checkbox" checked={form.is_active} onChange={(e)=>setForm({ ...form, is_active:e.target.checked })} />
            Active
          </label>
          <button type="submit">Create</button>
        </form>
      </section>

      <section style={{ marginTop: 20, padding: 16, border: "1px solid #ddd", borderRadius: 8 }}>
        <h2>All users</h2>
        <ul style={{ listStyle: "none", padding: 0 }}>
          {users.map(u => (
            <li key={u.id} style={{ display: "grid", gridTemplateColumns: "1fr auto auto auto auto", gap: 8, alignItems: "center", padding: "8px 0", borderBottom: "1px solid #eee" }}>
              <div>
                <div><b>{u.name}</b> — {u.email}</div>
                <div style={{ fontSize: 12, opacity: 0.7 }}>role: {u.role} • active: {String(u.is_active)}</div>
              </div>
              <select value={u.role} onChange={(e)=>changeRole(u, e.target.value)}>
                <option value="host">host</option>
                <option value="safety_admin">safety_admin</option>
              </select>
              <button onClick={()=>toggleActive(u)}>{u.is_active ? "Deactivate" : "Activate"}</button>
              <button onClick={()=>resetPassword(u)}>Reset PW</button>
              <button onClick={()=>remove(u)} style={{ color: "crimson" }}>Delete</button>
            </li>
          ))}
          {!users.length && <li>None</li>}
        </ul>
      </section>

      {msg && <p style={{ marginTop: 12, background: "#f6f8fa", padding: 10, borderRadius: 6 }}>{msg}</p>}
    </div>
  );
}

// web/src/pages/SafetyDashboard.jsx
import React, { useEffect, useState } from "react";
import InviteForm from "../components/InviteForm";
import api, { clearToken } from "../api";

export default function SafetyDashboard() {
  const [me, setMe] = useState(null);

  // invites
  const [active, setActive] = useState([]);
  const [mine, setMine] = useState([]);

  // users (admin)
  const [users, setUsers] = useState([]);
  const [newUser, setNewUser] = useState({
    name: "",
    email: "",
    password: "",
    role: "host",
  });

  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(true);

  async function refreshInvites() {
    const [a, m] = await Promise.all([api.listActive(), api.listMine()]);
    setActive(a || []);
    setMine(m || []);
  }

  async function refreshUsers() {
    const list = await api.adminListUsers();
    setUsers(list || []);
  }

  useEffect(() => {
    (async () => {
      try {
        const user = await api.me();
        setMe(user);
        await refreshInvites();

        if (user?.role === "safety_admin") {
          await refreshUsers();
        }
      } catch {
        setMsg("Please log in again.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // ---- INVITES ----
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

  // ---- USERS (ADMIN) ----
  async function createUser(e) {
    e.preventDefault();
    setMsg("");
    try {
      if (!newUser.name || !newUser.email || !newUser.password) {
        setMsg("Please fill name, email, and password.");
        return;
      }
      await api.adminCreateUser({
        name: newUser.name,
        email: newUser.email,
        password: newUser.password,
        role: newUser.role, // "host" or "safety_admin"
      });
      setMsg(`User created: ${newUser.email}`);
      setNewUser({ name: "", email: "", password: "", role: "host" });
      await refreshUsers();
    } catch (err) {
      setMsg(err?.response?.data?.detail || err.message || "Failed to create user");
    }
  }

  async function changeRole(id, role) {
    setMsg("");
    try {
      await api.adminSetRole(id, role);
      await refreshUsers();
    } catch (err) {
      setMsg(err?.response?.data?.detail || err.message || "Failed to update role");
    }
  }

  async function deleteUser(id) {
    setMsg("");
    try {
      await api.adminDeleteUser(id);
      await refreshUsers();
    } catch (err) {
      setMsg(err?.response?.data?.detail || err.message || "Failed to delete user");
    }
  }

  const isSafety = me?.role === "safety_admin";

  if (loading) {
    return (
      <div style={{ padding: 24, fontFamily: "Inter, system-ui, Arial" }}>
        <p>Loading…</p>
      </div>
    );
  }

  return (
    <div style={{ padding: 24, fontFamily: "Inter, system-ui, Arial" }}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <h1>Safety Admin Dashboard</h1>
        <div>
          {me && <span style={{ marginRight: 12 }}>{me.name} ({me.role})</span>}
          <button onClick={() => { clearToken(); window.location.href = "/login"; }}>Logout</button>
        </div>
      </header>

      {/* Invite creation (shared with hosts) */}
      <section style={{ marginTop: 20, border: "1px solid #ddd", borderRadius: 8, padding: 16 }}>
        <h2>Create Invitation</h2>
        <InviteForm onSubmit={handleInviteSubmit} />
      </section>

      {/* Invitations lists */}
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

      {/* Manage users (visible only to safety_admin) */}
      {isSafety && (
        <section style={{ marginTop: 24, border: "1px solid #ddd", borderRadius: 8, padding: 16 }}>
          <h2>Manage Users</h2>

          <form onSubmit={createUser} style={{ display: "grid", gap: 8, maxWidth: 520, marginBottom: 16 }}>
            <input
              type="text"
              placeholder="Full name"
              value={newUser.name}
              onChange={(e)=>setNewUser({ ...newUser, name: e.target.value })}
              required
            />
            <input
              type="email"
              placeholder="Email"
              value={newUser.email}
              onChange={(e)=>setNewUser({ ...newUser, email: e.target.value })}
              required
            />
            <input
              type="password"
              placeholder="Temporary password"
              value={newUser.password}
              onChange={(e)=>setNewUser({ ...newUser, password: e.target.value })}
              required
            />
            <select
              value={newUser.role}
              onChange={(e)=>setNewUser({ ...newUser, role: e.target.value })}
            >
              <option value="host">Host</option>
              <option value="safety_admin">Safety Admin</option>
            </select>
            <button type="submit">Create User</button>
          </form>

          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr>
                  <th style={{ textAlign: "left", borderBottom: "1px solid #eee", padding: 8 }}>Name</th>
                  <th style={{ textAlign: "left", borderBottom: "1px solid #eee", padding: 8 }}>Email</th>
                  <th style={{ textAlign: "left", borderBottom: "1px solid #eee", padding: 8 }}>Role</th>
                  <th style={{ textAlign: "left", borderBottom: "1px solid #eee", padding: 8 }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id}>
                    <td style={{ padding: 8 }}>{u.name}</td>
                    <td style={{ padding: 8 }}>{u.email}</td>
                    <td style={{ padding: 8 }}>{u.role}</td>
                    <td style={{ padding: 8, display: "flex", gap: 8 }}>
                      <select
                        value={u.role}
                        onChange={(e)=>changeRole(u.id, e.target.value)}
                      >
                        <option value="host">Host</option>
                        <option value="safety_admin">Safety Admin</option>
                      </select>
                      <button onClick={() => deleteUser(u.id)}>Delete</button>
                    </td>
                  </tr>
                ))}
                {!users?.length && (
                  <tr><td colSpan={4} style={{ padding: 8 }}>No users</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {msg && <p style={{ marginTop: 12, background: "#f6f8fa", padding: 10, borderRadius: 6 }}>{msg}</p>}
    </div>
  );
}

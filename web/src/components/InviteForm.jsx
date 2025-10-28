// web/src/components/InviteForm.jsx
import React, { useState } from "react";

/**
 * Props:
 *  - onSubmit: async (payload) => Promise<void>
 *  - title?: string
 *  - submitText?: string
 */
export default function InviteForm({ onSubmit, title = "Create Invitation", submitText = "Create Invite" }) {
  const [form, setForm] = useState({
    visitor_name: "",
    visitor_email: "",
    company: "",
    visit_date: "",
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const payload = {
        visitor_name: form.visitor_name.trim(),
        visitor_email: form.visitor_email.trim(),
        company: form.company.trim() || null,
        visit_date: new Date(form.visit_date).toISOString(), // backend expects ISO
      };
      await onSubmit(payload);
      // reset on success
      setForm({ visitor_name: "", visitor_email: "", company: "", visit_date: "" });
    } catch (err) {
      setError(err?.response?.data?.detail || err.message || "Failed to create invite");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section style={{ marginTop: 20, padding: 16, border: "1px solid #ddd", borderRadius: 8 }}>
      <h2>{title}</h2>
      <form onSubmit={handleSubmit} style={{ display: "grid", gap: 8, maxWidth: 520 }}>
        <input
          type="text"
          placeholder="Visitor name"
          value={form.visitor_name}
          onChange={(e)=>setForm({ ...form, visitor_name: e.target.value })}
          required
        />
        <input
          type="email"
          placeholder="Visitor email"
          value={form.visitor_email}
          onChange={(e)=>setForm({ ...form, visitor_email: e.target.value })}
          required
        />
        <input
          type="text"
          placeholder="Company (optional)"
          value={form.company}
          onChange={(e)=>setForm({ ...form, company: e.target.value })}
        />
        <input
          type="datetime-local"
          placeholder="Visit date/time"
          value={form.visit_date}
          onChange={(e)=>setForm({ ...form, visit_date: e.target.value })}
          required
        />
        <button type="submit" disabled={busy}>{busy ? "Submitting..." : submitText}</button>
      </form>
      {error && <p style={{ marginTop: 10, background: "#fff3f3", padding: 10, borderRadius: 6 }}>{error}</p>}
    </section>
  );
}

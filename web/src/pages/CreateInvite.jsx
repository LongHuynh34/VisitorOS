import { useState } from "react";
import { api } from "../api";
import { useNavigate } from "react-router-dom";


export default function CreateInvite() {
  const [visitor_name, setVisitorName] = useState("");
  const [visitor_email, setVisitorEmail] = useState("");
  const [company, setCompany] = useState("");
  const [visit_date, setVisitDate] = useState("");
  const [msg, setMsg] = useState(null);
  const [err, setErr] = useState(null);
  const nav = useNavigate();


  async function submit(e) {
    e.preventDefault(); setErr(null); setMsg(null);
    try {
      const iso = new Date(visit_date).toISOString();
      const res = await api.createInvite({ visitor_name, visitor_email, company, visit_date: iso });
      setMsg(`Invite created for ${res.visitor_name}.`);
      setTimeout(()=> nav("/"), 700);
    } catch (e) { setErr(e.message || "Failed to create invite"); }
  }


  return (
    <div style={{ maxWidth:640, margin:"40px auto", fontFamily:"system-ui" }}>
      <h1>New Invite</h1>
      <form onSubmit={submit}>
        <label>Visitor Name</label>
        <input value={visitor_name} onChange={e=>setVisitorName(e.target.value)} style={inp} required />
        <label>Visitor Email</label>
        <input type="email" value={visitor_email} onChange={e=>setVisitorEmail(e.target.value)} style={inp} required />
        <label>Company</label>
        <input value={company} onChange={e=>setCompany(e.target.value)} style={inp} />
        <label>Visit Date/Time</label>
        <input type="datetime-local" value={visit_date} onChange={e=>setVisitDate(e.target.value)} style={inp} required />
        {err && <div style={{ color:"crimson", marginBottom:10 }}>{err}</div>}
        {msg && <div style={{ color:"green", marginBottom:10 }}>{msg}</div>}
        <button style={btn}>Create Invite</button>
      </form>
    </div>
  );
}
const inp = { width:"100%", padding:10, marginTop:6, borderRadius:6, border:"1px solid #ccc" };
const btn = { padding:"10px 14px", borderRadius:6, border:"none", background:"#0d6efd", color:"#fff", cursor:"pointer", marginTop:16 };

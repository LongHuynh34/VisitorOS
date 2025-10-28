import { useEffect, useState } from "react";


export default function PublicCheckin() {
  const [msg, setMsg] = useState("Checking you in…");
  const [ok, setOk] = useState(false);


  useEffect(() => {
    const token = location.pathname.split("/").pop();
    fetch(`${import.meta.env.VITE_API_URL}/invite/checkin/${token}`)
      .then(async res => {
        const body = await res.json().catch(()=> ({}));
        if(res.ok) { setOk(true); setMsg(body.message || "Checked in. Welcome!"); }
        else { setMsg(body.detail || "Check-in failed."); }
      })
      .catch(()=> setMsg("Network error."));
  }, []);


  return (
    <div style={{ maxWidth:520, margin:"80px auto", fontFamily:"system-ui", textAlign:"center" }}>
      <h1>Visitor Check-In</h1>
      <p style={{ color: ok ? "green" : "crimson" }}>{msg}</p>
    </div>
  );
}

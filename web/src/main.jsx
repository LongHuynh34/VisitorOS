import React, { useEffect, useState } from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route, Navigate, useLocation, useNavigate } from "react-router-dom";
import api, { getToken, clearToken } from "./api";
import ManageUsers from "./pages/ManageUsers";

// Pages
import Login from "./pages/Login";
import HostDashboard from "./pages/HostDashboard";
import SafetyDashboard from "./pages/SafetyDashboard";

// ----- Auth Guards -----
function PrivateRoute({ children }) {
  return getToken() ? children : <Navigate to="/login" replace />;
}

// Redirect logged-in users away from /login
function LoginGate() {
  const loc = useLocation();
  if (getToken()) {
    const to = (loc.state && loc.state.from) ? loc.state.from : "/resolve";
    return <Navigate to={to} replace />;
  }
  return <Login />;
}

// Resolve route: fetch /me and push user to the right dashboard
function ResolveRoute() {
  const navigate = useNavigate();
  const [state, setState] = useState({ loading: true, error: "" });

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const me = await api.me(); // { id, name, email, role }
        if (!mounted) return;
        if (me.role === "safety_admin") {
          navigate("/safety", { replace: true });
        } else {
          navigate("/dashboard", { replace: true }); // default host
        }
      } catch (err) {
        // token probably bad/expired
        clearToken();
        if (mounted) {
          setState({ loading: false, error: "Unauthorized. Please log in again." });
          navigate("/login", { replace: true, state: { from: "/" } });
        }
      }
    })();
    return () => { mounted = false; };
  }, [navigate]);

  if (state.loading) return <div style={{ padding: 24 }}>Loading…</div>;
  if (state.error)   return <div style={{ padding: 24, color: "crimson" }}>{state.error}</div>;
  return null;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginGate />} />

        {/* Resolve role and send to the correct dashboard */}
        <Route
          path="/"
          element={
            <PrivateRoute>
              <ResolveRoute />
            </PrivateRoute>
          }
        />

        {/* Explicit dashboards (deep-linkable) */}
        <Route
          path="/dashboard"
          element={
            <PrivateRoute>
              <HostDashboard />
            </PrivateRoute>
          }
        />
        <Route
          path="/safety"
          element={
            <PrivateRoute>
              <SafetyDashboard />
            </PrivateRoute>
          }
        />

        <Route
          path="/manage-users"
          element={
            <PrivateRoute>
              <ManageUsers />
            </PrivateRoute>
          }
        />
        
        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);

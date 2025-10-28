import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import CreateInvite from "./pages/CreateInvite";
import { getToken } from "./api";
import PublicCheckin from "./pages/PublicCheckin";

function PrivateRoute({ children }) {
  return getToken() ? children : <Navigate to="/login" replace />;
}


export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
        <Route path="/create" element={<PrivateRoute><CreateInvite /></PrivateRoute>} />
        <Route path="*" element={<Navigate to="/" />} />
        <Route path="/checkin/token" element={<PublicCheckin />} />
      </Routes>
    </BrowserRouter>
  );
}

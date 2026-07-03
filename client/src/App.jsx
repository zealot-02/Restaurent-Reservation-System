import React from "react";
import { Routes, Route } from "react-router-dom";
import NavBar from "./components/layout/NavBar.jsx";
import Home from "./pages/Home.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Customer from "./pages/Customer.jsx";
import Admin from "./pages/Admin.jsx";
import PortalSelect from "./pages/PortalSelect.jsx";
import AdminRegister from "./pages/AdminRegister.jsx";
import ProtectedRoute from "./routes/Protected.jsx";

function App() {
  return (
    <>
      <NavBar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/portal-select" element={<PortalSelect />} />
        <Route path="/admin-register" element={<AdminRegister />} />
        
        {/* Protected Customer Routes */}
        <Route
          path="/customer"
          element={
            <ProtectedRoute allowedRoles={["customer"]}>
              <Customer />
            </ProtectedRoute>
          }
        />

        {/* Protected Admin Routes */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <Admin />
            </ProtectedRoute>
          }
        />

        {/* Catch-all Redirect */}
        <Route path="*" element={<Home />} />
      </Routes>
    </>
  );
}

export default App;

import React from "react";
import { useNavigate } from "react-router-dom";

export const PortalSelect = () => {
  const navigate = useNavigate();

  const handleSelectPortal = (role) => {
    navigate(`/login?role=${role}`);
  };

  return (
    <div className="container" style={{ minHeight: "80vh", display: "flex", flexDirection: "column", justifyContent: "center" }}>
      <div style={{ textAlign: "center", marginBottom: "48px" }}>
        <span className="section-tag">Portal Entry Gate</span>
        <h1 style={{ fontSize: "38px", fontWeight: "800", marginBottom: "16px", fontFamily: "'Outfit', sans-serif" }}>Choose Your Portal</h1>
        <p style={{ color: "var(--text-secondary)", fontSize: "15px", maxWidth: "600px", margin: "0 auto" }}>
          Select the correct workspace path below. Both systems utilize the same secure JWT backend authentication pipeline.
        </p>
      </div>

      <div className="portal-card-container">
        {/* Customer Portal Card */}
        <div className="portal-card" style={{ height: "390px" }}>
          <div className="portal-card-icon-wrapper">
            👥
          </div>
          <h2 style={{ fontSize: "22px", fontWeight: "800", marginBottom: "12px", fontFamily: "'Outfit', sans-serif" }}>Customer Portal</h2>
          <p style={{ color: "var(--text-secondary)", fontSize: "14px", lineHeight: "1.6", marginBottom: "24px", flexGrow: 1 }}>
            Find restaurant profiles, select party sizes, claim dining tables instantly, and review your historical bookings.
          </p>
          <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: "10px" }}>
            <button onClick={() => handleSelectPortal("customer")} className="btn btn-primary" style={{ width: "100%" }}>
              Log In as Diner
            </button>
            <button onClick={() => navigate("/register")} className="btn btn-outline" style={{ width: "100%", fontSize: "13px" }}>
              Create Diner Account
            </button>
          </div>
        </div>

        {/* Admin Portal Card */}
        <div className="portal-card" style={{ height: "390px" }}>
          <div className="portal-card-icon-wrapper" style={{ background: "rgba(6,182,212,0.15)", color: "var(--info)" }}>
            🛠️
          </div>
          <h2 style={{ fontSize: "22px", fontWeight: "800", marginBottom: "12px", fontFamily: "'Outfit', sans-serif" }}>Administrator Portal</h2>
          <p style={{ color: "var(--text-secondary)", fontSize: "14px", lineHeight: "1.6", marginBottom: "24px", flexGrow: 1 }}>
            Configure table counts, manage capacities, confirm or cancel bookings, and monitor restaurant occupancy analytics.
          </p>
          <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: "10px" }}>
            <button onClick={() => handleSelectPortal("admin")} className="btn btn-primary" style={{ width: "100%", background: "var(--accent-hover)" }}>
              Access Admin Workspace
            </button>
            <button onClick={() => navigate("/admin-register")} className="btn btn-outline" style={{ width: "100%", fontSize: "13px" }}>
              Register Your Restaurant
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PortalSelect;

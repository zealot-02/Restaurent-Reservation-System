import React, { useState, useContext, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { AuthContext } from "../contexts/AuthContext.jsx";

export const Login = () => {
  const { login, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const roleParam = searchParams.get("role") || "customer"; // defaults to customer
  const isRegisteredSuccess = searchParams.get("registered") === "true";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [capsLockActive, setCapsLockActive] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [localError, setLocalError] = useState(null);
  const [loading, setLoading] = useState(false);

  const isConfigAdmin = roleParam === "admin";

  useEffect(() => {
    // Read remembered email
    const rem = localStorage.getItem("rememberedEmail");
    if (rem) {
      setEmail(rem);
      setRememberMe(true);
    }
  }, []);

  const handleKeyUp = (e) => {
    // Detect caps lock status
    if (e.getModifierState && typeof e.getModifierState === "function") {
      setCapsLockActive(e.getModifierState("CapsLock"));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError(null);
    setLoading(true);

    try {
      const user = await login(email, password);

      // CRITICAL ROLE SEPARATION GATING (Item 6)
      if (isConfigAdmin && user.role !== "admin") {
        logout(); // Wipe the invalid session!
        throw new Error("This account belongs to Customer Portal.");
      }
      if (!isConfigAdmin && user.role !== "customer") {
        logout(); // Wipe the invalid session!
        throw new Error("This account belongs to Administrator Portal.");
      }

      // Remember me logic
      if (rememberMe) {
        localStorage.setItem("rememberedEmail", email);
      } else {
        localStorage.removeItem("rememberedEmail");
      }

      if (user.role === "admin") {
        navigate("/admin");
      } else {
        navigate("/customer");
      }
    } catch (err) {
      setLocalError(err.message || "Failed to log in. Please check credentials.");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = (e) => {
    e.preventDefault();
    alert("Password reset instruction has been sent to your registered email (Mocked).");
  };

  return (
    <div className="container" style={{ minHeight: "80vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div 
        className="auth-card glass-panel" 
        style={{ 
          borderColor: isConfigAdmin ? "rgba(6,182,212,0.2)" : "rgba(99,102,241,0.2)",
          boxShadow: isConfigAdmin ? "0 20px 40px -15px rgba(6,182,212,0.15)" : "0 20px 40px -15px rgba(99,102,241,0.15)"
        }}
      >
        <div style={{ textAlign: "center", marginBottom: "28px" }}>
          <div 
            style={{ 
              width: "56px", 
              height: "56px", 
              borderRadius: "12px", 
              background: isConfigAdmin ? "rgba(6,182,212,0.1)" : "rgba(99,102,241,0.1)",
              color: isConfigAdmin ? "var(--info)" : "var(--accent-color)",
              display: "inline-flex", 
              alignItems: "center", 
              justifyContent: "center", 
              fontSize: "24px",
              marginBottom: "16px"
            }}
          >
            {isConfigAdmin ? "🛠️" : "👥"}
          </div>
          <h2 style={{ fontSize: "28px", fontWeight: "800", margin: 0, fontFamily: "'Outfit', sans-serif" }}>
            {isConfigAdmin ? "Administrator Portal" : "Customer Portal"}
          </h2>
          <p style={{ color: "var(--text-secondary)", fontSize: "13px", marginTop: "8px" }}>
            {isConfigAdmin ? "Authenticate to moderate bookings and manage table assets" : "Sign in to schedule a new table booking slot"}
          </p>
        </div>
        
        {isRegisteredSuccess && (
          <div className="alert alert-success">
            Registration successful! Please sign in with your credentials.
          </div>
        )}
        {localError && <div className="alert alert-error">{localError}</div>}
        {capsLockActive && <div className="alert alert-warning">⚠️ Caps Lock is active.</div>}

        <form onSubmit={handleSubmit} onKeyUp={handleKeyUp}>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              className="form-control"
              placeholder={isConfigAdmin ? "admin@restaurant.com" : "customer@restaurant.com"}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <div className="password-input-wrapper">
              <input
                type={showPassword ? "text" : "password"}
                className="form-control"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button 
                type="button" 
                className="password-toggle-btn"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? "🙈" : "👁️"}
              </button>
            </div>
          </div>

          {/* Remember Me & Forgot Password Row */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", margin: "16px 0 24px 0" }}>
            <label className="checkbox-group" style={{ margin: 0 }}>
              <input
                type="checkbox"
                className="checkbox-control"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              />
              <span>Remember Me</span>
            </label>
            <a 
              href="#" 
              onClick={handleForgotPassword}
              style={{ color: "var(--accent-color)", textDecoration: "none", fontSize: "13px", fontWeight: "600" }}
            >
              Forgot Password?
            </a>
          </div>

          <button 
            type="submit" 
            className="btn btn-primary" 
            style={{ 
              width: "100%", 
              background: isConfigAdmin ? "var(--accent-hover)" : "var(--accent-color)"
            }} 
            disabled={loading}
          >
            {loading ? "Verifying..." : "Log In"}
          </button>
        </form>

        <div style={{ background: "rgba(255,255,255,0.02)", border: "1px dashed var(--border-glass)", padding: "12px", borderRadius: "8px", marginTop: "24px", fontSize: "12px" }}>
          💡 <strong>Seeded Test Login:</strong>
          <div style={{ marginTop: "4px", color: "var(--text-secondary)" }}>
            Email: <code>{isConfigAdmin ? "admin@restaurant.com" : "customer@restaurant.com"}</code><br />
            Password: <code>{isConfigAdmin ? "admin123" : "customer123"}</code>
          </div>
        </div>

        {!isConfigAdmin && (
          <p style={{ textAlign: "center", marginTop: "20px", fontSize: "13px", color: "var(--text-secondary)" }}>
            Don't have a diner account?{" "}
            <Link to="/register" style={{ color: "var(--accent-color)", textDecoration: "none", fontWeight: "600" }}>
              Register here
            </Link>
          </p>
        )}
      </div>
    </div>
  );
};

export default Login;

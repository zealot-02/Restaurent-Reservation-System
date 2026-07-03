import React, { useState, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../contexts/AuthContext.jsx";

export const Register = () => {
  const { register, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  
  // State
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [capsLockActive, setCapsLockActive] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);
  
  // Error & Status
  const [localError, setLocalError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleKeyUp = (e) => {
    if (e.getModifierState && typeof e.getModifierState === "function") {
      setCapsLockActive(e.getModifierState("CapsLock"));
    }
  };

  const getPasswordStrength = (pwd) => {
    if (!pwd) return "";
    if (pwd.length < 6) return "weak";
    const hasLetters = /[a-zA-Z]/.test(pwd);
    const hasNumbers = /[0-9]/.test(pwd);
    const hasSpecial = /[^a-zA-Z0-9]/.test(pwd);
    if (hasLetters && hasNumbers && hasSpecial && pwd.length >= 8) return "strong";
    if (hasLetters && hasNumbers) return "medium";
    return "weak";
  };

  const strength = getPasswordStrength(password);
  const passMatch = password === confirmPassword;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError(null);

    if (password !== confirmPassword) {
      setLocalError("Passwords do not match.");
      return;
    }

    if (!acceptTerms) {
      setLocalError("You must accept the terms and conditions.");
      return;
    }

    setLoading(true);

    try {
      await register(name, email, password);
      logout();
      navigate("/login?role=customer&registered=true");
    } catch (err) {
      setLocalError(err.message || "Failed to register. Email might already exist.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ minHeight: "85vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div className="auth-card glass-panel" style={{ borderColor: "rgba(99,102,241,0.2)" }}>
        
        <div style={{ textAlign: "center", marginBottom: "24px" }}>
          <div style={{ fontSize: "28px", marginBottom: "8px" }}>👥</div>
          <h2 style={{ fontSize: "26px", fontWeight: "800", margin: 0, fontFamily: "'Outfit', sans-serif" }}>Customer Registration</h2>
          <p style={{ color: "var(--text-secondary)", fontSize: "13px", marginTop: "6px" }}>
            Create a diner account to start booking tables
          </p>
        </div>

        {localError && <div className="alert alert-error">{localError}</div>}
        {capsLockActive && <div className="alert alert-warning">⚠️ Caps Lock is active.</div>}

        <form onSubmit={handleSubmit} onKeyUp={handleKeyUp}>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. Jane Doe"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              className="form-control"
              placeholder="e.g. jane@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Phone Number</label>
            <input
              type="tel"
              className="form-control"
              placeholder="e.g. +1-555-0100"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <div className="password-input-wrapper">
              <input
                type={showPassword ? "text" : "password"}
                className="form-control"
                placeholder="Min 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={6}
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
            {password && (
              <div style={{ marginTop: "6px" }}>
                <div style={{ fontSize: "11px", color: "var(--text-secondary)", display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
                  <span>Password strength:</span>
                  <span style={{ fontWeight: "700", textTransform: "capitalize" }}>{strength}</span>
                </div>
                <div className={`password-strength-bar strength-${strength}`}></div>
              </div>
            )}
          </div>

          <div className="form-group">
            <label className="form-label">Confirm Password</label>
            <div className="password-input-wrapper">
              <input
                type={showPassword ? "text" : "password"}
                className="form-control"
                placeholder="Re-enter password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                minLength={6}
                required
              />
            </div>
            {confirmPassword && (
              <div style={{ fontSize: "11px", marginTop: "4px", color: passMatch ? "var(--success)" : "var(--error)" }}>
                {passMatch ? "✓ Passwords match" : "✗ Passwords do not match"}
              </div>
            )}
          </div>

          <div className="form-group" style={{ margin: "20px 0" }}>
            <label className="checkbox-group">
              <input
                type="checkbox"
                className="checkbox-control"
                checked={acceptTerms}
                onChange={(e) => setAcceptTerms(e.target.checked)}
              />
              <span>I accept the dining terms and conditions</span>
            </label>
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: "100%" }} disabled={loading}>
            {loading ? "Registering..." : "Create Account"}
          </button>
        </form>

        <p style={{ textAlign: "center", marginTop: "20px", fontSize: "13px", color: "var(--text-secondary)" }}>
          Already have an account?{" "}
          <Link to="/login?role=customer" style={{ color: "var(--accent-color)", textDecoration: "none", fontWeight: "600" }}>
            Log in here
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;

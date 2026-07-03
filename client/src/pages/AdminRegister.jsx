import React, { useState, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../contexts/AuthContext.jsx";

export const AdminRegister = () => {
  const { apiUrl, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  // Restaurant fields (Item 9 requirements)
  const [restName, setRestName] = useState("");
  const [restCategory, setRestCategory] = useState("Fine Dining");
  const [cuisine, setCuisine] = useState("");
  const [restEmail, setRestEmail] = useState("");
  const [restPhone, setRestPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [country, setCountry] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [openHours, setOpenHours] = useState("09:00");
  const [closeHours, setCloseHours] = useState("22:00");
  const [description, setDescription] = useState("");
  
  // Scopes/Media inputs (mocked UI collection)
  const [logo, setLogo] = useState("");
  const [banner, setBanner] = useState("");
  const [licenseNumber, setLicenseNumber] = useState("");
  const [gst, setGst] = useState("");

  // Owner Admin Account fields
  const [ownerName, setOwnerName] = useState("");
  const [ownerEmail, setOwnerEmail] = useState("");
  const [ownerPhone, setOwnerPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [capsLockActive, setCapsLockActive] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);

  // States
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

    if (!agreeTerms) {
      setLocalError("You must agree to the terms and conditions.");
      return;
    }

    setLoading(true);

    try {
      // Step A: Register the Owner/Admin Account
      const authRes = await fetch(`${apiUrl}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: ownerName,
          email: ownerEmail,
          password,
          role: "admin",
        }),
      });

      const authData = await authRes.json();
      if (!authRes.ok || !authData.success) {
        throw new Error(authData.message || "Failed to create administrator account.");
      }

      const tempToken = authData.token;

      // Step B: Create the Restaurant Profile using the admin token
      const restRes = await fetch(`${apiUrl}/restaurants`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${tempToken}`,
        },
        body: JSON.stringify({
          name: restName,
          address: `${address}, ${city}, ${state}, ${country} - ${postalCode}`,
          phone: restPhone,
          email: restEmail,
          openingTime: openHours,
          closingTime: closeHours,
          description: description || `Welcome to ${restName}`,
        }),
      });

      const restData = await restRes.json();
      if (!restRes.ok || !restData.success) {
        throw new Error(restData.message || "Failed to create restaurant profile.");
      }

      logout();
      navigate("/login?role=admin&registered=true");
    } catch (err) {
      setLocalError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ minHeight: "85vh" }}>
      <div className="admin-register-card glass-panel" style={{ borderColor: "rgba(6,182,212,0.2)" }}>
        
        <div style={{ textAlign: "center", marginBottom: "32px" }}>
          <div style={{ fontSize: "28px", marginBottom: "8px" }}>⚙️</div>
          <h2 style={{ fontSize: "26px", fontWeight: "800", margin: 0, fontFamily: "'Outfit', sans-serif" }}>Restaurant Registration Portal</h2>
          <p style={{ color: "var(--text-secondary)", fontSize: "13px", marginTop: "6px" }}>
            Establish a restaurant business profile and administrator account
          </p>
        </div>

        {localError && <div className="alert alert-error">{localError}</div>}
        {capsLockActive && <div className="alert alert-warning">⚠️ Caps Lock is active.</div>}

        <form onSubmit={handleSubmit} onKeyUp={handleKeyUp}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "32px" }}>
            
            {/* Left Col: Restaurant Parameters */}
            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              <h3 style={{ fontSize: "16px", color: "var(--accent-color)", margin: "0 0 10px 0", borderBottom: "1px solid var(--border-glass)", paddingBottom: "8px" }}>
                1. Restaurant Settings
              </h3>
              
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                <div className="form-group">
                  <label className="form-label">Restaurant Name</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. Bella Italia"
                    value={restName}
                    onChange={(e) => setRestName(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Restaurant Category</label>
                  <select 
                    className="form-control" 
                    value={restCategory} 
                    onChange={(e) => setRestCategory(e.target.value)}
                  >
                    <option>Fine Dining</option>
                    <option>Casual Dining</option>
                    <option>Cafes</option>
                    <option>BBQ & Grills</option>
                  </select>
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                <div className="form-group">
                  <label className="form-label">Cuisine Style</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. Italian, Fusion"
                    value={cuisine}
                    onChange={(e) => setCuisine(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Business License Number</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. LIC-98218-A"
                    value={licenseNumber}
                    onChange={(e) => setLicenseNumber(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                <div className="form-group">
                  <label className="form-label">Restaurant Email</label>
                  <input
                    type="email"
                    className="form-control"
                    placeholder="e.g. contact@restaurant.com"
                    value={restEmail}
                    onChange={(e) => setRestEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Restaurant Phone</label>
                  <input
                    type="tel"
                    className="form-control"
                    placeholder="e.g. +1-555-0155"
                    value={restPhone}
                    onChange={(e) => setRestPhone(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                <div className="form-group">
                  <label className="form-label">Street Address</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. 456 Dining Ave"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">City</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. Hyderabad"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "16px" }}>
                <div className="form-group">
                  <label className="form-label">State</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. TS"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Country</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. India"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Postal Code</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. 500001"
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                <div className="form-group">
                  <label className="form-label">Opening Time</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. 09:00"
                    value={openHours}
                    onChange={(e) => setOpenHours(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Closing Time</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. 22:00"
                    value={closeHours}
                    onChange={(e) => setCloseHours(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                <div className="form-group">
                  <label className="form-label">Logo Link (URL)</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="https://..."
                    value={logo}
                    onChange={(e) => setLogo(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Banner Link (URL)</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="https://..."
                    value={banner}
                    onChange={(e) => setBanner(e.target.value)}
                  />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                <div className="form-group">
                  <label className="form-label">GST Number (Optional)</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. 36AAAAA1111A1Z1"
                    value={gst}
                    onChange={(e) => setGst(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">About Description</label>
                <textarea
                  className="form-control"
                  style={{ minHeight: "80px", fontFamily: "inherit" }}
                  placeholder="Tell us about your cuisine style..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                />
              </div>
            </div>

            {/* Right Col: Owner Account Parameters */}
            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              <h3 style={{ fontSize: "16px", color: "var(--accent-color)", margin: "0 0 10px 0", borderBottom: "1px solid var(--border-glass)", paddingBottom: "8px" }}>
                2. Admin Credentials
              </h3>

              <div className="form-group">
                <label className="form-label">Owner Full Name</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. Chef John Doe"
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Owner Email Address</label>
                <input
                  type="email"
                  className="form-control"
                  placeholder="e.g. john@restaurant.com"
                  value={ownerEmail}
                  onChange={(e) => setOwnerEmail(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Owner Phone Number</label>
                <input
                  type="tel"
                  className="form-control"
                  placeholder="e.g. +1-555-0100"
                  value={ownerPhone}
                  onChange={(e) => setOwnerPhone(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Access Password</label>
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
                    checked={agreeTerms}
                    onChange={(e) => setAgreeTerms(e.target.checked)}
                  />
                  <span>We agree to partner operational guidelines</span>
                </label>
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: "100%", marginTop: "12px", background: "var(--info)" }} disabled={loading}>
                {loading ? "Registering profile..." : "Create Restaurant Profile"}
              </button>
            </div>

          </div>
        </form>

        <p style={{ textAlign: "center", marginTop: "24px", fontSize: "13px", color: "var(--text-secondary)" }}>
          Already registered?{" "}
          <Link to="/login?role=admin" style={{ color: "var(--accent-color)", textDecoration: "none", fontWeight: "600" }}>
            Log in here
          </Link>
        </p>
      </div>
    </div>
  );
};

export default AdminRegister;

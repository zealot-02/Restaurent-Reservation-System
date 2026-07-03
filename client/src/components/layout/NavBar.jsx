import React, { useContext } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { AuthContext } from "../../contexts/AuthContext.jsx";

export const NavBar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const handleScrollToSection = (id) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    } else {
      navigate("/");
      setTimeout(() => {
        const el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: "smooth" });
      }, 150);
    }
  };

  const isUserAdmin = user && user.role === "admin";
  const isUserCustomer = user && user.role === "customer";

  return (
    <nav className="navbar">
      <Link to="/" onClick={() => handleScrollToSection("hero-section")} className="navbar-brand">
        <span>🍽️</span> Gourmand Bistro
      </Link>
      
      <div className="navbar-links">
        {/* Guest View Navigation Links */}
        {!user && (
          <>
            <button onClick={() => handleScrollToSection("hero-section")} className="navbar-link-btn">
              Home
            </button>
            <button onClick={() => handleScrollToSection("popular-restaurants")} className="navbar-link-btn">
              Restaurants
            </button>
            <button onClick={() => handleScrollToSection("featured-cuisines")} className="navbar-link-btn">
              Cuisines
            </button>
            <button onClick={() => handleScrollToSection("popular-hotels")} className="navbar-link-btn">
              Hotels
            </button>
            <button onClick={() => handleScrollToSection("why-choose-us")} className="navbar-link-btn">
              About
            </button>
            <button onClick={() => handleScrollToSection("faq-accordion-section")} className="navbar-link-btn">
              FAQ
            </button>
          </>
        )}

        {/* Customer Logged-in View */}
        {isUserCustomer && (
          <>
            <NavLink to="/" className={({ isActive }) => `navbar-link ${isActive ? "active" : ""}`}>
              Home
            </NavLink>
            <NavLink to="/customer" className={({ isActive }) => `navbar-link ${isActive ? "active" : ""}`}>
              Book Table
            </NavLink>
            <NavLink to="/customer" className="navbar-link">
              Reservations
            </NavLink>
          </>
        )}

        {/* Admin Logged-in View (Strict Separation) */}
        {isUserAdmin && (
          <>
            <NavLink to="/admin" className={({ isActive }) => `navbar-link ${isActive ? "active" : ""}`}>
              Dashboard
            </NavLink>
            <button onClick={() => handleScrollToSection("admin-reservation-moderation")} className="navbar-link-btn">
              Reservations
            </button>
            <button onClick={() => handleScrollToSection("admin-table-config")} className="navbar-link-btn">
              Tables
            </button>
            <button onClick={() => handleScrollToSection("admin-restaurant-settings")} className="navbar-link-btn">
              Restaurant Settings
            </button>
          </>
        )}
      </div>

      <div className="navbar-links">
        {user ? (
          <>
            <span style={{ color: "var(--text-secondary)", fontSize: "13px", fontWeight: "600", whiteSpace: "nowrap" }}>
              👤 {user.name} ({user.role === "admin" ? "Admin" : "Diner"})
            </span>
            <button onClick={handleLogout} className="btn btn-outline" style={{ padding: "8px 16px", fontSize: "13px" }}>
              Logout
            </button>
          </>
        ) : (
          <Link to="/portal-select" className="btn btn-primary" style={{ padding: "8px 18px", fontSize: "13px" }}>
            Portal Access
          </Link>
        )}
      </div>
    </nav>
  );
};

export default NavBar;

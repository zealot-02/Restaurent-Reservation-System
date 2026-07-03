import React, { useState, useEffect, useContext } from "react";
import { AuthContext } from "../contexts/AuthContext.jsx";

export const Admin = () => {
  const { token, apiUrl, user } = useContext(AuthContext);
  
  // Dashboard states
  const [stats, setStats] = useState(null);
  const [tables, setTables] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [restaurant, setRestaurant] = useState(null);
  
  // States
  const [filterDate, setFilterDate] = useState("");
  const [newTableNumber, setNewTableNumber] = useState("");
  const [newTableCapacity, setNewTableCapacity] = useState("");
  
  // Restaurant Profile state
  const [restName, setRestName] = useState("");
  const [restAddress, setRestAddress] = useState("");
  const [restPhone, setRestPhone] = useState("");
  const [restEmail, setRestEmail] = useState("");
  const [restOpen, setRestOpen] = useState("");
  const [restClose, setRestClose] = useState("");
  const [restDesc, setRestDesc] = useState("");

  // Loading & Status Alerts
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  useEffect(() => {
    loadAdminData();
  }, [apiUrl, token, filterDate]);

  const loadAdminData = async () => {
    try {
      const statsRes = await fetch(`${apiUrl}/dashboard`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const statsData = await statsRes.json();
      if (statsData.success) {
        setStats(statsData.stats);
      }

      const tablesRes = await fetch(`${apiUrl}/tables`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const tablesData = await tablesRes.json();
      if (tablesData.success) {
        setTables(tablesData.tables);
      }

      let url = `${apiUrl}/reservations`;
      if (filterDate) {
        url += `?date=${filterDate}`;
      }
      const resRes = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const resData = await resRes.json();
      if (resData.success) {
        setReservations(resData.reservations);
      }

      const restRes = await fetch(`${apiUrl}/restaurants`, {
        headers: { Authorization: `Bearer ${token}` }, // pass token to trigger owner-specific filter!
      });
      const restData = await restRes.json();
      if (restData.success && restData.restaurants.length > 0) {
        const rest = restData.restaurants[0];
        setRestaurant(rest);
        setRestName(rest.name);
        setRestAddress(rest.address);
        setRestPhone(rest.phone);
        setRestEmail(rest.email);
        setRestOpen(rest.openingTime);
        setRestClose(rest.closingTime);
        setRestDesc(rest.description);
      }
    } catch (err) {
      console.error(err);
      setError("Failed to fetch admin workspace details.");
    } finally {
      setLoading(false);
    }
  };

  // Calculations for Item 11 layout requirements
  const getTodayReservationsCount = () => {
    const today = new Date().toDateString();
    return reservations.filter(r => new Date(r.reservationDate).toDateString() === today).length;
  };

  const getTodayGuestsCount = () => {
    const today = new Date().toDateString();
    return reservations
      .filter(r => new Date(r.reservationDate).toDateString() === today && r.status !== "Cancelled")
      .reduce((sum, r) => sum + r.numberOfGuests, 0);
  };

  const getPendingReservationsCount = () => {
    return reservations.filter(r => r.status === "Pending").length;
  };

  const getOccupiedTablesCount = () => {
    // A table is occupied if there is a Confirmed or Pending reservation overlapping current time
    const now = new Date().getTime();
    return reservations.filter(r => {
      const start = new Date(r.reservationDate).getTime();
      const end = new Date(r.reservationEndDate || (start + 2 * 60 * 60 * 1000)).getTime();
      return (r.status === "Pending" || r.status === "Confirmed") && now >= start && now <= end;
    }).length;
  };

  const getAvailableTablesCount = () => {
    const total = tables.length;
    const occupied = getOccupiedTablesCount();
    const avail = total - occupied;
    return avail < 0 ? 0 : avail;
  };

  // Table Management Actions
  const handleAddTable = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!restaurant) {
      setError("Restaurant profile not loaded.");
      return;
    }

    try {
      const res = await fetch(`${apiUrl}/tables`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          tableNumber: parseInt(newTableNumber),
          capacity: parseInt(newTableCapacity),
          restaurant: restaurant._id,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to create table.");
      }

      setSuccess(`Table ${newTableNumber} created successfully.`);
      setNewTableNumber("");
      setNewTableCapacity("");
      await loadAdminData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteTable = async (id) => {
    // Confirmation prompt (Item 12 requirement)
    if (!window.confirm("Are you sure you want to delete this table? This action cannot be undone.")) return;
    setError(null);
    setSuccess(null);

    try {
      const res = await fetch(`${apiUrl}/tables/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to delete table.");
      }

      setSuccess("Table deleted successfully.");
      await loadAdminData();
    } catch (err) {
      setError(err.message);
    }
  };

  // Reservation Moderation Actions
  const handleConfirmReservation = async (id) => {
    setError(null);
    setSuccess(null);

    try {
      const res = await fetch(`${apiUrl}/reservations/${id}/confirm`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      setSuccess("Reservation status updated to Confirmed.");
      await loadAdminData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCompleteReservation = async (id) => {
    setError(null);
    setSuccess(null);

    try {
      const res = await fetch(`${apiUrl}/reservations/${id}/complete`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      setSuccess("Reservation marked as Completed.");
      await loadAdminData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCancelReservation = async (id) => {
    if (!window.confirm("Are you sure you want to cancel this reservation?")) return;
    setError(null);
    setSuccess(null);

    try {
      const res = await fetch(`${apiUrl}/reservations/${id}/cancel`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      setSuccess("Reservation cancelled successfully.");
      await loadAdminData();
    } catch (err) {
      setError(err.message);
    }
  };

  // Update Settings Actions
  const handleUpdateRestaurant = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!restaurant) return;

    try {
      const res = await fetch(`${apiUrl}/restaurants/${restaurant._id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: restName,
          address: restAddress,
          phone: restPhone,
          email: restEmail,
          openingTime: restOpen,
          closingTime: restClose,
          description: restDesc,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      setSuccess("Restaurant settings updated successfully.");
      await loadAdminData();
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "70vh" }}>
        <div className="loader-spinner"></div>
      </div>
    );
  }

  return (
    <div className="container">
      {/* Dashboard Top Header bar */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "36px", borderBottom: "1px solid var(--border-glass)", paddingBottom: "20px" }}>
        <div>
          <span className="section-tag" style={{ margin: 0 }}>Management Console</span>
          <h1 style={{ fontSize: "32px", fontWeight: "800", margin: "8px 0 0 0", fontFamily: "'Outfit', sans-serif" }}>
            Admin Portal
          </h1>
        </div>
        <div style={{ textTransform: "capitalize", fontSize: "14px", fontWeight: "600", color: "var(--info)" }}>
          ⚙️ Owner: {user?.name || "Administrator"}
        </div>
      </div>

      {success && <div className="alert alert-success">{success}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      {/* 1. Item 11: Top Metrics Cards */}
      <div className="grid-metrics" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", marginBottom: "36px" }}>
        <div className="metric-card" style={{ borderLeft: "4px solid var(--accent-color)" }}>
          <span className="metric-label">Today's Bookings</span>
          <span className="metric-val">{getTodayReservationsCount()}</span>
        </div>
        <div className="metric-card" style={{ borderLeft: "4px solid var(--success)" }}>
          <span className="metric-label">Today's Guests</span>
          <span className="metric-val">👥 {getTodayGuestsCount()}</span>
        </div>
        <div className="metric-card" style={{ borderLeft: "4px solid var(--info)" }}>
          <span className="metric-label">Available Tables</span>
          <span className="metric-val">{getAvailableTablesCount()}</span>
        </div>
        <div className="metric-card" style={{ borderLeft: "4px solid var(--warning)" }}>
          <span className="metric-label">Occupied Tables</span>
          <span className="metric-val">{getOccupiedTablesCount()}</span>
        </div>
        <div className="metric-card" style={{ borderLeft: "4px solid #a855f7" }}>
          <span className="metric-label">Total Customers</span>
          <span className="metric-val">{stats?.summary?.totalCustomers || 0}</span>
        </div>
        <div className="metric-card" style={{ borderLeft: "4px solid var(--error)" }}>
          <span className="metric-label">Pending Reviews</span>
          <span className="metric-val">{getPendingReservationsCount()}</span>
        </div>
      </div>

      {/* 2. Main Administration Sections */}
      <div style={{ display: "flex", flexDirection: "column", gap: "36px" }}>
        
        {/* Table Management */}
        <div className="glass-panel" id="admin-table-config">
          <h2 style={{ fontSize: "20px", fontWeight: "700", marginBottom: "20px", fontFamily: "'Outfit', sans-serif", borderBottom: "1px solid var(--border-glass)", paddingBottom: "12px" }}>
            🛠️ Table Asset Configuration
          </h2>
          
          <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "32px" }}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "32px" }}>
              {/* Creator Form */}
              <div>
                <h3 style={{ fontSize: "15px", color: "var(--text-secondary)", marginBottom: "16px", fontWeight: "600" }}>Add New Dining Table</h3>
                <form onSubmit={handleAddTable}>
                  <div className="form-group">
                    <label className="form-label">Table Number</label>
                    <input
                      type="number"
                      className="form-control"
                      placeholder="e.g. 7"
                      value={newTableNumber}
                      onChange={(e) => setNewTableNumber(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Seating Capacity</label>
                    <input
                      type="number"
                      className="form-control"
                      placeholder="e.g. 4"
                      value={newTableCapacity}
                      onChange={(e) => setNewTableCapacity(e.target.value)}
                      required
                    />
                  </div>
                  <button type="submit" className="btn btn-primary" style={{ width: "100%" }}>
                    Create Table
                  </button>
                </form>
              </div>

              {/* Active list inventory */}
              <div>
                <h3 style={{ fontSize: "15px", color: "var(--text-secondary)", marginBottom: "16px", fontWeight: "600" }}>Active Seating Inventory</h3>
                {tables.length === 0 ? (
                  <p style={{ color: "var(--text-muted)", fontSize: "13px" }}>No tables configured.</p>
                ) : (
                  <div className="responsive-table-container" style={{ maxHeight: "250px" }}>
                    <table className="table-custom">
                      <thead>
                        <tr>
                          <th>Table Details</th>
                          <th>Capacity</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {tables.map((tbl) => (
                          <tr key={tbl._id} style={{ transition: "var(--transition)" }}>
                            <td style={{ fontWeight: "600" }}>🪑 Table {tbl.tableNumber}</td>
                            <td>{tbl.capacity} seats</td>
                            <td>
                              <button
                                onClick={() => handleDeleteTable(tbl._id)}
                                className="btn btn-outline"
                                style={{ padding: "4px 10px", fontSize: "11px", color: "var(--error)", borderColor: "var(--error)" }}
                              >
                                Delete
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Reservation Moderation Table */}
        <div className="glass-panel" id="admin-reservation-moderation">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px", flexWrap: "wrap", gap: "16px", borderBottom: "1px solid var(--border-glass)", paddingBottom: "12px" }}>
            <h2 style={{ fontSize: "20px", fontWeight: "700", margin: 0, fontFamily: "'Outfit', sans-serif" }}>📂 Reservation Moderation</h2>
            
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <span style={{ fontSize: "13px", fontWeight: "600", color: "var(--text-secondary)" }}>Filter by Date:</span>
              <input
                type="date"
                className="form-control"
                style={{ width: "160px", padding: "6px 12px" }}
                value={filterDate}
                onChange={(e) => setFilterDate(e.target.value)}
              />
              {filterDate && (
                <button onClick={() => setFilterDate("")} className="btn btn-outline" style={{ padding: "6px 12px", fontSize: "12px" }}>
                  Clear
                </button>
              )}
            </div>
          </div>

          {reservations.length === 0 ? (
            <div style={{ textAlign: "center", padding: "48px 0" }}>
              <div style={{ fontSize: "36px", marginBottom: "12px" }}>📂</div>
              <p style={{ color: "var(--text-muted)", fontSize: "13px", margin: 0 }}>
                No active bookings found matching search criteria.
              </p>
            </div>
          ) : (
            <div className="responsive-table-container">
              <table className="table-custom">
                <thead>
                  <tr>
                    <th>Diner Details</th>
                    <th>Date & Time</th>
                    <th>Guests</th>
                    <th>Table number</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {reservations.map((res) => (
                    <tr key={res._id}>
                      <td>
                        <div style={{ fontWeight: "600" }}>{res.customer?.name || "Diner"}</div>
                        <div style={{ fontSize: "12px", color: "var(--text-secondary)" }}>{res.customer?.email}</div>
                      </td>
                      <td>
                        {new Date(res.reservationDate).toLocaleString([], {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </td>
                      <td>{res.numberOfGuests} guests</td>
                      <td style={{ fontWeight: "600" }}>
                        🪑 Table {res.table?.tableNumber || "Unassigned"}
                      </td>
                      <td>
                        <span className={`badge badge-${res.status.toLowerCase()}`}>
                          {res.status}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: "flex", gap: "8px" }}>
                          {res.status === "Pending" && (
                            <>
                              <button
                                onClick={() => handleConfirmReservation(res._id)}
                                className="btn btn-success"
                                style={{ padding: "6px 12px", fontSize: "11px" }}
                              >
                                Confirm
                              </button>
                              <button
                                onClick={() => handleCancelReservation(res._id)}
                                className="btn btn-danger"
                                style={{ padding: "6px 12px", fontSize: "11px" }}
                              >
                                Cancel
                              </button>
                            </>
                          )}
                          {res.status === "Confirmed" && (
                            <>
                              <button
                                onClick={() => handleCompleteReservation(res._id)}
                                className="btn btn-primary"
                                style={{ padding: "6px 12px", fontSize: "11px", background: "var(--success)" }}
                              >
                                Complete
                              </button>
                              <button
                                onClick={() => handleCancelReservation(res._id)}
                                className="btn btn-danger"
                                style={{ padding: "6px 12px", fontSize: "11px" }}
                              >
                                Cancel
                              </button>
                            </>
                          )}
                          {(res.status === "Cancelled" || res.status === "Completed") && (
                            <span style={{ fontSize: "12px", color: "var(--text-muted)" }}>Archived</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Restaurant Profile Configuration */}
        <div className="glass-panel" id="admin-restaurant-settings">
          <h2 style={{ fontSize: "20px", fontWeight: "700", marginBottom: "20px", fontFamily: "'Outfit', sans-serif", borderBottom: "1px solid var(--border-glass)", paddingBottom: "12px" }}>
            ⚙️ Restaurant settings & profiles
          </h2>
          <form onSubmit={handleUpdateRestaurant}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "20px" }}>
              <div className="form-group">
                <label className="form-label">Restaurant Name</label>
                <input
                  type="text"
                  className="form-control"
                  value={restName}
                  onChange={(e) => setRestName(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Business Email</label>
                <input
                  type="email"
                  className="form-control"
                  value={restEmail}
                  onChange={(e) => setRestEmail(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <input
                  type="text"
                  className="form-control"
                  value={restPhone}
                  onChange={(e) => setRestPhone(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Street Address</label>
                <input
                  type="text"
                  className="form-control"
                  value={restAddress}
                  onChange={(e) => setRestAddress(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Opening Hours</label>
                <input
                  type="text"
                  className="form-control"
                  value={restOpen}
                  onChange={(e) => setRestOpen(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Closing Hours</label>
                <input
                  type="text"
                  className="form-control"
                  value={restClose}
                  onChange={(e) => setRestClose(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group" style={{ marginTop: "10px" }}>
              <label className="form-label">About Description</label>
              <textarea
                className="form-control"
                style={{ minHeight: "80px", fontFamily: "inherit" }}
                value={restDesc}
                onChange={(e) => setRestDesc(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ marginTop: "10px" }}>
              Update Configurations
            </button>
          </form>
        </div>

      </div>
    </div>
  );
};

export default Admin;

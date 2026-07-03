import React, { useState, useEffect, useContext } from "react";
import { AuthContext } from "../contexts/AuthContext.jsx";

export const Customer = () => {
  const { token, apiUrl, user } = useContext(AuthContext);
  
  // Multi-Restaurant states
  const [restaurantsList, setRestaurantsList] = useState([]);
  const [selectedRestaurantId, setSelectedRestaurantId] = useState("");
  
  // Form State
  const [guestCount, setGuestCount] = useState(2);
  const [dateTime, setDateTime] = useState("");
  
  // Dashboard state
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [btnLoading, setBtnLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  // Get current local ISO string for min attribute (disable past dates)
  const getMinDateTimeString = () => {
    const tzOffset = new Date().getTimezoneOffset() * 60000;
    const localISOTime = new Date(Date.now() - tzOffset).toISOString().slice(0, 16);
    return localISOTime;
  };

  useEffect(() => {
    const initPage = async () => {
      try {
        // Fetch all available restaurants in the system
        const restRes = await fetch(`${apiUrl}/restaurants`);
        const restData = await restRes.json();
        if (restData.success && restData.restaurants.length > 0) {
          setRestaurantsList(restData.restaurants);
          // Default to the first restaurant in the list
          setSelectedRestaurantId(restData.restaurants[0]._id);
        }
        await fetchHistory();
      } catch (err) {
        console.error(err);
        setError("Failed to load dashboard data.");
      } finally {
        setLoading(false);
      }
    };

    initPage();
  }, [apiUrl, token]);

  const fetchHistory = async () => {
    try {
      const res = await fetch(`${apiUrl}/reservations`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        setReservations(data.reservations);
      }
    } catch (err) {
      console.error("Failed to load booking history", err);
    }
  };

  const handleBooking = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setBtnLoading(true);

    if (!selectedRestaurantId) {
      setError("Please select a restaurant to book.");
      setBtnLoading(false);
      return;
    }

    try {
      const res = await fetch(`${apiUrl}/reservations`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          numberOfGuests: parseInt(guestCount),
          reservationDate: new Date(dateTime).toISOString(),
          restaurant: selectedRestaurantId,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to make reservation.");
      }

      setSuccess("Reservation placed successfully! An optimized table has been reserved for your stay.");
      setGuestCount(2);
      setDateTime("");
      await fetchHistory();
    } catch (err) {
      setError(err.message);
    } finally {
      setBtnLoading(false);
    }
  };

  const handleCancel = async (id) => {
    if (!window.confirm("Are you sure you want to cancel this reservation?")) return;
    setError(null);
    setSuccess(null);

    try {
      const res = await fetch(`${apiUrl}/reservations/${id}/cancel`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to cancel reservation.");
      }

      setSuccess("Reservation cancelled successfully.");
      await fetchHistory();
    } catch (err) {
      setError(err.message);
    }
  };

  const isCancellable = (dateStr) => {
    const twoHoursInMs = 2 * 60 * 60 * 1000;
    return new Date(dateStr).getTime() - Date.now() > twoHoursInMs;
  };

  // Find details of the currently selected restaurant in the list
  const activeRestaurant = restaurantsList.find(r => r._id === selectedRestaurantId);

  if (loading) {
    return (
      <div className="container" style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "75vh" }}>
        <div className="loader-spinner"></div>
      </div>
    );
  }

  return (
    <div className="container">
      {/* Dashboard Top Header bar */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "36px", borderBottom: "1px solid var(--border-glass)", paddingBottom: "20px" }}>
        <div>
          <span className="section-tag" style={{ margin: 0 }}>Diner Area</span>
          <h1 style={{ fontSize: "32px", fontWeight: "800", margin: "8px 0 0 0", fontFamily: "'Outfit', sans-serif" }}>
            Welcome back, {user?.name || "Customer"}!
          </h1>
        </div>
        <div style={{ textAlign: "right", fontSize: "13px", color: "var(--text-secondary)" }}>
          🗓️ <strong>Server Time:</strong> {new Date().toLocaleDateString()}
        </div>
      </div>

      {success && <div className="alert alert-success">{success}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      {/* Booking Progress Timeline */}
      <div className="glass-panel" style={{ marginBottom: "32px", padding: "20px 28px" }}>
        <h3 style={{ fontSize: "14px", color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "16px", marginTop: 0 }}>
          Your Reservation Lifecycle Timeline
        </h3>
        <div style={{ display: "flex", justifyContent: "space-between", gap: "12px", flexWrap: "wrap" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "13px" }}>
            <span style={{ width: "22px", height: "22px", borderRadius: "50%", background: "var(--accent-color)", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: "10px", fontWeight: "700" }}>✓</span>
            <span style={{ fontWeight: "600" }}>1. Book Slot</span>
          </div>
          <div style={{ flexGrow: 1, height: "1px", background: "var(--border-glass)", alignSelf: "center", minWidth: "20px" }}></div>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "13px" }}>
            <span style={{ width: "22px", height: "22px", borderRadius: "50%", background: "var(--accent-color)", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: "10px", fontWeight: "700" }}>✓</span>
            <span style={{ fontWeight: "600" }}>2. Best-Fit Table Match</span>
          </div>
          <div style={{ flexGrow: 1, height: "1px", background: "var(--border-glass)", alignSelf: "center", minWidth: "20px" }}></div>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "13px" }}>
            <span style={{ width: "22px", height: "22px", borderRadius: "50%", background: "var(--warning)", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: "11px", fontWeight: "700", color: "#000" }}>⌛</span>
            <span style={{ color: "var(--text-secondary)" }}>3. Administrator Review</span>
          </div>
          <div style={{ flexGrow: 1, height: "1px", background: "var(--border-glass)", alignSelf: "center", minWidth: "20px" }}></div>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "13px" }}>
            <span style={{ width: "22px", height: "22px", borderRadius: "50%", background: "var(--border-glass)", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: "10px", color: "var(--text-muted)" }}>4</span>
            <span style={{ color: "var(--text-muted)" }}>4. Enjoy Dinner</span>
          </div>
        </div>
      </div>

      <div className="grid-dashboard">
        {/* Left Side: Booking Form */}
        <div className="glass-panel" style={{ height: "fit-content" }}>
          <h2 style={{ fontSize: "20px", fontWeight: "700", marginBottom: "16px", fontFamily: "'Outfit', sans-serif" }}>Reserve a Table</h2>
          
          <form onSubmit={handleBooking}>
            <div className="form-group">
              <label className="form-label">Select Restaurant</label>
              <select
                className="form-control"
                value={selectedRestaurantId}
                onChange={(e) => setSelectedRestaurantId(e.target.value)}
                required
              >
                <option value="" disabled>-- Choose Establishment --</option>
                {restaurantsList.map((r) => (
                  <option key={r._id} value={r._id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>

            {activeRestaurant && (
              <p style={{ fontSize: "13px", color: "var(--text-secondary)", marginBottom: "20px", lineHeight: "1.5" }}>
                📍 <strong>Address:</strong> {activeRestaurant.address}<br />
                🕒 <strong>Business Hours:</strong> {activeRestaurant.openingTime} - {activeRestaurant.closingTime}.<br />
                <span style={{ color: "var(--accent-color)" }}>Note: Stay duration is set at a 2-hour dining block.</span>
              </p>
            )}

            <div className="form-group">
              <label className="form-label">Number of Guests</label>
              <input
                type="number"
                min="1"
                max="20"
                className="form-control"
                value={guestCount}
                onChange={(e) => setGuestCount(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Dining Date & Time</label>
              <input
                type="datetime-local"
                className="form-control"
                min={getMinDateTimeString()}
                value={dateTime}
                onChange={(e) => setDateTime(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: "100%", marginTop: "10px" }} disabled={btnLoading}>
              {btnLoading ? "Evaluating Table Capacity..." : "Book Table"}
            </button>
          </form>
        </div>

        {/* Right Side: Booking History */}
        <div className="glass-panel">
          <h2 style={{ fontSize: "20px", fontWeight: "700", marginBottom: "20px", fontFamily: "'Outfit', sans-serif" }}>My Reservations</h2>
          
          {reservations.length === 0 ? (
            <div style={{ textAlign: "center", padding: "64px 0" }}>
              <div style={{ fontSize: "40px", marginBottom: "16px" }}>📅</div>
              <h3 style={{ fontSize: "16px", margin: "0 0 6px 0", color: "var(--text-primary)" }}>No Bookings Yet</h3>
              <p style={{ color: "var(--text-muted)", fontSize: "13px", margin: 0 }}>
                You haven't scheduled any reservations yet. Use the booking panel to reserve your first slot!
              </p>
            </div>
          ) : (
            <div className="responsive-table-container">
              <table className="table-custom">
                <thead>
                  <tr>
                    <th>Establishment</th>
                    <th>Date & Time</th>
                    <th>Guests</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {reservations.map((res) => (
                    <tr key={res._id}>
                      <td style={{ fontWeight: "600" }}>
                        {res.restaurant?.name || "Bistro Restaurant"}
                      </td>
                      <td>
                        {new Date(res.reservationDate).toLocaleString([], {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </td>
                      <td>{res.numberOfGuests} guests</td>
                      <td>
                        <span className={`badge badge-${res.status.toLowerCase()}`}>
                          {res.status}
                        </span>
                      </td>
                      <td>
                        {(res.status === "Pending" || res.status === "Confirmed") && isCancellable(res.reservationDate) ? (
                          <button
                            onClick={() => handleCancel(res._id)}
                            className="btn btn-outline"
                            style={{ padding: "6px 12px", fontSize: "12px", borderColor: "var(--error)", color: "var(--error)" }}
                          >
                            Cancel
                          </button>
                        ) : (
                          <span style={{ fontSize: "12px", color: "var(--text-muted)" }}>Locked</span>
                        )}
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
  );
};

export default Customer;

import React, { useContext, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../contexts/AuthContext.jsx";

export const Home = () => {
  const { user, apiUrl } = useContext(AuthContext);
  const navigate = useNavigate();

  // Dynamic States
  const [dbRestaurants, setDbRestaurants] = useState([]);
  const [searchRestaurant, setSearchRestaurant] = useState("");
  const [searchCuisine, setSearchCuisine] = useState("");
  const [searchCity, setSearchCity] = useState("");
  const [faqOpenIndex, setFaqOpenIndex] = useState(null);

  useEffect(() => {
    const fetchDbRestaurants = async () => {
      try {
        const res = await fetch(`${apiUrl}/restaurants`);
        const data = await res.json();
        if (data.success) {
          setDbRestaurants(data.restaurants);
        }
      } catch (err) {
        console.error("Failed to load backend restaurants", err);
      }
    };

    fetchDbRestaurants();
  }, [apiUrl]);

  // Static Data Arrays
  const categories = [
    { title: "Fine Dining", icon: "🍽️", count: 12, desc: "Experiential gourmet courses and wine pairings.", img: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=400&q=80" },
    { title: "Casual Dining", icon: "🍔", count: 34, desc: "Relaxed ambiance with standard multi-cuisine menus.", img: "https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=400&q=80" },
    { title: "Healthy Restaurants", icon: "🥗", count: 8, desc: "Keto, organic, and clean-eating culinary spots.", img: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=400&q=80" },
    { title: "Cafes", icon: "☕", count: 22, desc: "Artisanal espresso blends and fresh bakery treats.", img: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=400&q=80" },
    { title: "Fast Food", icon: "🍕", count: 18, desc: "Quick-serve burgers, hot pizzas, and street sides.", img: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=400&q=80" },
    { title: "Asian Cuisine", icon: "🍜", count: 15, desc: "Sushi lounges, dim sum kitchens, and ramen bars.", img: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=400&q=80" },
    { title: "BBQ & Grills", icon: "🥩", count: 9, desc: "Smoked briskets, grilled chops, and signature skewers.", img: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=400&q=80" },
    { title: "Dessert Shops", icon: "🍰", count: 14, desc: "Decadent cakes, gourmet ice creams, and crepes.", img: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=400&q=80" },
    { title: "Luxury Restaurants", icon: "🍷", count: 5, desc: "Exclusive top-tier dining with international chefs.", img: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=400&q=80" },
    { title: "Vegetarian", icon: "🌱", count: 11, desc: "100% plant-based and wholesome organic recipes.", img: "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=400&q=80" }
  ];

  const popularHotels = [
    { name: "The Ritz Regency & Spa", img: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=600&q=80", count: 4, rating: "4.9", location: "Banjara Hills, Hyderabad" },
    { name: "Taj Gateway Resorts", img: "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=600&q=80", count: 3, rating: "4.8", location: "MG Road, Vijayawada" },
    { name: "JW Marriott Luxe", img: "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=600&q=80", count: 5, rating: "4.9", location: "Koramangala, Bangalore" }
  ];

  const popularCities = [
    { name: "Vijayawada", count: 18, cuisine: "Andhra Meals", rating: "4.7" },
    { name: "Hyderabad", count: 42, cuisine: "Biryani & Nizami", rating: "4.9" },
    { name: "Bangalore", count: 38, cuisine: "South Indian & Brews", rating: "4.8" },
    { name: "Chennai", count: 26, cuisine: "Filter Coffee & Chettinad", rating: "4.6" },
    { name: "Mumbai", count: 35, cuisine: "Maharashtrian & Seafood", rating: "4.7" },
    { name: "Delhi", count: 40, cuisine: "Mughlai & Chaats", rating: "4.8" }
  ];

  const cuisines = [
    "South Indian", "North Indian", "Chinese", "Italian", "Mexican", 
    "Japanese", "Continental", "Seafood", "Desserts", "Beverages"
  ];

  const faqs = [
    { q: "Is there a fee to make a table reservation?", a: "No, table reservations placed through Gourmand Bistro are 100% free of charge. No payment credentials are required." },
    { q: "Can I choose my table number?", a: "To ensure maximum restaurant efficiency, our automated Reservation Engine dynamically selects and assigns the smallest suitable table matching your party size. Table IDs are abstracted from guests." },
    { q: "How late can I cancel my booking?", a: "Reservations can be cancelled up to 2 hours before the scheduled dining time directly from your Customer Portal. Cancellations past the 2-hour window are locked." },
    { q: "How do I edit my booking date or time?", a: "To edit a booking, you must cancel your current reservation and place a new booking for the desired slot." },
    { q: "What does HTTP 409 Conflict mean?", a: "This response is thrown by the Reservation Engine when all eligible tables satisfying your party size are booked out or overlap with active reservations in the requested slot." }
  ];

  const testimonials = [
    { name: "Rahul K.", role: "Frequent Diner", quote: "Gourmand Bistro has completely simplified our weekend dining. No more waiting lines—the instant confirmation is absolutely seamless!" },
    { name: "Chef Massimo B.", role: "Owner, Bella Italia", quote: "The administrative table allocation engine is excellent. It preserves our seating capacities and prevents overbooking, helping us run our restaurant efficiently." }
  ];

  const handleHeroSearch = (e) => {
    e.preventDefault();
    if (user) {
      if (user.role === "customer") navigate("/customer");
      else navigate("/admin");
    } else {
      navigate("/portal-select");
    }
  };

  const handleReserveClick = () => {
    if (user) {
      if (user.role === "customer") navigate("/customer");
      else navigate("/admin");
    } else {
      navigate("/portal-select");
    }
  };

  return (
    <div>
      {/* SECTION 2: Hero Section */}
      <section className="container hero-sec" id="hero-section">
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <span className="section-tag" style={{ width: "fit-content" }}>Automated Reservation Engine</span>
          <h1 className="hero-title">
            Reserve the Perfect Table, <span style={{ background: "var(--accent-gradient)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Instantly.</span>
          </h1>
          <p className="hero-subtitle">
            Skip the queues and let our intelligent engine match your party size with the best-fit table in real-time. Abstracting complexity, securing seat turnover.
          </p>

          {/* Search Inputs (SaaS Platform Style) */}
          <form className="hero-search-wrapper" onSubmit={handleHeroSearch}>
            <div className="search-field">
              <span>🔍</span>
              <input
                type="text"
                placeholder="Restaurant name..."
                className="search-input"
                value={searchRestaurant}
                onChange={(e) => setSearchRestaurant(e.target.value)}
              />
            </div>
            <div className="search-field">
              <span>🍲</span>
              <input
                type="text"
                placeholder="Cuisine style..."
                className="search-input"
                value={searchCuisine}
                onChange={(e) => setSearchCuisine(e.target.value)}
              />
            </div>
            <div className="search-field">
              <span>📍</span>
              <input
                type="text"
                placeholder="City location..."
                className="search-input"
                value={searchCity}
                onChange={(e) => setSearchCity(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-primary" style={{ padding: "12px 28px" }}>
              Find Table
            </button>
          </form>

          <div style={{ display: "flex", gap: "16px", flexWrap: "wrap" }}>
            {user ? (
              user.role === "customer" ? (
                <Link to="/customer" className="btn btn-primary">
                  Go to Booking Dashboard
                </Link>
              ) : (
                <Link to="/admin" className="btn btn-primary">
                  Go to Admin Portal
                </Link>
              )
            ) : (
              <>
                <button onClick={handleReserveClick} className="btn btn-primary">
                  Reserve Table Now
                </button>
                <Link to="/portal-select" className="btn btn-outline">
                  Portal Access Gate
                </Link>
              </>
            )}
          </div>
        </div>

        <div style={{ position: "relative", textAlign: "center" }}>
          <img
            src="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=700&q=80"
            alt="Premium SaaS Dining Mock"
            style={{ width: "100%", maxHeight: "420px", objectFit: "cover", borderRadius: "var(--radius-lg)", boxShadow: "0 20px 40px rgba(0,0,0,0.5)" }}
          />
          <div className="glass-panel" style={{ position: "absolute", bottom: "-20px", left: "-20px", padding: "16px 24px", borderRadius: "var(--radius-sm)", display: "flex", alignItems: "center", gap: "12px" }}>
            <span style={{ fontSize: "24px" }}>⚡</span>
            <div style={{ textAlign: "left" }}>
              <div style={{ fontSize: "14px", fontWeight: "700" }}>Instant Allocations</div>
              <div style={{ fontSize: "11px", color: "var(--text-secondary)" }}>0ms booking wait time</div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: Restaurant Categories */}
      <section className="container" id="restaurant-categories" style={{ padding: "80px 24px" }}>
        <div className="section-header">
          <span className="section-tag">Categories</span>
          <h2 className="section-title">Explore by Dining Style</h2>
          <p className="section-subtitle">Find the right vibe for your next meal or business meeting.</p>
        </div>
        <div className="grid-categories">
          {categories.map((cat, idx) => (
            <div key={idx} className="category-card">
              <img src={cat.img} alt={cat.title} className="category-card-img" />
              <div className="category-card-overlay"></div>
              <div className="category-card-content">
                <span style={{ fontSize: "28px", display: "block", marginBottom: "8px" }}>{cat.icon}</span>
                <h3 className="category-card-title">{cat.title}</h3>
                <p className="category-card-desc">{cat.desc}</p>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "12px", color: "#818cf8", fontWeight: "700" }}>
                  <span>{cat.count} Restaurants</span>
                  <span onClick={handleReserveClick} style={{ cursor: "pointer" }}>Explore →</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 4: Popular Restaurants */}
      <section className="container" id="popular-restaurants" style={{ padding: "80px 24px" }}>
        <div className="section-header">
          <span className="section-tag">Trending</span>
          <h2 className="section-title">Popular Restaurants</h2>
          <p className="section-subtitle">Highly-rated establishments with live automated table allocation.</p>
        </div>
        
        {dbRestaurants.length === 0 ? (
          <div className="alert alert-warning" style={{ textAlign: "center" }}>
            No restaurants currently seeded. Please trigger the DB seeding script.
          </div>
        ) : (
          <div className="grid-restaurants">
            {dbRestaurants.map((rest) => (
              <div key={rest._id} className="restaurant-card">
                <div className="restaurant-card-img-wrapper">
                  <img src={rest.image} alt={rest.name} className="restaurant-card-img" />
                  <span className="restaurant-card-badge">⭐ 4.9</span>
                </div>
                <div className="restaurant-card-body">
                  <div className="restaurant-card-meta">
                    <span>📍 {rest.address.split(",")[1] || "Foodville"}</span>
                    <span>🕒 {rest.openingTime} - {rest.closingTime}</span>
                  </div>
                  <h3 className="restaurant-card-title">{rest.name}</h3>
                  <p style={{ color: "var(--text-secondary)", fontSize: "14px", lineHeight: "1.5", marginBottom: "20px" }}>
                    {rest.description}
                  </p>
                  <div className="restaurant-card-footer">
                    <span style={{ fontSize: "14px", fontWeight: "700", color: "#818cf8" }}>$$ Price Range</span>
                    <button onClick={handleReserveClick} className="btn btn-primary" style={{ padding: "8px 16px", fontSize: "13px" }}>
                      Reserve Table
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* SECTION 5: Popular Hotels with Restaurants */}
      <section className="container" id="popular-hotels" style={{ padding: "80px 24px" }}>
        <div className="section-header">
          <span className="section-tag">Hotel Dining</span>
          <h2 className="section-title">Premium Hotels with Dining</h2>
          <p className="section-subtitle">Top hospitality chains offering exquisite inner bistros.</p>
        </div>
        <div className="grid-hotels">
          {popularHotels.map((hotel, idx) => (
            <div key={idx} className="hotel-card">
              <img src={hotel.img} alt={hotel.name} className="hotel-card-img" />
              <div className="hotel-card-body">
                <div>
                  <h3 style={{ fontSize: "18px", fontWeight: "700", marginBottom: "8px" }}>{hotel.name}</h3>
                  <div style={{ fontSize: "12px", color: "var(--text-muted)" }}>📍 {hotel.location}</div>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "12px", fontWeight: "700", marginTop: "12px" }}>
                  <span>⭐ {hotel.rating}</span>
                  <span style={{ color: "#818cf8", cursor: "pointer" }} onClick={handleReserveClick}>{hotel.count} Bistros →</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 6: Popular Cities */}
      <section className="container" id="popular-cities" style={{ padding: "80px 24px" }}>
        <div className="section-header">
          <span className="section-tag">Geographies</span>
          <h2 className="section-title">Explore by City</h2>
          <p className="section-subtitle">Intelligent reserving hubs active across metropolitan circles.</p>
        </div>
        <div className="grid-cities">
          {popularCities.map((city, idx) => (
            <div key={idx} className="city-card">
              <h3 style={{ fontSize: "18px", fontWeight: "700", marginBottom: "8px" }}>{city.name}</h3>
              <div style={{ fontSize: "13px", color: "#818cf8", fontWeight: "600", marginBottom: "6px" }}>{city.count} Restaurants</div>
              <div style={{ fontSize: "12px", color: "var(--text-muted)", marginBottom: "12px" }}>Top: {city.cuisine}</div>
              <span className="badge badge-completed">⭐ {city.rating} Rating</span>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 7: Featured Cuisines */}
      <section className="container" id="featured-cuisines" style={{ padding: "80px 24px" }}>
        <div className="section-header">
          <span className="section-tag">Flavors</span>
          <h2 className="section-title">Featured Cuisines</h2>
          <p className="section-subtitle">Satisfy your appetite with top local and international culinary recipes.</p>
        </div>
        <div className="grid-cuisines">
          {cuisines.map((cuisine, idx) => (
            <div key={idx} className="cuisine-card" onClick={handleReserveClick}>
              🍽️ {cuisine}
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 8: How It Works */}
      <section className="container" id="how-it-works" style={{ padding: "80px 24px" }}>
        <div className="section-header">
          <span className="section-tag">Process</span>
          <h2 className="section-title">How It Works</h2>
          <p className="section-subtitle">Simplified flows for diners and administrative teams.</p>
        </div>
        <div className="steps-container">
          <div className="steps-group">
            <h3 style={{ fontSize: "20px", display: "flex", alignItems: "center", gap: "8px" }}>👥 Customer Experience</h3>
            <div className="steps-flow">
              <div className="step-item">
                <span className="step-num">1</span>
                <div>
                  <h4 style={{ margin: "0 0 4px 0", fontSize: "15px" }}>Choose Restaurant</h4>
                  <p style={{ margin: 0, fontSize: "13px", color: "var(--text-secondary)" }}>Select your preferred culinary location.</p>
                </div>
              </div>
              <div className="step-item">
                <span className="step-num">2</span>
                <div>
                  <h4 style={{ margin: "0 0 4px 0", fontSize: "15px" }}>Specify Date & Guests</h4>
                  <p style={{ margin: 0, fontSize: "13px", color: "var(--text-secondary)" }}>Enter slot and party size (automatic best-fit select).</p>
                </div>
              </div>
              <div className="step-item">
                <span className="step-num">3</span>
                <div>
                  <h4 style={{ margin: "0 0 4px 0", fontSize: "15px" }}>Dine & Enjoy</h4>
                  <p style={{ margin: 0, fontSize: "13px", color: "var(--text-secondary)" }}>Receive instant confirmation receipt. Show up at your slot.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="steps-group">
            <h3 style={{ fontSize: "20px", display: "flex", alignItems: "center", gap: "8px" }}>🛠️ Admin Operations</h3>
            <div className="steps-flow">
              <div className="step-item" style={{ borderColor: "rgba(99,102,241,0.2)" }}>
                <span className="step-num" style={{ background: "var(--info)" }}>1</span>
                <div>
                  <h4 style={{ margin: "0 0 4px 0", fontSize: "15px" }}>Secure Authentication</h4>
                  <p style={{ margin: 0, fontSize: "13px", color: "var(--text-secondary)" }}>Log in to secure administrative portal.</p>
                </div>
              </div>
              <div className="step-item" style={{ borderColor: "rgba(99,102,241,0.2)" }}>
                <span className="step-num" style={{ background: "var(--info)" }}>2</span>
                <div>
                  <h4 style={{ margin: "0 0 4px 0", fontSize: "15px" }}>Manage Table Assets</h4>
                  <p style={{ margin: 0, fontSize: "13px", color: "var(--text-secondary)" }}>Audit physical layouts, seating sizes, and numbers.</p>
                </div>
              </div>
              <div className="step-item" style={{ borderColor: "rgba(99,102,241,0.2)" }}>
                <span className="step-num" style={{ background: "var(--info)" }}>3</span>
                <div>
                  <h4 style={{ margin: "0 0 4px 0", fontSize: "15px" }}>Moderate & Analytics</h4>
                  <p style={{ margin: 0, fontSize: "13px", color: "var(--text-secondary)" }}>Review booking load stats and confirm/complete schedules.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 9: Why Choose Us */}
      <section className="container" id="why-choose-us" style={{ padding: "80px 24px" }}>
        <div className="section-header">
          <span className="section-tag">Value Proposition</span>
          <h2 className="section-title">Designed for Modern Dining</h2>
          <p className="section-subtitle">SaaS architecture providing bulletproof booking allocations.</p>
        </div>
        <div className="grid-features">
          <div className="feature-card">
            <span className="feature-card-icon">⚡</span>
            <h3 style={{ fontSize: "18px", marginBottom: "12px" }}>Easy Booking</h3>
            <p style={{ color: "var(--text-secondary)", fontSize: "14px", lineHeight: "1.5", margin: 0 }}>
              Input guests and date. Let the engine calculate the best-fit table in milliseconds.
            </p>
          </div>
          <div className="feature-card">
            <span className="feature-card-icon">✅</span>
            <h3 style={{ fontSize: "18px", marginBottom: "12px" }}>Instant Confirmations</h3>
            <p style={{ color: "var(--text-secondary)", fontSize: "14px", lineHeight: "1.5", margin: 0 }}>
              Stateless JWT validation processes and creates receipt bookings without lag.
            </p>
          </div>
          <div className="feature-card">
            <span className="feature-card-icon">🍽️</span>
            <h3 style={{ fontSize: "18px", marginBottom: "12px" }}>Best Establishments</h3>
            <p style={{ color: "var(--text-secondary)", fontSize: "14px", lineHeight: "1.5", margin: 0 }}>
              Access curated high-turnover restaurants and spa hotels equipped with inner kitchens.
            </p>
          </div>
          <div className="feature-card">
            <span className="feature-card-icon">🔒</span>
            <h3 style={{ fontSize: "18px", marginBottom: "12px" }}>Secure Auth Flow</h3>
            <p style={{ color: "var(--text-secondary)", fontSize: "14px", lineHeight: "1.5", margin: 0 }}>
              Encrypted pre-save bcrypt schemas and signed JWT tokens defend accounts.
            </p>
          </div>
          <div className="feature-card">
            <span className="feature-card-icon">📱</span>
            <h3 style={{ fontSize: "18px", marginBottom: "12px" }}>Responsive Interface</h3>
            <p style={{ color: "var(--text-secondary)", fontSize: "14px", lineHeight: "1.5", margin: 0 }}>
              Engineered with a mobile-first philosophy to look premium across any mobile screen size.
            </p>
          </div>
          <div className="feature-card">
            <span className="feature-card-icon">📊</span>
            <h3 style={{ fontSize: "18px", marginBottom: "12px" }}>Analytical Control</h3>
            <p style={{ color: "var(--text-secondary)", fontSize: "14px", lineHeight: "1.5", margin: 0 }}>
              Metrics overview charts and date-filtering grids provide administrators full workspace visibility.
            </p>
          </div>
        </div>
      </section>

      {/* SECTION 10: Statistics */}
      <section className="container" id="statistics-section" style={{ padding: "80px 24px" }}>
        <div className="grid-stats">
          <div>
            <div className="stat-item-num">120+</div>
            <div style={{ fontSize: "13px", opacity: 0.8, fontWeight: "700", textTransform: "uppercase" }}>Active Bistros</div>
          </div>
          <div>
            <div className="stat-item-num">15K+</div>
            <div style={{ fontSize: "13px", opacity: 0.8, fontWeight: "700", textTransform: "uppercase" }}>Reservations Filled</div>
          </div>
          <div>
            <div className="stat-item-num">10K+</div>
            <div style={{ fontSize: "13px", opacity: 0.8, fontWeight: "700", textTransform: "uppercase" }}>Satisfied Diners</div>
          </div>
          <div>
            <div className="stat-item-num">6</div>
            <div style={{ fontSize: "13px", opacity: 0.8, fontWeight: "700", textTransform: "uppercase" }}>Cities Active</div>
          </div>
          <div>
            <div className="stat-item-num">25+</div>
            <div style={{ fontSize: "13px", opacity: 0.8, fontWeight: "700", textTransform: "uppercase" }}>Luxury Hotels</div>
          </div>
        </div>
      </section>

      {/* SECTION 11: Testimonials */}
      <section className="container" id="testimonials" style={{ padding: "80px 24px" }}>
        <div className="section-header">
          <span className="section-tag">Reviews</span>
          <h2 className="section-title">What Our Community Says</h2>
          <p className="section-subtitle">Hear from satisfied diners and bistro owners alike.</p>
        </div>
        <div className="grid-testimonials">
          {testimonials.map((test, idx) => (
            <div key={idx} className="testimonial-card">
              <p style={{ fontSize: "15px", lineHeight: "1.6", color: "var(--text-secondary)", fontStyle: "italic", marginBottom: "24px" }}>
                " {test.quote} "
              </p>
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <div style={{ width: "40px", height: "40px", borderRadius: "50%", background: "var(--accent-light)", display: "flex", alignItems: "center", fontSize: "18px", justifyContent: "center" }}>
                  👤
                </div>
                <div>
                  <h4 style={{ margin: 0, fontSize: "14px" }}>{test.name}</h4>
                  <div style={{ fontSize: "12px", color: "var(--text-muted)" }}>{test.role}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 12: FAQ */}
      <section className="container" id="faq-accordion-section" style={{ padding: "80px 24px" }}>
        <div className="section-header">
          <span className="section-tag">Knowledge Base</span>
          <h2 className="section-title">Frequently Asked Questions</h2>
          <p className="section-subtitle">Clear technical answers explaining how table reservations are managed.</p>
        </div>
        <div className="faq-accordion">
          {faqs.map((faq, idx) => (
            <div key={idx} className="faq-item" style={{ borderColor: faqOpenIndex === idx ? "var(--accent-color)" : "var(--border-glass)" }}>
              <div className="faq-question" onClick={() => setFaqOpenIndex(faqOpenIndex === idx ? null : idx)}>
                <span>{faq.q}</span>
                <span>{faqOpenIndex === idx ? "▲" : "▼"}</span>
              </div>
              {faqOpenIndex === idx && (
                <div className="faq-answer">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 13: Call To Action */}
      <section className="container" id="cta-block" style={{ padding: "60px 24px" }}>
        <div className="cta-sec">
          <h2 style={{ fontSize: "40px", fontWeight: "800", marginBottom: "16px" }}>Experience Seating Simplicity Today</h2>
          <p style={{ color: "var(--text-secondary)", fontSize: "16px", maxWidth: "600px", margin: "0 auto 36px auto", lineHeight: "1.6" }}>
            Join Gourmand Bistro to claim reservation slots instantly, or list your restaurant parameters to lock down table seating turnover.
          </p>
          <div style={{ display: "flex", gap: "16px", justifyContent: "center", flexWrap: "wrap" }}>
            {user ? (
              user.role === "customer" ? (
                <Link to="/customer" className="btn btn-primary">
                  Go to Booking Dashboard
                </Link>
              ) : (
                <Link to="/admin" className="btn btn-primary">
                  Go to Admin Portal
                </Link>
              )
            ) : (
              <>
                <button onClick={handleReserveClick} className="btn btn-primary">
                  Reserve Your Table
                </button>
                <Link to="/portal-select" className="btn btn-outline" style={{ background: "rgba(255,255,255,0.05)" }}>
                  Register Restaurant Profile
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      {/* SECTION 14: Professional Footer */}
      <footer className="footer">
        <div className="footer-grid">
          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            <span className="navbar-brand"><span>🍽️</span> Gourmand Bistro</span>
            <p style={{ color: "var(--text-secondary)", fontSize: "13px", lineHeight: "1.5", margin: 0 }}>
              Intelligent table allocation engine matching guest party sizes to optimal table layouts, avoiding double bookings timezone-agnostically.
            </p>
            <div style={{ display: "flex", gap: "14px", marginTop: "8px" }}>
              <a href="#" style={{ textDecoration: "none", fontSize: "16px" }}>🐦</a>
              <a href="#" style={{ textDecoration: "none", fontSize: "16px" }}>📷</a>
              <a href="#" style={{ textDecoration: "none", fontSize: "16px" }}>💻</a>
            </div>
          </div>
          <div>
            <h4 className="footer-col-title">Quick Links</h4>
            <ul className="footer-links">
              <li><Link to="/portal-select" className="footer-link">Portal Access</Link></li>
              <li><button onClick={handleReserveClick} className="footer-link btn-link-style" style={{ background: "none", border: "none", cursor: "pointer", font: "inherit", padding: 0 }}>Booking Dashboard</button></li>
              <li><button onClick={() => document.getElementById("popular-restaurants")?.scrollIntoView({ behavior: "smooth" })} className="footer-link btn-link-style" style={{ background: "none", border: "none", cursor: "pointer", font: "inherit", padding: 0 }}>Restaurants List</button></li>
            </ul>
          </div>
          <div>
            <h4 className="footer-col-title">Company</h4>
            <ul className="footer-links">
              <li><button onClick={() => document.getElementById("why-choose-us")?.scrollIntoView({ behavior: "smooth" })} className="footer-link btn-link-style" style={{ background: "none", border: "none", cursor: "pointer", font: "inherit", padding: 0 }}>About Us</button></li>
              <li><a href="#" className="footer-link">Privacy Statement</a></li>
              <li><a href="#" className="footer-link">Terms & Conditions</a></li>
            </ul>
          </div>
          <div>
            <h4 className="footer-col-title">Newsletter</h4>
            <p style={{ color: "var(--text-secondary)", fontSize: "13px", margin: 0, lineHeight: "1.4" }}>
              Subscribe to get discount dinner vouchers and culinary news:
            </p>
            <form className="footer-newsletter-form" onSubmit={(e) => { e.preventDefault(); alert("Subscribed!"); }}>
              <input type="email" placeholder="Your email..." className="form-control" style={{ borderRadius: "var(--radius-sm) 0 0 var(--radius-sm)" }} required />
              <button type="submit" className="btn btn-primary" style={{ borderRadius: "0 var(--radius-sm) var(--radius-sm) 0", padding: "8px 16px" }}>
                Join
              </button>
            </form>
          </div>
        </div>

        <div style={{ textAlign: "center", borderTop: "1px solid var(--border-glass)", paddingTop: "32px", fontSize: "13px", color: "var(--text-muted)" }}>
          © {new Date().getFullYear()} Gourmand Bistro System. All Rights Reserved. Built for Internship Evaluation.
        </div>
      </footer>
    </div>
  );
};

export default Home;

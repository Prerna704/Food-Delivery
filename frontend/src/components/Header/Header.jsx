import React, { useContext } from "react";
import "./Header.css";
import { useNavigate } from "react-router-dom";
import heroFoodImage from "../../assets/frontend_assets/food_25.png";
import { StoreContext } from "../../context/StoreContext";

const QUICK_CRAVINGS = ["Biryani", "Pizza", "Momos", "Salad", "Burger", "Cake"];

const Header = () => {
  const { searchQuery, setSearchQuery } = useContext(StoreContext);
  const navigate = useNavigate();

  const onSearchSubmit = (event) => {
    event.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      document.getElementById("food-display")?.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section className="header" style={{ backgroundImage: `url(${heroFoodImage})` }}>
      <div className="header-contents">
        <div className="header-badge-row">
          <span className="header-eyebrow">LAZEEZ EXPRESS · 25 MIN DELIVERY</span>
          <span className="header-location-pill">📍 New Delhi & NCR</span>
        </div>

        <h1>Craving bold flavours? Order fresh food in minutes.</h1>
        <p className="header-subcopy">
          Explore top-rated restaurants, chef specials, and hot meals delivered straight to your doorstep.
        </p>

        <form className="hero-search-bar" onSubmit={onSearchSubmit}>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search for Biryani, Pizza, Spice Route..."
            aria-label="Hero search"
          />
          <button type="submit">Search</button>
        </form>

        <div className="hero-quick-tags">
          <span>Trending:</span>
          {QUICK_CRAVINGS.map((term) => (
            <button
              type="button"
              key={term}
              onClick={() => {
                setSearchQuery(term);
                navigate(`/search?q=${encodeURIComponent(term)}`);
              }}
            >
              {term}
            </button>
          ))}
        </div>

        <div className="header-actions">
          <a href="#explore-menu" className="header-menu-button">
            Explore Menu
          </a>
          <button
            type="button"
            className="header-secondary-button"
            onClick={() => navigate("/restaurants")}
          >
            Browse Restaurants →
          </button>
        </div>
      </div>
    </section>
  );
};

export default Header;

import React, { useContext, useState } from "react";
import "./Restaurants.css";
import { StoreContext } from "../../context/StoreContext";
import { useNavigate } from "react-router-dom";
import { resolveRestaurantImage } from "../../data/catalog";

const Restaurants = () => {
  const { restaurants, url } = useContext(StoreContext);
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [vegOnly, setVegOnly] = useState(false);
  const [minRating, setMinRating] = useState(0);
  const [sortBy, setSortBy] = useState("rating");

  const filtered = restaurants
    .filter((rest) => {
      const q = query.trim().toLowerCase();
      const matchesQuery =
        !q ||
        rest.name.toLowerCase().includes(q) ||
        (rest.cuisines || []).some((c) => c.toLowerCase().includes(q)) ||
        (rest.location || "").toLowerCase().includes(q);
      const matchesVeg = !vegOnly || rest.isVegOnly;
      const matchesRating = Number(rest.rating || 0) >= minRating;
      return matchesQuery && matchesVeg && matchesRating;
    })
    .sort((a, b) => {
      if (sortBy === "price_asc") return (a.priceForTwo || 400) - (b.priceForTwo || 400);
      if (sortBy === "price_desc") return (b.priceForTwo || 400) - (a.priceForTwo || 400);
      return Number(b.rating || 0) - Number(a.rating || 0);
    });

  return (
    <div className="restaurants-page">
      <div className="restaurants-page-hero">
        <p className="section-kicker">CURATED KITCHENS</p>
        <h1>All Restaurants Near You</h1>
        <p>Browse menus, ratings, delivery estimates, and live restaurant offers.</p>

        <div className="restaurants-filter-bar">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search restaurants, cuisines, or area..."
          />
          <button
            type="button"
            className={vegOnly ? "filter-btn selected veg" : "filter-btn veg"}
            onClick={() => setVegOnly((prev) => !prev)}
          >
            <span className="diet-dot" />
            Pure Veg
          </button>
          <button
            type="button"
            className={minRating === 4.5 ? "filter-btn selected" : "filter-btn"}
            onClick={() => setMinRating((prev) => (prev === 4.5 ? 0 : 4.5))}
          >
            Rating 4.5+
          </button>
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="rating">Top Rated</option>
            <option value="price_asc">Cost: Low to High</option>
            <option value="price_desc">Cost: High to Low</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="restaurants-empty">
          No restaurants matched "{query}". Try resetting filters.
        </div>
      ) : (
        <div className="restaurants-grid">
          {filtered.map((rest) => (
            <article
              key={rest._id}
              className="restaurant-card"
              onClick={() => navigate(`/restaurant/${rest.slug || rest._id}`)}
            >
              <div className="restaurant-cover-wrap">
                <img src={resolveRestaurantImage(rest, url)} alt={rest.name} />
                {rest.offer && <span className="restaurant-offer-badge">{rest.offer}</span>}
                {rest.isVegOnly && <span className="restaurant-veg-tag">Pure Veg</span>}
              </div>
              <div className="restaurant-card-body">
                <div className="restaurant-title-row">
                  <h3>{rest.name}</h3>
                  <span className="rating-pill">{Number(rest.rating || 4.5).toFixed(1)} ★</span>
                </div>
                <div className="restaurant-meta-row">
                  <p className="restaurant-cuisines">{(rest.cuisines || []).join(", ")}</p>
                  <span>₹{rest.priceForTwo || 400} for two</span>
                </div>
                <div className="restaurant-footer-row">
                  <span>🕒 {rest.deliveryTime || "30 mins"}</span>
                  <span>📍 {rest.location || rest.distance}</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

export default Restaurants;

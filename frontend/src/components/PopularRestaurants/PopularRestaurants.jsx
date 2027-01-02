import React, { useContext } from "react";
import "./PopularRestaurants.css";
import { StoreContext } from "../../context/StoreContext";
import { useNavigate } from "react-router-dom";
import { resolveRestaurantImage } from "../../data/catalog";

const PopularRestaurants = ({ category = "All", diet = "All", limit = 6 }) => {
  const { restaurants, url, searchQuery } = useContext(StoreContext);
  const navigate = useNavigate();
  const query = searchQuery.trim().toLowerCase();

  const filtered = restaurants.filter((rest) => {
    const matchesCategory =
      category === "All" ||
      (rest.cuisines || []).some((c) => c.toLowerCase() === category.toLowerCase());
    const matchesDiet = diet !== "Veg" || rest.isVegOnly || (rest.cuisines || []).includes("Pure Veg");
    const matchesQuery =
      !query ||
      rest.name.toLowerCase().includes(query) ||
      (rest.cuisines || []).some((c) => c.toLowerCase().includes(query)) ||
      (rest.location || "").toLowerCase().includes(query);
    return matchesCategory && matchesDiet && matchesQuery;
  });

  const visibleRestaurants = limit ? filtered.slice(0, limit) : filtered;

  return (
    <section className="popular-restaurants" id="restaurants">
      <div className="section-header">
        <div>
          <p className="section-kicker">TOP PICKS NEAR YOU</p>
          <h2 className="section-title">Popular Restaurants</h2>
          <p className="section-subtitle">
            Handpicked kitchens loved for taste, hygiene, and fast delivery.
          </p>
        </div>
        <button
          type="button"
          className="view-all-restaurants-btn"
          onClick={() => navigate("/restaurants")}
        >
          View all ({restaurants.length}) →
        </button>
      </div>

      {visibleRestaurants.length === 0 ? (
        <div className="restaurants-empty">
          No restaurants match the selected filters right now.
        </div>
      ) : (
        <div className="restaurants-grid">
          {visibleRestaurants.map((rest) => (
            <article
              key={rest._id}
              className={rest.isOpen === false ? "restaurant-card closed" : "restaurant-card"}
              onClick={() => navigate(`/restaurant/${rest.slug || rest._id}`)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) =>
                e.key === "Enter" && navigate(`/restaurant/${rest.slug || rest._id}`)
              }
            >
              <div className="restaurant-cover-wrap">
                <img
                  src={resolveRestaurantImage(rest, url)}
                  alt={rest.name}
                  loading="lazy"
                  decoding="async"
                />
                {rest.offer && <span className="restaurant-offer-badge">{rest.offer}</span>}
                {rest.isVegOnly && <span className="restaurant-veg-tag">Pure Veg</span>}
                {rest.isOpen === false && <span className="restaurant-closed-tag">Closed</span>}
              </div>

              <div className="restaurant-card-body">
                <div className="restaurant-title-row">
                  <h3>{rest.name}</h3>
                  <span className="rating-pill">{Number(rest.rating || 4.5).toFixed(1)} ★</span>
                </div>

                <div className="restaurant-meta-row">
                  <p className="restaurant-cuisines">{(rest.cuisines || []).join(", ")}</p>
                  <span className="restaurant-price-two">₹{rest.priceForTwo || 400} for two</span>
                </div>

                <div className="restaurant-footer-row">
                  <span>🕒 {rest.deliveryTime || "30 mins"}</span>
                  <span>📍 {rest.distance || "2.5 km"}</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
};

export default PopularRestaurants;

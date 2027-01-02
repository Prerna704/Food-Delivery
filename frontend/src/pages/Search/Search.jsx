import React, { useContext, useEffect, useState } from "react";
import "./Search.css";
import { StoreContext } from "../../context/StoreContext";
import { useNavigate, useSearchParams } from "react-router-dom";
import FoodItem from "../../components/FoodItem/FoodItem";
import { isVegDish, resolveRestaurantImage } from "../../data/catalog";

const Search = () => {
  const { food_list, restaurants, searchQuery, setSearchQuery, url } = useContext(StoreContext);
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const [diet, setDiet] = useState("All");
  const [minRating, setMinRating] = useState(0);
  const [maxPrice, setMaxPrice] = useState(0);
  const [sortBy, setSortBy] = useState("recommended");

  useEffect(() => {
    const paramQ = searchParams.get("q");
    if (paramQ !== null && paramQ !== searchQuery) {
      setSearchQuery(paramQ);
    }
  }, [searchParams]);

  const query = searchQuery.trim().toLowerCase();

  const matchedRestaurants = restaurants.filter((rest) => {
    const matchesQ =
      !query ||
      rest.name.toLowerCase().includes(query) ||
      (rest.cuisines || []).some((c) => c.toLowerCase().includes(query));
    const matchesDiet = diet !== "Veg" || rest.isVegOnly;
    const matchesRating = !minRating || Number(rest.rating || 0) >= minRating;
    return matchesQ && matchesDiet && matchesRating;
  });

  const matchedDishes = food_list
    .filter((item) => {
      const veg = isVegDish(item);
      const matchesQ =
        !query ||
        item.name.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query) ||
        (item.restaurantName || "").toLowerCase().includes(query);
      const matchesDiet = diet === "All" || (diet === "Veg" ? veg : !veg);
      const matchesRating = !minRating || Number(item.rating || 4.5) >= minRating;
      const matchesPrice = !maxPrice || Number(item.price) <= maxPrice;
      return matchesQ && matchesDiet && matchesRating && matchesPrice;
    })
    .sort((a, b) => {
      if (sortBy === "rating") return Number(b.rating || 0) - Number(a.rating || 0);
      if (sortBy === "price_asc") return Number(a.price) - Number(b.price);
      if (sortBy === "price_desc") return Number(b.price) - Number(a.price);
      return 0;
    });

  return (
    <div className="search-page">
      <div className="search-page-header">
        <h1>Search Restaurants & Dishes</h1>
        <div className="search-page-input-row">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setSearchParams(e.target.value ? { q: e.target.value } : {});
            }}
            placeholder="Type dish, restaurant, or cuisine..."
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSearchParams({});
              }}
            >
              Clear
            </button>
          )}
        </div>

        <div className="menu-filters">
          <button
            type="button"
            className={diet === "All" ? "filter-btn selected" : "filter-btn"}
            onClick={() => setDiet("All")}
          >
            All
          </button>
          <button
            type="button"
            className={diet === "Veg" ? "filter-btn selected veg" : "filter-btn veg"}
            onClick={() => setDiet(diet === "Veg" ? "All" : "Veg")}
          >
            <span className="diet-dot" />
            Pure Veg
          </button>
          <button
            type="button"
            className={diet === "Non-Veg" ? "filter-btn selected non-veg" : "filter-btn non-veg"}
            onClick={() => setDiet(diet === "Non-Veg" ? "All" : "Non-Veg")}
          >
            <span className="diet-dot" />
            Non-Veg
          </button>
          <button
            type="button"
            className={minRating === 4.5 ? "filter-btn selected" : "filter-btn"}
            onClick={() => setMinRating(minRating === 4.5 ? 0 : 4.5)}
          >
            Rating 4.5+
          </button>
          <button
            type="button"
            className={maxPrice === 200 ? "filter-btn selected" : "filter-btn"}
            onClick={() => setMaxPrice(maxPrice === 200 ? 0 : 200)}
          >
            Under ₹200
          </button>
          <label className="cuisine-filter">
            <span>Sort</span>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="recommended">Recommended</option>
              <option value="rating">Rating: High to Low</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </label>
        </div>
      </div>

      {matchedRestaurants.length > 0 && (
        <section className="search-results-section">
          <h2>Restaurants ({matchedRestaurants.length})</h2>
          <div className="restaurants-grid">
            {matchedRestaurants.map((rest) => (
              <article
                key={rest._id}
                className="restaurant-card"
                onClick={() => navigate(`/restaurant/${rest.slug || rest._id}`)}
              >
                <div className="restaurant-cover-wrap">
                  <img src={resolveRestaurantImage(rest, url)} alt={rest.name} />
                  {rest.offer && <span className="restaurant-offer-badge">{rest.offer}</span>}
                </div>
                <div className="restaurant-card-body">
                  <div className="restaurant-title-row">
                    <h3>{rest.name}</h3>
                    <span className="rating-pill">{Number(rest.rating || 4.5).toFixed(1)} ★</span>
                  </div>
                  <div className="restaurant-meta-row">
                    <p className="restaurant-cuisines">{(rest.cuisines || []).join(", ")}</p>
                    <span>{rest.deliveryTime}</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      <section className="search-results-section">
        <h2>Dishes ({matchedDishes.length})</h2>
        {matchedDishes.length === 0 ? (
          <div className="restaurants-empty">No dishes found matching your search.</div>
        ) : (
          <div className="food-display-list">
            {matchedDishes.map((item) => (
              <FoodItem
                key={item._id}
                id={item._id}
                name={item.name}
                description={item.description}
                price={item.price}
                image={item.image}
                isVeg={isVegDish(item)}
                rating={item.rating}
                restaurantDetails={{
                  slug: item.restaurantSlug || item.restaurantId,
                  restaurant: item.restaurantName,
                  distance: "2.4 km",
                  eta: "30 mins",
                  rating: "4.6",
                }}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default Search;

import React from "react";
import "./ExploreMenu.css";
import { menu_list } from "../../assets/frontend_assets/assets";

const ExploreMenu = ({
  category,
  setCategory,
  diet,
  setDiet,
  minRating,
  setMinRating,
  maxPrice,
  setMaxPrice,
  sortBy,
  setSortBy,
  onResetFilters,
}) => {
  const categories = ["All", ...menu_list.map((item) => item.menu_name)];
  const hasActiveFilters =
    category !== "All" ||
    diet !== "All" ||
    minRating > 0 ||
    maxPrice > 0 ||
    sortBy !== "recommended";

  return (
    <div className="explore-menu" id="explore-menu">
      <div className="section-header">
        <div>
          <p className="section-kicker">INSPIRATION FOR YOUR FIRST ORDER</p>
          <h2 className="section-title">Explore Categories</h2>
          <p className="explore-menu-text">
            Pick a cuisine or filter dishes by diet, price, and ratings.
          </p>
        </div>
        {hasActiveFilters && (
          <button type="button" className="reset-filters-btn" onClick={onResetFilters}>
            Reset all filters
          </button>
        )}
      </div>

      <div className="explore-menu-list">
        {menu_list.map((item, index) => (
          <div
            onClick={() =>
              setCategory((prev) => (prev === item.menu_name ? "All" : item.menu_name))
            }
            key={index}
            className="explore-menu-list-item"
          >
            <img
              className={category === item.menu_name ? "active" : ""}
              src={item.menu_image}
              alt={item.menu_name}
            />
            <p className={category === item.menu_name ? "active-text" : ""}>
              {item.menu_name}
            </p>
          </div>
        ))}
      </div>

      <div className="menu-filters" aria-label="Food filters">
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
          <span>Cuisine</span>
          <select value={category} onChange={(event) => setCategory(event.target.value)}>
            {categories.map((option) => (
              <option value={option} key={option}>
                {option}
              </option>
            ))}
          </select>
        </label>

        <label className="cuisine-filter">
          <span>Sort</span>
          <select value={sortBy} onChange={(event) => setSortBy(event.target.value)}>
            <option value="recommended">Recommended</option>
            <option value="rating">Rating: High to Low</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </label>
      </div>
      <hr />
    </div>
  );
};

export default ExploreMenu;

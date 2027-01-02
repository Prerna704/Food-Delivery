import React, { useContext } from "react";
import "./FoodDisplay.css";
import { StoreContext } from "../../context/StoreContext";
import FoodItem from "../FoodItem/FoodItem";
import { isVegDish } from "../../data/catalog";

const FoodDisplay = ({
  category,
  diet,
  minRating = 0,
  maxPrice = 0,
  sortBy = "recommended",
  selectedFood,
  setSelectedFood,
  onResetFilters,
}) => {
  const { food_list, restaurants, searchQuery } = useContext(StoreContext);
  const query = searchQuery.trim().toLowerCase();

  const filtered = food_list
    .filter((item) => {
      const veg = isVegDish(item);
      const matchesCat = category === "All" || item.category === category;
      const matchesDiet = diet === "All" || (diet === "Veg" ? veg : !veg);
      const matchesRating = !minRating || Number(item.rating || 4.5) >= minRating;
      const matchesPrice = !maxPrice || Number(item.price) <= maxPrice;
      const matchesQuery =
        !query ||
        item.name.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query) ||
        (item.restaurantName || "").toLowerCase().includes(query);
      return matchesCat && matchesDiet && matchesRating && matchesPrice && matchesQuery;
    })
    .sort((a, b) => {
      if (sortBy === "rating") return Number(b.rating || 0) - Number(a.rating || 0);
      if (sortBy === "price_asc") return Number(a.price) - Number(b.price);
      if (sortBy === "price_desc") return Number(b.price) - Number(a.price);
      return 0;
    });

  const getRestaurantDetails = (food) => {
    const found = restaurants.find(
      (r) =>
        r._id === food.restaurantId ||
        r.slug === food.restaurantSlug ||
        r.name === food.restaurantName
    );
    if (found) {
      return {
        slug: found.slug || found._id,
        restaurant: found.name,
        distance: found.distance || "2.5 km",
        eta: found.deliveryTime || "30-35 mins",
        rating: Number(found.rating || 4.5).toFixed(1),
      };
    }
    return {
      slug: "the-green-kitchen",
      restaurant: food.restaurantName || "Lazeez Kitchen",
      distance: "2.4 km",
      eta: "30-35 mins",
      rating: "4.6",
    };
  };

  return (
    <section className="food-display" id="food-display">
      <div className="section-header">
        <div>
          <p className="section-kicker">FRESH FROM THE KITCHEN</p>
          <h2 className="section-title">
            {category === "All" ? "Top Dishes Near You" : `${category} Specials`}
          </h2>
          <p className="section-subtitle">
            Showing {filtered.length} delicious {filtered.length === 1 ? "dish" : "dishes"}
            {query ? ` for "${searchQuery.trim()}"` : ""}.
          </p>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="food-empty-state">
          <h3>No dishes match these filters</h3>
          <p>Try clearing some filters or searching for another cuisine.</p>
          {onResetFilters && (
            <button type="button" onClick={onResetFilters}>
              Show all dishes
            </button>
          )}
        </div>
      ) : (
        <div className="food-display-list">
          {filtered.map((item) => (
            <FoodItem
              key={item._id}
              id={item._id}
              name={item.name}
              description={item.description}
              price={item.price}
              image={item.image}
              isVeg={isVegDish(item)}
              rating={item.rating}
              onSelect={setSelectedFood}
              isSelected={selectedFood?.id === item._id}
              restaurantDetails={getRestaurantDetails(item)}
            />
          ))}
        </div>
      )}
    </section>
  );
};

export default FoodDisplay;

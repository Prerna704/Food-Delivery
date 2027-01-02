import React, { useContext } from "react";
import "./TrendingDishes.css";
import { StoreContext } from "../../context/StoreContext";
import { useNavigate } from "react-router-dom";
import { isVegDish, resolveFoodImage } from "../../data/catalog";

const TrendingDishes = () => {
  const { food_list, cartItems, addToCart, removeFromCart, url } = useContext(StoreContext);
  const navigate = useNavigate();

  const trending = food_list.filter((item) => item.isTrending).slice(0, 8);
  if (!trending.length) return null;

  return (
    <section className="trending-section">
      <div className="section-header">
        <div>
          <p className="section-kicker">MOST ORDERED THIS WEEK</p>
          <h2 className="section-title">Trending Dishes</h2>
          <p className="section-subtitle">
            Bestsellers customers are loving right now.
          </p>
        </div>
      </div>

      <div className="trending-scroll-row">
        {trending.map((item) => {
          const qty = cartItems?.[item._id] || 0;
          const isVeg = isVegDish(item);
          return (
            <article key={item._id} className="trending-card">
              <div
                className="trending-img-wrap"
                onClick={() => navigate(`/restaurant/${item.restaurantSlug || item.restaurantId}`)}
              >
                <img
                  src={resolveFoodImage(item, url)}
                  alt={item.name}
                  loading="lazy"
                  decoding="async"
                />
                <span className="trending-badge">🔥 Trending</span>
              </div>
              <div className="trending-body">
                <div className="trending-title-row">
                  <span className={isVeg ? "veg-badge" : "veg-badge non-veg"} title={isVeg ? "Veg" : "Non-Veg"} />
                  <span className="trending-rating">{Number(item.rating || 4.5).toFixed(1)} ★</span>
                </div>
                <h3
                  onClick={() =>
                    navigate(`/restaurant/${item.restaurantSlug || item.restaurantId}`)
                  }
                >
                  {item.name}
                </h3>
                <button
                  type="button"
                  className="trending-rest-link"
                  onClick={() =>
                    navigate(`/restaurant/${item.restaurantSlug || item.restaurantId}`)
                  }
                >
                  {item.restaurantName}
                </button>
                <div className="trending-bottom">
                  <strong>₹{item.price}</strong>
                  {qty === 0 ? (
                    <button
                      type="button"
                      className="trending-add-btn"
                      onClick={() => addToCart(item._id)}
                    >
                      + Add
                    </button>
                  ) : (
                    <div className="trending-stepper">
                      <button type="button" onClick={() => removeFromCart(item._id)}>
                        −
                      </button>
                      <span>{qty}</span>
                      <button type="button" onClick={() => addToCart(item._id)}>
                        +
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};

export default TrendingDishes;

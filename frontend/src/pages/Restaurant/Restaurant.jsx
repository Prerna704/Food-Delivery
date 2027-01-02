import React, { useContext, useMemo, useState } from "react";
import "./Restaurant.css";
import { useNavigate, useParams } from "react-router-dom";
import { StoreContext } from "../../context/StoreContext";
import { isVegDish, resolveFoodImage, resolveRestaurantImage } from "../../data/catalog";

const Restaurant = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    restaurants,
    food_list,
    cartItems,
    addToCart,
    removeFromCart,
    getTotalCartAmount,
    getTotalCartItems,
    addRestaurantReview,
    url,
  } = useContext(StoreContext);

  const [menuSearch, setMenuSearch] = useState("");
  const [dietFilter, setDietFilter] = useState("All");
  const [activeCategory, setActiveCategory] = useState("All");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  const restaurant = restaurants.find(
    (r) => r.slug === id || String(r._id) === String(id)
  );

  const menuItems = useMemo(() => {
    if (!restaurant) return [];
    return food_list.filter(
      (item) =>
        item.restaurantId === restaurant._id ||
        item.restaurantSlug === restaurant.slug ||
        (item.restaurantName || "").toLowerCase() === restaurant.name.toLowerCase()
    );
  }, [food_list, restaurant]);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(menuItems.map((item) => item.category)));
    return ["All", ...unique];
  }, [menuItems]);

  const filteredMenu = useMemo(() => {
    const q = menuSearch.trim().toLowerCase();
    return menuItems.filter((item) => {
      const veg = isVegDish(item);
      const matchesDiet = dietFilter === "All" || (dietFilter === "Veg" ? veg : !veg);
      const matchesCat = activeCategory === "All" || item.category === activeCategory;
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q);
      return matchesDiet && matchesCat && matchesQuery;
    });
  }, [menuItems, dietFilter, activeCategory, menuSearch]);

  if (!restaurant) {
    return (
      <div className="restaurant-not-found">
        <h2>Restaurant not found</h2>
        <p>The kitchen you are looking for might have moved or closed.</p>
        <button type="button" onClick={() => navigate("/restaurants")}>
          Browse All Restaurants
        </button>
      </div>
    );
  }

  const handleReviewSubmit = async (event) => {
    event.preventDefault();
    if (!reviewComment.trim() || submittingReview) return;
    setSubmittingReview(true);
    const ok = await addRestaurantReview(restaurant._id, reviewRating, reviewComment);
    if (ok) {
      setReviewComment("");
      setReviewRating(5);
    }
    setSubmittingReview(false);
  };

  const cartCount = getTotalCartItems();
  const cartTotal = getTotalCartAmount();

  return (
    <div className="restaurant-detail-page">
      <button type="button" className="back-link-btn" onClick={() => navigate(-1)}>
        ← Back
      </button>

      <section className="restaurant-hero-card">
        <div className="restaurant-hero-info">
          <div className="restaurant-hero-badges">
            {restaurant.isVegOnly && <span className="pure-veg-pill">Pure Veg Kitchen</span>}
            {restaurant.offer && <span className="hero-offer-pill">🎁 {restaurant.offer}</span>}
          </div>
          <h1>{restaurant.name}</h1>
          <p className="hero-cuisines">{(restaurant.cuisines || []).join(" · ")}</p>
          <p className="hero-description">{restaurant.description}</p>
          <div className="hero-meta-grid">
            <div>
              <strong>★ {Number(restaurant.rating || 4.5).toFixed(1)}</strong>
              <span>{restaurant.reviewCount || 120}+ ratings</span>
            </div>
            <div>
              <strong>{restaurant.deliveryTime || "30 mins"}</strong>
              <span>Delivery time</span>
            </div>
            <div>
              <strong>₹{restaurant.priceForTwo || 400}</strong>
              <span>Cost for two</span>
            </div>
            <div>
              <strong>{restaurant.distance || "2.5 km"}</strong>
              <span>{restaurant.location}</span>
            </div>
          </div>
        </div>
        <div className="restaurant-hero-img">
          <img src={resolveRestaurantImage(restaurant, url)} alt={restaurant.name} />
        </div>
      </section>

      <section className="restaurant-menu-section">
        <div className="menu-controls-row">
          <h2>Order Menu ({filteredMenu.length})</h2>
          <div className="menu-controls-actions">
            <input
              type="text"
              value={menuSearch}
              onChange={(e) => setMenuSearch(e.target.value)}
              placeholder="Search within menu..."
            />
            <button
              type="button"
              className={dietFilter === "Veg" ? "filter-btn selected veg" : "filter-btn veg"}
              onClick={() => setDietFilter((p) => (p === "Veg" ? "All" : "Veg"))}
            >
              <span className="diet-dot" />
              Veg
            </button>
            <button
              type="button"
              className={
                dietFilter === "Non-Veg" ? "filter-btn selected non-veg" : "filter-btn non-veg"
              }
              onClick={() => setDietFilter((p) => (p === "Non-Veg" ? "All" : "Non-Veg"))}
            >
              <span className="diet-dot" />
              Non-Veg
            </button>
          </div>
        </div>

        <div className="menu-category-tabs">
          {categories.map((cat) => (
            <button
              type="button"
              key={cat}
              className={activeCategory === cat ? "cat-tab active" : "cat-tab"}
              onClick={() => setActiveCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        {filteredMenu.length === 0 ? (
          <div className="restaurants-empty">No dishes found in this menu filter.</div>
        ) : (
          <div className="restaurant-menu-list">
            {filteredMenu.map((item) => {
              const qty = cartItems?.[item._id] || 0;
              const veg = isVegDish(item);
              return (
                <article key={item._id} className="menu-dish-row">
                  <div className="menu-dish-left">
                    <div className="menu-dish-badges">
                      <span className={veg ? "veg-badge" : "veg-badge non-veg"} />
                      {item.isTrending && <span className="bestseller-chip">★ Bestseller</span>}
                      <span className="dish-mini-rating">{Number(item.rating || 4.5).toFixed(1)} ★</span>
                    </div>
                    <h3>{item.name}</h3>
                    <p className="menu-dish-price">₹{item.price}</p>
                    <p className="menu-dish-desc">{item.description}</p>
                  </div>

                  <div className="menu-dish-right">
                    <img src={resolveFoodImage(item, url)} alt={item.name} loading="lazy" />
                    {qty === 0 ? (
                      <button
                        type="button"
                        className="menu-add-btn"
                        onClick={() => addToCart(item._id)}
                      >
                        ADD +
                      </button>
                    ) : (
                      <div className="menu-qty-stepper">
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
                </article>
              );
            })}
          </div>
        )}
      </section>

      <section className="restaurant-reviews-section">
        <div className="reviews-layout">
          <div className="reviews-list-col">
            <h2>Customer Reviews ({(restaurant.reviews || []).length})</h2>
            {(restaurant.reviews || []).length === 0 ? (
              <p className="reviews-empty">Be the first to review {restaurant.name}!</p>
            ) : (
              <div className="reviews-cards">
                {(restaurant.reviews || []).map((rev, idx) => (
                  <article key={rev._id || idx} className="review-card">
                    <div className="review-card-top">
                      <div className="reviewer-badge">
                        <span>{String(rev.userName || "L").charAt(0).toUpperCase()}</span>
                        <div>
                          <strong>{rev.userName || "Lazeez Foodie"}</strong>
                          <small>
                            {rev.date ? new Date(rev.date).toLocaleDateString("en-IN") : "Verified order"}
                          </small>
                        </div>
                      </div>
                      <span className="rating-pill">{rev.rating} ★</span>
                    </div>
                    <p>{rev.comment}</p>
                  </article>
                ))}
              </div>
            )}
          </div>

          <form className="review-form-card" onSubmit={handleReviewSubmit}>
            <h3>Rate & Review</h3>
            <p>Share your experience with {restaurant.name}</p>
            <label>
              <span>Rating</span>
              <select
                value={reviewRating}
                onChange={(e) => setReviewRating(Number(e.target.value))}
              >
                <option value={5}>5 ★ - Loved it</option>
                <option value={4}>4 ★ - Very good</option>
                <option value={3}>3 ★ - Decent</option>
                <option value={2}>2 ★ - Could be better</option>
                <option value={1}>1 ★ - Disappointing</option>
              </select>
            </label>
            <label>
              <span>Your review</span>
              <textarea
                rows="4"
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="How was the food quality, taste, and delivery?"
                required
              />
            </label>
            <button type="submit" disabled={submittingReview}>
              {submittingReview ? "Submitting..." : "Post Review"}
            </button>
          </form>
        </div>
      </section>

      {cartCount > 0 && (
        <div className="floating-cart-bar">
          <div>
            <strong>
              {cartCount} {cartCount === 1 ? "item" : "items"} added
            </strong>
            <span>Subtotal: ₹{cartTotal}</span>
          </div>
          <button type="button" onClick={() => navigate("/cart")}>
            View Cart & Checkout →
          </button>
        </div>
      )}
    </div>
  );
};

export default Restaurant;

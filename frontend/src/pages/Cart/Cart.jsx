import React, { useContext, useState } from "react";
import "./Cart.css";
import { StoreContext } from "../../context/StoreContext";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { PROMO_OFFERS, resolveFoodImage } from "../../data/catalog";

const Cart = ({ setShowLogin }) => {
  const {
    food_list,
    cartItems,
    addToCart,
    removeFromCart,
    deleteFromCart,
    clearCart,
    getTotalCartAmount,
    url,
    token,
    appliedCoupon,
    applyCoupon,
    applyCouponCode,
    removeCoupon,
    getCouponDiscount,
  } = useContext(StoreContext);

  const [promoInput, setPromoInput] = useState("");
  const navigate = useNavigate();

  const cartItemsList = food_list.filter((item) => (cartItems?.[item._id] || 0) > 0);
  const subtotal = getTotalCartAmount();
  const deliveryFee = subtotal === 0 ? 0 : 2;
  const discount = getCouponDiscount();
  const grandTotal = subtotal === 0 ? 0 : Math.max(0, subtotal - discount + deliveryFee);

  const proceedToCheckout = () => {
    if (!token) {
      toast.info("Please sign in to complete your order");
      setShowLogin?.(true);
      return;
    }
    navigate("/order");
  };

  const handlePromoSubmit = (event) => {
    event.preventDefault();
    if (applyCouponCode(promoInput)) {
      setPromoInput("");
    }
  };

  if (cartItemsList.length === 0) {
    return (
      <div className="cart-empty-page">
        <div className="cart-empty-icon">🛒</div>
        <h2>Your cart is empty</h2>
        <p>Looks like you haven't added anything yet. Explore top restaurants and trending dishes!</p>
        <div className="cart-empty-actions">
          <button type="button" className="btn-primary-brand" onClick={() => navigate("/restaurants")}>
            Browse Restaurants
          </button>
          <button type="button" className="btn-outline-brand" onClick={() => navigate("/")}>
            Go to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="cart">
      <div className="cart-page-header">
        <div>
          <p className="section-kicker">REVIEW YOUR ORDER</p>
          <h1>Your Cart ({cartItemsList.length} {cartItemsList.length === 1 ? "item" : "items"})</h1>
        </div>
        <button type="button" className="clear-cart-btn" onClick={clearCart}>
          Clear Cart
        </button>
      </div>

      <div className="cart-items">
        <div className="cart-items-title">
          <p>Item</p>
          <p>Dish & Kitchen</p>
          <p>Price</p>
          <p>Quantity</p>
          <p>Total</p>
          <p>Remove</p>
        </div>
        <hr />
        {cartItemsList.map((item) => {
          const quantity = cartItems?.[item._id] || 0;
          return (
            <div key={item._id}>
              <div className="cart-items-title cart-items-item">
                <img
                  src={resolveFoodImage(item, url)}
                  alt={item.name}
                  loading="lazy"
                  decoding="async"
                />
                <div className="cart-dish-meta">
                  <strong>{item.name}</strong>
                  <button
                    type="button"
                    className="cart-rest-link"
                    onClick={() =>
                      navigate(`/restaurant/${item.restaurantSlug || item.restaurantId}`)
                    }
                  >
                    {item.restaurantName}
                  </button>
                </div>
                <p>₹{item.price}</p>
                <div className="cart-qty-stepper">
                  <button type="button" onClick={() => removeFromCart(item._id)} aria-label="Decrease">
                    −
                  </button>
                  <span>{quantity}</span>
                  <button type="button" onClick={() => addToCart(item._id)} aria-label="Increase">
                    +
                  </button>
                </div>
                <p className="cart-line-total">₹{item.price * quantity}</p>
                <button
                  type="button"
                  onClick={() => deleteFromCart(item._id)}
                  className="cart-remove-btn"
                  aria-label={`Remove ${item.name}`}
                >
                  ✕
                </button>
              </div>
              <hr />
            </div>
          );
        })}
      </div>

      <div className="cart-bottom">
        <div className="cart-total">
          <h2>Bill Summary</h2>
          <div>
            <div className="cart-total-details">
              <p>Item Subtotal</p>
              <p>₹{subtotal}</p>
            </div>
            <hr />
            <div className="cart-total-details">
              <p>Delivery Partner Fee</p>
              <p>₹{deliveryFee}</p>
            </div>
            <hr />
            {appliedCoupon && (
              <>
                <div className="cart-total-details coupon-discount">
                  <p>
                    Coupon ({appliedCoupon.code})
                    <button type="button" className="remove-coupon-inline" onClick={removeCoupon}>
                      Remove
                    </button>
                  </p>
                  <p>-₹{discount}</p>
                </div>
                <hr />
              </>
            )}
            <div className="cart-total-details grand-total-row">
              <b>To Pay</b>
              <b>₹{grandTotal}</b>
            </div>
          </div>
          <button type="button" className="checkout-cta-btn" onClick={proceedToCheckout}>
            PROCEED TO CHECKOUT · ₹{grandTotal}
          </button>
        </div>

        <div className="cart-promocode">
          <p className="coupon-heading">Offers & Promo Codes</p>
          <p className="coupon-subheading">Enter a promo code or pick an eligible offer below.</p>

          <form className="cart-promocode-input" onSubmit={handlePromoSubmit}>
            <input
              type="text"
              value={promoInput}
              onChange={(e) => setPromoInput(e.target.value)}
              placeholder="Enter promo code (e.g. WELCOME30)"
            />
            <button type="submit">Apply</button>
          </form>

          <div className="coupon-list">
            {PROMO_OFFERS.map((coupon) => {
              const unlocked = subtotal >= coupon.minimum;
              const isApplied = appliedCoupon?.code === coupon.code;
              return (
                <button
                  type="button"
                  key={coupon.code}
                  className={
                    isApplied
                      ? "coupon-card applied"
                      : unlocked
                      ? "coupon-card"
                      : "coupon-card locked"
                  }
                  onClick={() => applyCoupon(coupon)}
                >
                  <span className="coupon-mark">%</span>
                  <span>
                    <strong>{coupon.label}</strong>
                    <small>
                      {unlocked
                        ? `On orders above ₹${coupon.minimum}`
                        : `Add ₹${coupon.minimum - subtotal} more to unlock`}
                    </small>
                    <em>{coupon.code}</em>
                  </span>
                  <b>{isApplied ? "Applied ✓" : unlocked ? "Apply" : "Locked"}</b>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;

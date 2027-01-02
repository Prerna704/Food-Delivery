import React, { useContext } from "react";
import "./Cart.css";
import { StoreContext } from "../../context/StoreContext";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { food_list as localFoodList } from "../../assets/frontend_assets/assets";

const Cart = () => {
  const {
    food_list,
    cartItems,
    setCartItems,
    addToCart,
    removeFromCart,
    getTotalCartAmount,
    url,
    token,
    appliedCoupon,
    getAvailableCoupons,
    applyCoupon,
    getCouponDiscount
  } = useContext(StoreContext);

  const navigate=useNavigate();

  const proceedToCheckout = () => {
    if (!token) {
      toast.error("Please login first");
      navigate("/");
      return;
    }
    navigate("/order");
  };

  return (
    <div className="cart">
      <div className="cart-items">
        <div className="cart-items-title">
          <p>Items</p>
          <p>Title</p>
          <p>Price</p>
          <p>Quantity</p>
          <p>Total</p>
          <p>Remove</p>
        </div>
        <br />
        <hr />
        {food_list.map((item) => {
          const quantity = cartItems?.[item._id] || 0;
          if (quantity > 0) {
            return (
              <div key={item._id}>
                <div className="cart-items-title cart-items-item">
                  <img
                    src={localFoodList.find((food) => food.name.trim().toLowerCase() === item.name.trim().toLowerCase())?.image || (typeof item.image === "string" && item.image.startsWith("/") ? item.image : typeof item.image === "string" ? `${url}/images/${item.image}` : item.image)}
                    alt={item.name}
                    loading="lazy"
                    decoding="async"
                    onError={(event) => {
                      const fallbackImage = localFoodList.find((food) => food.name.trim().toLowerCase() === item.name.trim().toLowerCase())?.image;
                      const safeImage = fallbackImage || localFoodList[0].image;
                      if (event.currentTarget.src !== safeImage) event.currentTarget.src = safeImage;
                    }}
                  />
                  <p>{item.name}</p>
                  <p>₹{item.price}</p>
                  <p>{quantity}</p>
                  <p>₹{item.price * quantity}</p>
                  <p onClick={() => removeFromCart(item._id)} className="cross">
                    x
                  </p>
                </div>
                <hr />
              </div>
            );
          }
          return null;
        })}
      </div>
      <div className="cart-bottom">
        <div className="cart-total">
          <h2>Cart Totals</h2>
          <div>
            <div className="cart-total-details">
              <p>Subtotals</p>
              <p>₹{getTotalCartAmount()}</p>
            </div>
            <hr />
            <div className="cart-total-details">
              <p>Delivery Fee</p>
              <p>₹{getTotalCartAmount()===0?0:2}</p>
            </div>
            <hr />
            {appliedCoupon && <div className="cart-total-details coupon-discount"><p>{appliedCoupon.label}</p><p>-₹{getCouponDiscount()}</p></div>}
            {appliedCoupon && <hr />}
            <div className="cart-total-details">
              <b>Total</b>
              <b>₹{getTotalCartAmount()===0?0:getTotalCartAmount()-getCouponDiscount()+2}</b>
            </div>
          </div>
          <button onClick={proceedToCheckout}>PROCEED TO CHECKOUT</button>
        </div>
        <div className="cart-promocode">
          <p className="coupon-heading">Offers for you</p>
          <p className="coupon-subheading">Choose one coupon and save on this order.</p>
          <div className="coupon-list">
            {getAvailableCoupons().length ? getAvailableCoupons().map((coupon) => (
              <button key={coupon.code} className={appliedCoupon?.code === coupon.code ? "coupon-card applied" : "coupon-card"} onClick={() => applyCoupon(coupon)}>
                <span className="coupon-mark">%</span><span><strong>{coupon.label}</strong><small>On orders above ₹{coupon.minimum}</small><em>{coupon.code}</em></span><b>{appliedCoupon?.code === coupon.code ? "Applied" : "Apply"}</b>
              </button>
            )) : <div className="coupon-locked">Add items worth ₹250 to unlock coupons</div>}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;

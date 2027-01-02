import React, { useContext } from "react";
import "./FoodItem.css";
import { assets, food_list as localFoodList } from "../../assets/frontend_assets/assets";
import { StoreContext } from "../../context/StoreContext";
import { useNavigate } from "react-router-dom";
import { resolveFoodImage } from "../../data/catalog";

const FoodItem = ({
  id,
  name,
  price,
  description,
  image,
  isVeg = true,
  rating = 4.5,
  onSelect,
  isSelected,
  restaurantDetails,
}) => {
  const { cartItems, addToCart, removeFromCart, url } = useContext(StoreContext);
  const navigate = useNavigate();
  const imageUrl = resolveFoodImage({ name, image }, url);
  const itemCount = cartItems?.[id] || 0;

  return (
    <article
      className={isSelected ? "food-item selected" : "food-item"}
      onClick={() => onSelect?.({ id, name, price, description, image: imageUrl })}
      role={onSelect ? "button" : undefined}
      tabIndex={onSelect ? 0 : undefined}
      onKeyDown={(event) =>
        event.key === "Enter" && onSelect?.({ id, name, price, description, image: imageUrl })
      }
    >
      <div className="food-item-img-container">
        <img
          src={imageUrl}
          alt={name}
          className="food-item-image"
          loading="lazy"
          decoding="async"
          onError={(event) => {
            const safeImage = localFoodList[0].image;
            if (event.currentTarget.src !== safeImage) {
              event.currentTarget.src = safeImage;
            }
          }}
        />
        {!itemCount ? (
          <button
            type="button"
            className="add-pill-btn"
            onClick={(event) => {
              event.stopPropagation();
              addToCart(id);
            }}
          >
            + ADD
          </button>
        ) : (
          <div className="food-item-counter" onClick={(e) => e.stopPropagation()}>
            <img
              onClick={() => removeFromCart(id)}
              src={assets.remove_icon_red}
              alt="Remove item"
            />
            <p>{itemCount}</p>
            <img
              onClick={() => addToCart(id)}
              src={assets.add_icon_green}
              alt="Add item"
            />
          </div>
        )}
      </div>

      <div className="food-item-info">
        <div className="food-item-top-meta">
          <span
            className={isVeg ? "veg-badge" : "veg-badge non-veg"}
            title={isVeg ? "Pure Veg" : "Non-Veg"}
          />
          <span className="food-item-rating-pill">{Number(rating || 4.5).toFixed(1)} ★</span>
        </div>

        <div className="food-item-name-rating">
          <p>{name}</p>
        </div>

        {restaurantDetails && (
          <button
            type="button"
            className="food-restaurant-link"
            onClick={(event) => {
              event.stopPropagation();
              navigate(`/restaurant/${restaurantDetails.slug}`);
            }}
          >
            {restaurantDetails.restaurant} · {restaurantDetails.eta}
          </button>
        )}

        <p className="food-item-desc">{description}</p>

        <div className="food-item-bottom-row">
          <p className="food-item-price">₹{price}</p>
          {restaurantDetails && (
            <span className="food-item-distance">{restaurantDetails.distance}</span>
          )}
        </div>

        {isSelected && restaurantDetails && (
          <div className="inline-food-details">
            <div className="inline-food-details-row">
              <strong>{restaurantDetails.restaurant}</strong>
              <span>★ {restaurantDetails.rating}</span>
            </div>
            <p>
              {restaurantDetails.distance} away · {restaurantDetails.eta}
            </p>
            <button
              type="button"
              className="inline-visit-rest"
              onClick={(event) => {
                event.stopPropagation();
                navigate(`/restaurant/${restaurantDetails.slug}`);
              }}
            >
              Visit Restaurant Menu →
            </button>
          </div>
        )}
      </div>
    </article>
  );
};

export default FoodItem;

import React, { useContext, useState } from "react";
import "./FoodItem.css";
import { assets, food_list as localFoodList } from "../../assets/frontend_assets/assets";
import { StoreContext } from "../../context/StoreContext";

const FoodItem = ({ id, name, price, description, image, onSelect, isSelected, restaurantDetails }) => {
  const {cartItems,addToCart,removeFromCart,url}=useContext(StoreContext); 
  const fallbackImage = localFoodList.find((item) => item.name.trim().toLowerCase() === name.trim().toLowerCase())?.image;
  const isLocalImage = typeof image === "string" && image.startsWith("/");
  const imageUrl = fallbackImage || (isLocalImage ? image : typeof image === "string" ? `${url}/images/${image}` : image);

  const itemCount = cartItems?.[id] || 0;

  return (
    <div className={isSelected ? "food-item selected" : "food-item"} onClick={() => onSelect?.({ id, name, price, description, image: imageUrl })} role={onSelect ? "button" : undefined} tabIndex={onSelect ? 0 : undefined} onKeyDown={(event) => event.key === "Enter" && onSelect?.({ id, name, price, description, image: imageUrl })}>
      <div className="food-item-img-container">
        <img
          src={imageUrl}
          alt={name}
          className="food-item-image"
          loading="lazy"
          decoding="async"
          onError={(event) => {
            const safeImage = fallbackImage || localFoodList[0].image;
            if (event.currentTarget.src !== safeImage) {
              event.currentTarget.src = safeImage;
            }
          }}
        />
        {!itemCount ? (
          <img
            className="add"
            onClick={(event) => { event.stopPropagation(); addToCart(id); }}
            src={assets.add_icon_white}
            alt=""
          />
        ) : (
          <div className="food-item-counter">
            <img onClick={(event)=>{ event.stopPropagation(); removeFromCart(id); }} src={assets.remove_icon_red} alt="Remove item" />
            <p>{itemCount}</p>
            <img onClick={(event)=>{ event.stopPropagation(); addToCart(id); }} src={assets.add_icon_green} alt="Add item" />
          </div>
        )}
      </div>
      <div className="food-item-info">
        <div className="food-item-name-rating">
          <p>{name}</p>
          <img src={assets.rating_starts} alt="" />
        </div>
        <p className="food-item-desc">{description}</p>
        <p className="food-item-price">₹{price}</p>
        {isSelected && restaurantDetails && (
          <div className="inline-food-details">
            <div className="inline-food-details-row"><strong>{restaurantDetails.restaurant}</strong><span>★ {restaurantDetails.rating}</span></div>
            <p>{restaurantDetails.distance} away · {restaurantDetails.eta}</p>
            <small>{description}</small>
          </div>
        )}
      </div>
    </div>
  );
};

export default FoodItem;

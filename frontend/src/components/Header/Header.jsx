import React from "react";
import "./Header.css";
import heroFoodImage from "../../assets/frontend_assets/food_25.png";

const Header = () => {
  return (
    <div className="header" style={{ backgroundImage: `url(${heroFoodImage})` }}>
      <div className="header-contents">
        <p className="header-eyebrow">FRESH FOOD · FAST DELIVERY</p>
        <h2>Order your favourite food here</h2>
        <p>
          Hungry? Perfect. Our kitchen is armed with bold flavors, fresh ingredients, and zero boring dishes. One visit, and your cravings will start trusting us blindly.Our chefs don’t play safe — they play tasty. Expect big flavors, fresh ingredients, and the kind of meals that make you forget you ever said “I’ll eat light today.”
        </p>
        <div className="header-actions">
          <a href="#explore-menu" className="header-menu-button">View menu</a>
          <span className="header-location">Delivering near you</span>
        </div>
      </div>
    </div>
  );
};

export default Header;

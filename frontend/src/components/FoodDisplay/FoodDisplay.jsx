import React, { useContext } from "react";
import "./FoodDisplay.css";
import { StoreContext } from "../../context/StoreContext";
import FoodItem from "../FoodItem/FoodItem";

const FoodDisplay = ({ category, diet, selectedFood, setSelectedFood }) => {
  const { food_list } = useContext(StoreContext);
  const isVegetarian = (item) => !/(chicken|mutton|fish|egg|prawn|keema)/i.test(item.name);
  const getRestaurantDetails = (food) => {
    const restaurants = [
      ["The Green Kitchen", "2.4 km", "30-35 min"],
      ["Spice Route", "3.1 km", "35-40 min"],
      ["Urban Bites", "1.8 km", "25-30 min"],
      ["Flavour Junction", "4.2 km", "40-45 min"],
    ];
    const index = food.name.length % restaurants.length;
    const [restaurant, distance, eta] = restaurants[index];
    return { restaurant, distance, eta, rating: "4.6" };
  };
  return (
    <div className="food-display" id="food-display">
      <h2>Top dishes near you</h2>
      <div className="food-display-list">
        {food_list.map((item, index) => {
          if ((category === "All" || category === item.category) && (diet === "All" || (diet === "Veg" ? isVegetarian(item) : !isVegetarian(item))))
            return (
              <FoodItem
                key={index}
                id={item._id}
                name={item.name}
                description={item.description}
                price={item.price}
                image={item.image}
                onSelect={setSelectedFood}
                isSelected={selectedFood?.id === item._id}
                restaurantDetails={getRestaurantDetails(item)}
              />
            );
        })}
      </div>
    </div>
  );
};

export default FoodDisplay;

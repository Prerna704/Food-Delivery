import React, { useContext, useState } from "react";
import "./Home.css";
import Header from "../../components/Header/Header";
import ExploreMenu from "../../components/ExploreMenu/ExploreMenu";
import OffersBanner from "../../components/OffersBanner/OffersBanner";
import PopularRestaurants from "../../components/PopularRestaurants/PopularRestaurants";
import TrendingDishes from "../../components/TrendingDishes/TrendingDishes";
import FoodDisplay from "../../components/FoodDisplay/FoodDisplay";
import AppDownload from "../../components/AppDownload/AppDownload";
import { StoreContext } from "../../context/StoreContext";

const Home = () => {
  const { setSearchQuery } = useContext(StoreContext);
  const [category, setCategory] = useState("All");
  const [diet, setDiet] = useState("All");
  const [minRating, setMinRating] = useState(0);
  const [maxPrice, setMaxPrice] = useState(0);
  const [sortBy, setSortBy] = useState("recommended");
  const [selectedFood, setSelectedFood] = useState(null);

  const resetFilters = () => {
    setCategory("All");
    setDiet("All");
    setMinRating(0);
    setMaxPrice(0);
    setSortBy("recommended");
    setSearchQuery("");
  };

  return (
    <div className="home-page">
      <Header />
      <ExploreMenu
        category={category}
        setCategory={setCategory}
        diet={diet}
        setDiet={setDiet}
        minRating={minRating}
        setMinRating={setMinRating}
        maxPrice={maxPrice}
        setMaxPrice={setMaxPrice}
        sortBy={sortBy}
        setSortBy={setSortBy}
        onResetFilters={resetFilters}
      />
      <OffersBanner />
      <PopularRestaurants category={category} diet={diet} limit={6} />
      <TrendingDishes />
      <FoodDisplay
        category={category}
        diet={diet}
        minRating={minRating}
        maxPrice={maxPrice}
        sortBy={sortBy}
        selectedFood={selectedFood}
        setSelectedFood={setSelectedFood}
        onResetFilters={resetFilters}
      />
      <AppDownload />
    </div>
  );
};

export default Home;

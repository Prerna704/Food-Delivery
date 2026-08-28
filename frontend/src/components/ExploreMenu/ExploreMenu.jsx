import React from "react";
import "./ExploreMenu.css";
import { menu_list } from "../../assets/frontend_assets/assets";

const ExploreMenu = ({category, setCategory, diet, setDiet}) => {
  const categories = ["All", ...menu_list.map((item) => item.menu_name)];

  return (
    <div className="explore-menu" id="explore-menu">
      <h1>Explore our menu</h1>
      <p className="explore-menu-text">
        Discover a wide range of mouth-watering dishes made to satisfy every craving. We’re here to turn every meal into a delightful and unforgettable experience.
      </p>
      <div className="explore-menu-list">
        {menu_list.map((item, index) => {
          return (
            <div onClick={()=>setCategory(prev=>prev===item.menu_name?"All":item.menu_name)} key={index} className="explore-menu-list-item">
              <img className={category===item.menu_name?"active":""} src={item.menu_image} alt={item.menu_name} />
              <p>{item.menu_name}</p>
            </div>
          );
        })}
      </div>
      <div className="menu-filters" aria-label="Food filters">
        <button className={diet === "All" ? "filter-btn selected" : "filter-btn"} onClick={() => setDiet("All")}>All</button>
        <button className={diet === "Veg" ? "filter-btn selected veg" : "filter-btn veg"} onClick={() => setDiet("Veg")}><span className="diet-dot" />Pure Veg</button>
        <button className={diet === "Non-Veg" ? "filter-btn selected non-veg" : "filter-btn non-veg"} onClick={() => setDiet("Non-Veg")}><span className="diet-dot" />Non-Veg</button>
        <label className="cuisine-filter">
          <span>Cuisines</span>
          <select value={category} onChange={(event) => setCategory(event.target.value)}>
            {categories.map((option) => <option value={option} key={option}>{option}</option>)}
          </select>
        </label>
      </div>
      <hr/>
    </div>
  );
};

export default ExploreMenu;

import React, { useContext, useEffect, useState } from "react";
import "./Add.css";
import { assets } from "../../assets/assets";
import axios from "axios";
import { toast } from "react-toastify";
import { StoreContext } from "../../context/StoreContext";
import { useNavigate } from "react-router-dom";

const CATEGORIES = [
  "Salad",
  "Rolls",
  "Deserts",
  "Sandwich",
  "Cake",
  "Pure Veg",
  "Pasta",
  "Noodles",
  "Pizza",
  "Biryani",
  "Burger",
  "Momos",
  "Beverages",
  "North Indian",
  "Chinese",
  "Breakfast",
];

const Add = ({ url }) => {
  const navigate = useNavigate();
  const { token, admin } = useContext(StoreContext);
  const [image, setImage] = useState(false);
  const [restaurants, setRestaurants] = useState([]);
  const [data, setData] = useState({
    name: "",
    description: "",
    price: "",
    category: "Salad",
    restaurantId: "",
    restaurantName: "The Green Kitchen",
    isVeg: true,
    isTrending: false,
  });

  useEffect(() => {
    if (!admin && !token) {
      toast.error("Please Login First");
      navigate("/");
      return;
    }
    axios
      .get(`${url}/api/restaurant/list`)
      .then((res) => {
        if (res.data?.success && Array.isArray(res.data.data) && res.data.data.length) {
          setRestaurants(res.data.data);
          setData((prev) => ({
            ...prev,
            restaurantId: res.data.data[0]._id,
            restaurantName: res.data.data[0].name,
          }));
        }
      })
      .catch(() => {});
  }, []);

  const onChangeHandler = (event) => {
    const { name, value, type, checked } = event.target;
    setData((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
  };

  const onRestaurantChange = (event) => {
    const selectedId = event.target.value;
    const found = restaurants.find((r) => r._id === selectedId);
    setData((prev) => ({
      ...prev,
      restaurantId: selectedId,
      restaurantName: found?.name || prev.restaurantName,
    }));
  };

  const onSubmitHandler = async (event) => {
    event.preventDefault();
    try {
      const formData = new FormData();
      formData.append("name", data.name);
      formData.append("description", data.description);
      formData.append("price", Number(data.price));
      formData.append("category", data.category);
      formData.append("restaurantId", data.restaurantId);
      formData.append("restaurantName", data.restaurantName);
      formData.append("isVeg", String(data.isVeg));
      formData.append("isTrending", String(data.isTrending));
      formData.append("image", image);

      const response = await axios.post(`${url}/api/food/add`, formData, {
        headers: { token },
      });
      if (response.data.success) {
        setData((prev) => ({
          ...prev,
          name: "",
          description: "",
          price: "",
          category: "Salad",
          isVeg: true,
          isTrending: false,
        }));
        setImage(false);
        toast.success(response.data.message);
      } else {
        toast.error(response.data.message);
      }
    } catch {
      toast.error("Failed to add food item");
    }
  };

  return (
    <div className="add">
      <form onSubmit={onSubmitHandler} className="flex-col">
        <div className="add-img-upload flex-col">
          <p>Upload image</p>
          <label htmlFor="image">
            <img src={image ? URL.createObjectURL(image) : assets.upload_area} alt="" />
          </label>
          <input
            onChange={(e) => setImage(e.target.files[0])}
            type="file"
            id="image"
            hidden
            required
          />
        </div>
        <div className="add-product-name flex-col">
          <p>Product name</p>
          <input
            onChange={onChangeHandler}
            value={data.name}
            type="text"
            name="name"
            placeholder="Type dish name"
            required
          />
        </div>
        <div className="add-product-description flex-col">
          <p>Product description</p>
          <textarea
            onChange={onChangeHandler}
            value={data.description}
            name="description"
            rows="4"
            placeholder="Write dish description"
            required
          />
        </div>
        <div className="add-category-price">
          <div className="add-category flex-col">
            <p>Product category</p>
            <select name="category" required onChange={onChangeHandler} value={data.category}>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
          <div className="add-category flex-col">
            <p>Restaurant</p>
            <select value={data.restaurantId} onChange={onRestaurantChange}>
              {restaurants.length > 0 ? (
                restaurants.map((r) => (
                  <option key={r._id} value={r._id}>
                    {r.name}
                  </option>
                ))
              ) : (
                <option value="">Lazeez Kitchen</option>
              )}
            </select>
          </div>
          <div className="add-price flex-col">
            <p>Product price (₹)</p>
            <input
              onChange={onChangeHandler}
              value={data.price}
              type="Number"
              name="price"
              placeholder="₹199"
              required
            />
          </div>
        </div>
        <div className="add-flags-row">
          <label>
            <input type="checkbox" name="isVeg" checked={data.isVeg} onChange={onChangeHandler} />
            Pure Veg Dish
          </label>
          <label>
            <input
              type="checkbox"
              name="isTrending"
              checked={data.isTrending}
              onChange={onChangeHandler}
            />
            Mark as Trending
          </label>
        </div>
        <button type="submit" className="add-btn">
          ADD DISH
        </button>
      </form>
    </div>
  );
};

export default Add;

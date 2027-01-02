import axios from "axios";
import { createContext, useEffect, useState } from "react";
import { toast } from "react-toastify";
import { food_list as localFoodList } from "../assets/frontend_assets/assets";

const localRupeePrices = [149, 179, 159, 249, 229, 199, 269, 189, 129, 159, 149, 139, 199, 179, 189, 159, 99, 129, 249, 179, 169, 189, 219, 199, 229, 199, 249, 279, 149, 159, 179, 189];
const catalogFoodList = localFoodList.map((item, index) => ({
  ...item,
  price: localRupeePrices[index] || item.price,
}));
const extraFoodItems = [
  ["33", "Avocado Garden Salad", "Salad", 219, 1],
  ["34", "Tandoori Paneer Rolls", "Rolls", 249, 5],
  ["35", "Mango Cream Dessert", "Deserts", 159, 9],
  ["36", "Paneer Tikka Sandwich", "Sandwich", 229, 13],
  ["37", "Red Velvet Slice", "Cake", 189, 17],
  ["38", "Korean Veg Bowl", "Pure Veg", 279, 21],
  ["39", "Pesto Penne Pasta", "Pasta", 259, 26],
  ["40", "Chilli Garlic Noodles", "Noodles", 219, 29],
  ["41", "Mediterranean Salad Bowl", "Salad", 239, 2],
  ["42", "Crispy Veg Rolls", "Rolls", 199, 7],
  ["43", "Chocolate Brownie", "Deserts", 129, 10],
  ["44", "Cheese Corn Sandwich", "Sandwich", 179, 14],
  ["45", "Black Forest Cake", "Cake", 229, 19],
  ["46", "Veg Thai Curry", "Pure Veg", 289, 23],
  ["47", "Arrabbiata Pasta", "Pasta", 239, 27],
  ["48", "Schezwan Hakka Noodles", "Noodles", 229, 31],
  ["49", "Classic Margherita Pizza", "Pizza", 299, 3],
  ["50", "Royal Veg Biryani", "Biryani", 279, 22],
  ["51", "Crispy Veg Burger", "Burger", 199, 15],
  ["52", "Steamed Paneer Momos", "Momos", 189, 6],
  ["53", "Cold Coffee", "Beverages", 149, 11],
  ["54", "North Indian Thali", "North Indian", 319, 20],
  ["55", "Chinese Manchurian Bowl", "Chinese", 249, 28],
  ["56", "Masala Breakfast Platter", "Breakfast", 229, 0],
  ["57", "Chicken Dum Biryani", "Biryani", 349, 4],
  ["58", "Butter Chicken Bowl", "North Indian", 379, 3],
  ["59", "Chicken Zinger Burger", "Burger", 299, 12],
  ["60", "Chicken Steam Momos", "Momos", 259, 7],
  ["61", "Egg Hakka Noodles", "Chinese", 239, 30],
  ["62", "Mango Thick Shake", "Beverages", 179, 9],
  ["63", "Strawberry Milkshake", "Beverages", 189, 10],
  ["64", "Fresh Lime Soda", "Beverages", 99, 11],
  ["65", "Masala Chai", "Beverages", 79, 17],
  ["66", "Watermelon Cooler", "Beverages", 129, 8],
].map(([id, name, category, price, imageIndex]) => ({
  _id: id,
  name,
  category,
  price,
  description: "Freshly prepared with delicious flavours and quality ingredients",
  image: localFoodList[imageIndex].image,
}));
const completeCatalog = [...catalogFoodList, ...extraFoodItems];

export const StoreContext = createContext(null);

const StoreContextProvider = (props) => {
  const [cartItems, setCartItems] = useState({});
  const url = import.meta.env.VITE_API_URL || "https://food-delivery-3-xyce.onrender.com";
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [food_list, setFoodList] = useState(completeCatalog);
  const [appliedCoupon, setAppliedCoupon] = useState(null);

  const addToCart = async (itemId) => {
    if (!token) {
      toast.error("Please login first");
      return;
    }

    setCartItems((prev) => {
      const safePrev = prev && typeof prev === "object" ? prev : {};
      return { ...safePrev, [itemId]: (safePrev[itemId] || 0) + 1 };
    });
    try {
      const response = await axios.post(
        url + "/api/cart/add",
        { itemId },
        { headers: { token } }
      );
      if (response.data?.success) {
        toast.success("item Added to Cart");
      } else {
        toast.error(response.data?.message || "Something went wrong");
      }
    } catch (error) {
      toast.error("Something went wrong");
    }
  };

  const removeFromCart = async (itemId) => {
    setCartItems((prev) => {
      const safePrev = prev && typeof prev === "object" ? prev : {};
      const nextQty = (safePrev[itemId] || 0) - 1;
      if (nextQty <= 0) {
        const { [itemId]: _, ...rest } = safePrev;
        return rest;
      }
      return { ...safePrev, [itemId]: nextQty };
    });
    if (token) {
      try {
        const response = await axios.post(
          url + "/api/cart/remove",
          { itemId },
          { headers: { token } }
        );
        if (response.data?.success) {
          toast.success("item Removed from Cart");
        } else {
          toast.error(response.data?.message || "Something went wrong");
        }
      } catch (error) {
        toast.error("Something went wrong");
      }
    }
  };

  const getTotalCartAmount = () => {
    let totalAmount = 0;
    const safeCart = cartItems && typeof cartItems === "object" ? cartItems : {};
    for (const item in safeCart) {
      if (safeCart[item] > 0) {
        const itemInfo = food_list.find((product) => product._id === item);
        if (itemInfo) {
          totalAmount += itemInfo.price * safeCart[item];
        }
      }
    }
    return totalAmount;
  };

  const fetchFoodList = async () => {
    setFoodList(completeCatalog);
  };

  const loadCardData = async (authToken) => {
    try {
      const response = await axios.post(
        url + "/api/cart/get",
        {},
        { headers: { token: authToken } }
      );
      if (
        response.data?.success &&
        response.data.cartData &&
        typeof response.data.cartData === "object"
      ) {
        setCartItems(response.data.cartData);
      } else {
        setCartItems({});
        if (
          response.data?.message === "User not found" ||
          response.data?.message === "Not Authorized Login Again" ||
          response.data?.message === "Error"
        ) {
          localStorage.removeItem("token");
          setToken("");
        }
      }
    } catch (error) {
      console.error("Failed to load cart data:", error);
      setCartItems({});
    }
  };

  const clearCart = async () => {
    setCartItems({});
    setAppliedCoupon(null);
    if (!token) return;
    try {
      await axios.post(url + "/api/cart/clear", {}, { headers: { token } });
    } catch (error) {
      console.error("Failed to clear cart:", error);
    }
  };

  const getAvailableCoupons = () => {
    const subtotal = getTotalCartAmount();
    if (subtotal < 250) return [];
    const coupons = [{ code: "WELCOME30", label: "₹30 OFF", discount: 30, minimum: 250 }];
    if (subtotal >= 500) {
      coupons.push(
        { code: "FEAST250", label: "₹250 OFF", discount: 250, minimum: 500 },
        { code: "MEGA379", label: "₹379 OFF", discount: 379, minimum: 500 }
      );
    }
    return coupons;
  };

  const applyCoupon = (coupon) => {
    if (getTotalCartAmount() >= coupon.minimum) {
      setAppliedCoupon(coupon);
      toast.success(`${coupon.label} coupon applied`);
    }
  };

  const getCouponDiscount = () => {
    const subtotal = getTotalCartAmount();
    if (!appliedCoupon || subtotal < appliedCoupon.minimum) return 0;
    return Math.min(appliedCoupon.discount, subtotal);
  };

  useEffect(() => {
    async function loadData() {
      fetchFoodList();
      if (token) {
        loadCardData(token);
      } else {
        setCartItems({});
      }
    }
    loadData();
  }, [token]);

  const contextValue = {
    food_list,
    cartItems,
    setCartItems,
    addToCart,
    removeFromCart,
    getTotalCartAmount,
    url,
    token,
    setToken,
    clearCart,
    appliedCoupon,
    getAvailableCoupons,
    applyCoupon,
    getCouponDiscount,
  };
  return (
    <StoreContext.Provider value={contextValue}>
      {props.children}
    </StoreContext.Provider>
  );
};
export default StoreContextProvider;

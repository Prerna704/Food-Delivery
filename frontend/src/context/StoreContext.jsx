import axios from "axios";
import { createContext, useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";
import {
  PROMO_OFFERS,
  completeCatalog,
  defaultRestaurants,
  mergeFoodCatalog,
  mergeRestaurants,
} from "../data/catalog";

export const StoreContext = createContext(null);

const GUEST_CART_KEY = "lazeez_guest_cart";
const LOCAL_PROFILE_KEY = "lazeez_user_profile";

const readStoredJson = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const StoreContextProvider = (props) => {
  const url = import.meta.env.VITE_API_URL || "https://food-delivery-3-xyce.onrender.com";
  const [token, setToken] = useState(() => localStorage.getItem("token") || "");
  const [cartItems, setCartItems] = useState(() =>
    localStorage.getItem("token") ? {} : readStoredJson(GUEST_CART_KEY, {})
  );
  const [restaurants, setRestaurants] = useState(defaultRestaurants);
  const [food_list, setFoodList] = useState(completeCatalog);
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [userProfile, setUserProfile] = useState(() =>
    readStoredJson(LOCAL_PROFILE_KEY, {
      name: "",
      email: "",
      phone: "",
      savedAddresses: [],
    })
  );

  const persistGuestCart = (nextCart) => {
    try {
      localStorage.setItem(GUEST_CART_KEY, JSON.stringify(nextCart));
    } catch {
      // ignore storage quota errors
    }
  };

  const addToCart = async (itemId) => {
    let updatedCart = {};
    setCartItems((prev) => {
      const safePrev = prev && typeof prev === "object" ? prev : {};
      updatedCart = { ...safePrev, [itemId]: (safePrev[itemId] || 0) + 1 };
      if (!token) persistGuestCart(updatedCart);
      return updatedCart;
    });

    if (!token) {
      toast.success("Item added to cart");
      return;
    }

    try {
      const response = await axios.post(
        url + "/api/cart/add",
        { itemId },
        { headers: { token } }
      );
      if (response.data?.success) {
        toast.success("Item added to cart");
      } else {
        toast.error(response.data?.message || "Something went wrong");
      }
    } catch {
      toast.error("Could not sync cart with server");
    }
  };

  const removeFromCart = async (itemId) => {
    setCartItems((prev) => {
      const safePrev = prev && typeof prev === "object" ? prev : {};
      const nextQty = (safePrev[itemId] || 0) - 1;
      let nextCart;
      if (nextQty <= 0) {
        const { [itemId]: _, ...rest } = safePrev;
        nextCart = rest;
      } else {
        nextCart = { ...safePrev, [itemId]: nextQty };
      }
      if (!token) persistGuestCart(nextCart);
      return nextCart;
    });

    if (!token) {
      toast.info("Updated cart");
      return;
    }

    try {
      const response = await axios.post(
        url + "/api/cart/remove",
        { itemId },
        { headers: { token } }
      );
      if (response.data?.success) {
        toast.success("Item removed from cart");
      } else {
        toast.error(response.data?.message || "Something went wrong");
      }
    } catch {
      toast.error("Could not sync cart with server");
    }
  };

  const deleteFromCart = async (itemId) => {
    const qty = cartItems?.[itemId] || 0;
    if (qty <= 0) return;

    setCartItems((prev) => {
      const safePrev = prev && typeof prev === "object" ? prev : {};
      const { [itemId]: _, ...rest } = safePrev;
      if (!token) persistGuestCart(rest);
      return rest;
    });

    if (token) {
      try {
        for (let i = 0; i < qty; i += 1) {
          await axios.post(url + "/api/cart/remove", { itemId }, { headers: { token } });
        }
      } catch {
        // ignore network error; local state already cleared
      }
    }
    toast.info("Removed item from cart");
  };

  const reorderItems = async (orderItems = []) => {
    const nextAdditions = {};
    orderItems.forEach((orderItem) => {
      const match =
        food_list.find((f) => f._id === orderItem.id || f._id === orderItem.productId) ||
        food_list.find(
          (f) => f.name.trim().toLowerCase() === String(orderItem.name || "").trim().toLowerCase()
        );
      if (match) {
        nextAdditions[match._id] = (nextAdditions[match._id] || 0) + Number(orderItem.quantity || 1);
      }
    });

    const entries = Object.entries(nextAdditions);
    if (!entries.length) {
      toast.error("Could not match items from this order in the current menu");
      return false;
    }

    setCartItems((prev) => {
      const safePrev = prev && typeof prev === "object" ? prev : {};
      const merged = { ...safePrev };
      entries.forEach(([id, qty]) => {
        merged[id] = (merged[id] || 0) + qty;
      });
      if (!token) persistGuestCart(merged);
      return merged;
    });

    if (token) {
      try {
        for (const [itemId, qty] of entries) {
          for (let i = 0; i < qty; i += 1) {
            await axios.post(url + "/api/cart/add", { itemId }, { headers: { token } });
          }
        }
      } catch {
        // local state updated; server sync best effort
      }
    }
    toast.success("Order items added to your cart!");
    return true;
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

  const getTotalCartItems = () => {
    const safeCart = cartItems && typeof cartItems === "object" ? cartItems : {};
    return Object.values(safeCart).reduce((sum, qty) => sum + (Number(qty) > 0 ? Number(qty) : 0), 0);
  };

  const fetchCatalog = useCallback(async () => {
    let activeRestaurants = defaultRestaurants;
    try {
      const restRes = await axios.get(`${url}/api/restaurant/list`, { timeout: 6000 });
      if (restRes.data?.success && Array.isArray(restRes.data.data) && restRes.data.data.length) {
        activeRestaurants = mergeRestaurants(restRes.data.data);
        setRestaurants(activeRestaurants);
      }
    } catch {
      setRestaurants(defaultRestaurants);
    }

    try {
      const foodRes = await axios.get(`${url}/api/food/list`, { timeout: 6000 });
      if (foodRes.data?.success && Array.isArray(foodRes.data.data)) {
        setFoodList(mergeFoodCatalog(foodRes.data.data, activeRestaurants));
      } else {
        setFoodList(mergeFoodCatalog([], activeRestaurants));
      }
    } catch {
      setFoodList(mergeFoodCatalog([], activeRestaurants));
    }
  }, [url]);

  const loadCardData = useCallback(
    async (authToken) => {
      try {
        const guestCart = readStoredJson(GUEST_CART_KEY, {});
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
          const mergedCart = { ...response.data.cartData };
          const guestEntries = Object.entries(guestCart || {}).filter(([, q]) => q > 0);
          if (guestEntries.length) {
            for (const [itemId, qty] of guestEntries) {
              mergedCart[itemId] = (mergedCart[itemId] || 0) + qty;
              for (let i = 0; i < qty; i += 1) {
                await axios.post(
                  url + "/api/cart/add",
                  { itemId },
                  { headers: { token: authToken } }
                );
              }
            }
            localStorage.removeItem(GUEST_CART_KEY);
          }
          setCartItems(mergedCart);
        } else {
          setCartItems(guestCart || {});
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
        setCartItems(readStoredJson(GUEST_CART_KEY, {}));
      }
    },
    [url]
  );

  const fetchUserProfile = useCallback(
    async (authToken = token) => {
      if (!authToken) return;
      try {
        const response = await axios.get(`${url}/api/user/profile`, {
          headers: { token: authToken },
        });
        if (response.data?.success && response.data.data) {
          setUserProfile(response.data.data);
          localStorage.setItem(LOCAL_PROFILE_KEY, JSON.stringify(response.data.data));
        }
      } catch {
        // Keep local fallback profile if backend lacks /api/user/profile
      }
    },
    [token, url]
  );

  const updateUserProfile = async (updates) => {
    const merged = { ...userProfile, ...updates };
    setUserProfile(merged);
    localStorage.setItem(LOCAL_PROFILE_KEY, JSON.stringify(merged));

    if (!token) {
      toast.success("Profile saved locally");
      return true;
    }

    try {
      const response = await axios.post(`${url}/api/user/profile`, merged, {
        headers: { token },
      });
      if (response.data?.success && response.data.data) {
        setUserProfile(response.data.data);
        localStorage.setItem(LOCAL_PROFILE_KEY, JSON.stringify(response.data.data));
      }
      toast.success("Profile updated");
      return true;
    } catch {
      toast.success("Profile saved");
      return true;
    }
  };

  const addRestaurantReview = async (restaurantId, rating, comment) => {
    const reviewItem = {
      _id: `rev-${Date.now()}`,
      userName: userProfile?.name || "Lazeez Foodie",
      rating: Number(rating),
      comment: comment.trim(),
      date: Date.now(),
    };

    const applyLocally = () => {
      setRestaurants((prev) =>
        prev.map((rest) => {
          if (rest._id !== restaurantId && rest.slug !== restaurantId) return rest;
          const nextReviews = [reviewItem, ...(rest.reviews || [])];
          const avg =
            nextReviews.reduce((sum, r) => sum + Number(r.rating || 0), 0) /
            Math.max(1, nextReviews.length);
          return {
            ...rest,
            reviews: nextReviews,
            rating: Number(avg.toFixed(1)),
            reviewCount: (rest.reviewCount || 0) + 1,
          };
        })
      );
    };

    if (!token) {
      toast.error("Please sign in to submit a review");
      return false;
    }

    try {
      const response = await axios.post(
        `${url}/api/restaurant/review`,
        { restaurantId, rating, comment, userName: userProfile?.name },
        { headers: { token } }
      );
      if (response.data?.success && response.data.data) {
        setRestaurants((prev) =>
          prev.map((rest) =>
            rest._id === restaurantId || rest.slug === restaurantId
              ? { ...rest, ...response.data.data }
              : rest
          )
        );
      } else {
        applyLocally();
      }
      toast.success("Thanks for your review!");
      return true;
    } catch {
      applyLocally();
      toast.success("Thanks for your review!");
      return true;
    }
  };

  const clearCart = async () => {
    setCartItems({});
    setAppliedCoupon(null);
    localStorage.removeItem(GUEST_CART_KEY);
    if (!token) return;
    try {
      await axios.post(url + "/api/cart/clear", {}, { headers: { token } });
    } catch (error) {
      console.error("Failed to clear cart:", error);
    }
  };

  const getAvailableCoupons = () => {
    const subtotal = getTotalCartAmount();
    return PROMO_OFFERS.filter((coupon) => subtotal >= coupon.minimum);
  };

  const applyCoupon = (coupon) => {
    const subtotal = getTotalCartAmount();
    if (subtotal === 0) {
      setAppliedCoupon(coupon);
      toast.success(`${coupon.code} saved! Add items worth ₹${coupon.minimum} to use it.`);
      return true;
    }
    if (subtotal >= coupon.minimum) {
      setAppliedCoupon(coupon);
      toast.success(`${coupon.label} (${coupon.code}) applied`);
      return true;
    }
    toast.error(`Add ₹${coupon.minimum - subtotal} more to use ${coupon.code}`);
    return false;
  };

  const applyCouponCode = (rawCode) => {
    const code = String(rawCode || "").trim().toUpperCase();
    if (!code) {
      toast.error("Please enter a promo code");
      return false;
    }
    const found = PROMO_OFFERS.find((item) => item.code === code);
    if (!found) {
      toast.error("Invalid promo code");
      return false;
    }
    return applyCoupon(found);
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    toast.info("Coupon removed");
  };

  const getCouponDiscount = () => {
    const subtotal = getTotalCartAmount();
    if (!appliedCoupon || subtotal < appliedCoupon.minimum) return 0;
    return Math.min(appliedCoupon.discount, subtotal);
  };

  useEffect(() => {
    fetchCatalog();
  }, [fetchCatalog]);

  useEffect(() => {
    if (token) {
      loadCardData(token);
      fetchUserProfile(token);
    } else {
      setCartItems(readStoredJson(GUEST_CART_KEY, {}));
    }
  }, [token, loadCardData, fetchUserProfile]);

  const contextValue = {
    food_list,
    restaurants,
    cartItems,
    setCartItems,
    addToCart,
    removeFromCart,
    deleteFromCart,
    reorderItems,
    getTotalCartAmount,
    getTotalCartItems,
    url,
    token,
    setToken,
    clearCart,
    appliedCoupon,
    getAvailableCoupons,
    applyCoupon,
    applyCouponCode,
    removeCoupon,
    getCouponDiscount,
    searchQuery,
    setSearchQuery,
    userProfile,
    setUserProfile,
    fetchUserProfile,
    updateUserProfile,
    addRestaurantReview,
    refreshCatalog: fetchCatalog,
  };

  return (
    <StoreContext.Provider value={contextValue}>
      {props.children}
    </StoreContext.Provider>
  );
};
export default StoreContextProvider;

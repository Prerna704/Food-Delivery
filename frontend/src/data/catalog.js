import { food_list as localFoodList } from "../assets/frontend_assets/assets";

export const PROMO_OFFERS = [
  {
    code: "WELCOME30",
    label: "₹30 OFF",
    title: "Flat ₹30 OFF",
    subtitle: "Valid on orders above ₹250",
    discount: 30,
    minimum: 250,
    tag: "NEW USER",
  },
  {
    code: "LAZEEZ50",
    label: "₹50 OFF",
    title: "Save ₹50 Instantly",
    subtitle: "Valid on orders above ₹350",
    discount: 50,
    minimum: 350,
    tag: "POPULAR",
  },
  {
    code: "FEAST250",
    label: "₹250 OFF",
    title: "Mega Feast ₹250 OFF",
    subtitle: "Valid on orders above ₹500",
    discount: 250,
    minimum: 500,
    tag: "BESTSELLER",
  },
  {
    code: "MEGA379",
    label: "₹379 OFF",
    title: "Super Saver ₹379 OFF",
    subtitle: "Valid on orders above ₹699",
    discount: 379,
    minimum: 699,
    tag: "PARTY DEAL",
  },
];

export const defaultRestaurants = [
  {
    _id: "the-green-kitchen",
    slug: "the-green-kitchen",
    name: "The Green Kitchen",
    cuisines: ["Salad", "Pure Veg", "Breakfast", "Beverages"],
    description:
      "Wholesome farm-fresh bowls, crisp salads, and vibrant pure-veg plates crafted daily.",
    rating: 4.7,
    reviewCount: 342,
    deliveryTime: "25-30 mins",
    distance: "1.9 km",
    priceForTwo: 350,
    location: "Hauz Khas, New Delhi",
    image: localFoodList[1].image,
    offer: "₹30 OFF above ₹250",
    isVegOnly: true,
    isOpen: true,
    featured: true,
    reviews: [
      {
        _id: "rev-1",
        userName: "Aarav Sharma",
        rating: 5,
        comment: "Super fresh ingredients and generous portions. The avocado salad is a must-try!",
        date: Date.now() - 86400000 * 2,
      },
      {
        _id: "rev-2",
        userName: "Meera Nair",
        rating: 4,
        comment: "Clean packaging and arrived hot within 25 minutes.",
        date: Date.now() - 86400000 * 5,
      },
    ],
  },
  {
    _id: "spice-route",
    slug: "spice-route",
    name: "Spice Route",
    cuisines: ["North Indian", "Biryani", "Rolls"],
    description:
      "Slow-cooked dum biryanis, smoky tandoori rolls, and rich North Indian curries.",
    rating: 4.6,
    reviewCount: 518,
    deliveryTime: "30-35 mins",
    distance: "2.8 km",
    priceForTwo: 500,
    location: "Connaught Place, New Delhi",
    image: localFoodList[5].image,
    offer: "₹250 OFF above ₹500",
    isVegOnly: false,
    isOpen: true,
    featured: true,
    reviews: [
      {
        _id: "rev-3",
        userName: "Rohan Verma",
        rating: 5,
        comment: "Best dum biryani in town. The aroma and spice balance are spot on.",
        date: Date.now() - 86400000,
      },
    ],
  },
  {
    _id: "urban-bites",
    slug: "urban-bites",
    name: "Urban Bites",
    cuisines: ["Burger", "Pizza", "Sandwich", "Pasta"],
    description:
      "Hand-tossed pizzas, gourmet burgers, toasted sandwiches, and creamy Italian pastas.",
    rating: 4.5,
    reviewCount: 410,
    deliveryTime: "20-25 mins",
    distance: "1.5 km",
    priceForTwo: 450,
    location: "Saket, New Delhi",
    image: localFoodList[24].image,
    offer: "₹50 OFF above ₹350",
    isVegOnly: false,
    isOpen: true,
    featured: true,
    reviews: [
      {
        _id: "rev-4",
        userName: "Sneha Kapoor",
        rating: 5,
        comment: "Crispy zinger burger and pesto pasta were still piping hot!",
        date: Date.now() - 86400000 * 3,
      },
    ],
  },
  {
    _id: "flavour-junction",
    slug: "flavour-junction",
    name: "Flavour Junction",
    cuisines: ["Chinese", "Momos", "Noodles"],
    description:
      "Wok-tossed noodles, sizzling Manchurian bowls, and steamed street-style momos.",
    rating: 4.4,
    reviewCount: 289,
    deliveryTime: "30-40 mins",
    distance: "3.4 km",
    priceForTwo: 380,
    location: "Lajpat Nagar, New Delhi",
    image: localFoodList[29].image,
    offer: "₹30 OFF above ₹250",
    isVegOnly: false,
    isOpen: true,
    featured: true,
    reviews: [
      {
        _id: "rev-5",
        userName: "Kabir Malhotra",
        rating: 4,
        comment: "Chilli garlic noodles have great wok flavour.",
        date: Date.now() - 86400000 * 4,
      },
    ],
  },
  {
    _id: "lazeez-sweet-house",
    slug: "lazeez-sweet-house",
    name: "Lazeez Sweet House",
    cuisines: ["Deserts", "Cake", "Beverages"],
    description:
      "Artisanal cakes, velvety ice creams, brownies, and refreshing thick shakes.",
    rating: 4.8,
    reviewCount: 625,
    deliveryTime: "20-25 mins",
    distance: "1.2 km",
    priceForTwo: 300,
    location: "Khan Market, New Delhi",
    offer: "₹379 OFF above ₹699",
    isVegOnly: true,
    isOpen: true,
    featured: true,
    reviews: [
      {
        _id: "rev-6",
        userName: "Ananya Joshi",
        rating: 5,
        comment: "Red velvet slice and cold coffee are unbeatable!",
        date: Date.now() - 86400000 * 2,
      },
    ],
  },
];

const CATEGORY_RESTAURANT_MAP = {
  Salad: "the-green-kitchen",
  "Pure Veg": "the-green-kitchen",
  Breakfast: "the-green-kitchen",
  Rolls: "spice-route",
  Biryani: "spice-route",
  "North Indian": "spice-route",
  Sandwich: "urban-bites",
  Pasta: "urban-bites",
  Pizza: "urban-bites",
  Burger: "urban-bites",
  Noodles: "flavour-junction",
  Momos: "flavour-junction",
  Chinese: "flavour-junction",
  Deserts: "lazeez-sweet-house",
  Cake: "lazeez-sweet-house",
  Beverages: "lazeez-sweet-house",
};

const TRENDING_IDS = new Set(["4", "6", "25", "34", "49", "50", "57", "58", "59", "52", "53", "45"]);

export const isVegDish = (item) => {
  if (typeof item?.isVeg === "boolean") return item.isVeg;
  return !/(chicken|mutton|fish|egg|prawn|keema)/i.test(item?.name || "");
};

const assignRestaurantMeta = (item, restaurantsList = defaultRestaurants) => {
  const slug =
    item.restaurantId ||
    CATEGORY_RESTAURANT_MAP[item.category] ||
    "the-green-kitchen";
  const matched =
    restaurantsList.find(
      (rest) =>
        rest._id === slug ||
        rest.slug === slug ||
        rest.name.toLowerCase() === String(item.restaurantName || "").toLowerCase()
    ) || restaurantsList[0];

  return {
    ...item,
    restaurantId: matched._id,
    restaurantSlug: matched.slug || matched._id,
    restaurantName: item.restaurantName || matched.name,
    isVeg: isVegDish(item),
    rating: Number(item.rating || (4.2 + (Number(String(item._id).replace(/\D/g, "") || 3) % 7) * 0.1).toFixed(1)),
    isTrending: Boolean(item.isTrending || TRENDING_IDS.has(String(item._id))),
  };
};

const localRupeePrices = [
  149, 179, 159, 249, 229, 199, 269, 189, 129, 159, 149, 139, 199, 179, 189, 159,
  99, 129, 249, 179, 169, 189, 219, 199, 229, 199, 249, 279, 149, 159, 179, 189,
];

const baseCatalogItems = localFoodList.map((item, index) =>
  assignRestaurantMeta({
    ...item,
    price: localRupeePrices[index] || item.price,
  })
);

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
].map(([id, name, category, price, imageIndex]) =>
  assignRestaurantMeta({
    _id: id,
    name,
    category,
    price,
    description: "Freshly prepared with bold flavours and handpicked quality ingredients",
    image: localFoodList[imageIndex].image,
  })
);

export const completeCatalog = [...baseCatalogItems, ...extraFoodItems];

export const mergeFoodCatalog = (backendFoods = [], restaurantsList = defaultRestaurants) => {
  if (!Array.isArray(backendFoods) || backendFoods.length === 0) {
    return completeCatalog.map((item) => assignRestaurantMeta(item, restaurantsList));
  }
  const merged = [...completeCatalog];
  const byName = new Map(
    merged.map((item, idx) => [item.name.trim().toLowerCase(), idx])
  );

  backendFoods.forEach((remote) => {
    const key = String(remote.name || "").trim().toLowerCase();
    if (!key) return;
    const enriched = assignRestaurantMeta(remote, restaurantsList);
    if (byName.has(key)) {
      const idx = byName.get(key);
      merged[idx] = {
        ...merged[idx],
        price: Number(remote.price) || merged[idx].price,
        description: remote.description || merged[idx].description,
        isTrending: remote.isTrending ?? merged[idx].isTrending,
      };
    } else {
      merged.unshift(enriched);
      byName.set(key, 0);
    }
  });

  return merged.map((item) => assignRestaurantMeta(item, restaurantsList));
};

export const mergeRestaurants = (backendRestaurants = []) => {
  if (!Array.isArray(backendRestaurants) || backendRestaurants.length === 0) {
    return defaultRestaurants;
  }
  const localBySlug = new Map(
    defaultRestaurants.map((rest) => [rest.slug || rest._id, rest])
  );

  return backendRestaurants.map((remote, idx) => {
    const fallback =
      localBySlug.get(remote.slug) ||
      defaultRestaurants.find(
        (r) => r.name.toLowerCase() === String(remote.name || "").toLowerCase()
      ) ||
      defaultRestaurants[idx % defaultRestaurants.length];

    return {
      ...fallback,
      ...remote,
      _id: remote._id || fallback._id,
      slug: remote.slug || fallback.slug,
      image: remote.image ? remote.image : fallback.image,
      cuisines:
        Array.isArray(remote.cuisines) && remote.cuisines.length
          ? remote.cuisines
          : fallback.cuisines,
      reviews:
        Array.isArray(remote.reviews) && remote.reviews.length
          ? remote.reviews
          : fallback.reviews,
    };
  });
};

export const resolveFoodImage = (item, apiUrl) => {
  const nameKey = String(item?.name || "").trim().toLowerCase();
  const localMatch = localFoodList.find(
    (food) => food.name.trim().toLowerCase() === nameKey
  )?.image;
  if (localMatch) return localMatch;

  const img = item?.image;
  if (typeof img === "string") {
    if (img.startsWith("/") || img.startsWith("http") || img.startsWith("data:")) {
      return img;
    }
    if (img) return `${apiUrl}/images/${img}`;
  }
  return img || localFoodList[0].image;
};

export const resolveRestaurantImage = (restaurant, apiUrl) => {
  const img = restaurant?.image;
  if (typeof img === "string") {
    if (img.startsWith("/") || img.startsWith("http") || img.startsWith("data:")) {
      return img;
    }
    if (img) return `${apiUrl}/images/${img}`;
  }
  return localFoodList[0].image;
};

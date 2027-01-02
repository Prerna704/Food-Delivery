import restaurantModel from "../models/restaurantModel.js";
import foodModel from "../models/foodModel.js";
import userModel from "../models/userModel.js";

const DEFAULT_RESTAURANTS = [
  {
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
    offer: "₹30 OFF above ₹250",
    isVegOnly: true,
    isOpen: true,
    featured: true,
    reviews: [
      {
        userName: "Aarav Sharma",
        rating: 5,
        comment: "Super fresh ingredients and generous portions. The avocado salad is a must-try!",
        date: Date.now() - 86400000 * 2,
      },
      {
        userName: "Meera Nair",
        rating: 4,
        comment: "Clean packaging and arrived hot within 25 minutes.",
        date: Date.now() - 86400000 * 5,
      },
    ],
  },
  {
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
    offer: "₹250 OFF above ₹500",
    isVegOnly: false,
    isOpen: true,
    featured: true,
    reviews: [
      {
        userName: "Rohan Verma",
        rating: 5,
        comment: "Best dum biryani in town. The aroma and spice balance are spot on.",
        date: Date.now() - 86400000 * 1,
      },
    ],
  },
  {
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
    offer: "20% OFF on Combos",
    isVegOnly: false,
    isOpen: true,
    featured: true,
    reviews: [
      {
        userName: "Sneha Kapoor",
        rating: 5,
        comment: "Crispy zinger burger and pesto pasta were still piping hot!",
        date: Date.now() - 86400000 * 3,
      },
    ],
  },
  {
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
    offer: "Free Delivery above ₹299",
    isVegOnly: false,
    isOpen: true,
    featured: true,
    reviews: [
      {
        userName: "Kabir Malhotra",
        rating: 4,
        comment: "Chilli garlic noodles have great wok hei flavour.",
        date: Date.now() - 86400000 * 4,
      },
    ],
  },
  {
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
    offer: "₹379 OFF above ₹500",
    isVegOnly: true,
    isOpen: true,
    featured: true,
    reviews: [
      {
        userName: "Ananya Joshi",
        rating: 5,
        comment: "Red velvet slice and cold coffee are unbeatable!",
        date: Date.now() - 86400000 * 2,
      },
    ],
  },
];

const isAdminRequester = async (userId) => {
  if (userId === "admin-env") return true;
  if (!userId) return false;
  const userData = await userModel.findById(userId).select("role");
  return userData?.role === "admin";
};

const ensureSeededRestaurants = async () => {
  const count = await restaurantModel.countDocuments();
  if (count === 0) {
    await restaurantModel.insertMany(DEFAULT_RESTAURANTS);
  }
};

const listRestaurants = async (req, res) => {
  try {
    await ensureSeededRestaurants();
    const { search = "", cuisine = "", minRating = "" } = req.query;
    const query = {};
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { cuisines: { $regex: search, $options: "i" } },
        { location: { $regex: search, $options: "i" } },
      ];
    }
    if (cuisine && cuisine !== "All") {
      query.cuisines = { $regex: cuisine, $options: "i" };
    }
    if (minRating) {
      query.rating = { $gte: Number(minRating) };
    }
    const restaurants = await restaurantModel.find(query).sort({ featured: -1, rating: -1 });
    res.json({ success: true, data: restaurants });
  } catch (error) {
    console.error("List restaurants error:", error);
    res.status(500).json({ success: false, message: "Failed to load restaurants" });
  }
};

const getRestaurantById = async (req, res) => {
  try {
    await ensureSeededRestaurants();
    const { id } = req.params;
    let restaurant = null;
    if (id.match(/^[0-9a-fA-F]{24}$/)) {
      restaurant = await restaurantModel.findById(id);
    }
    if (!restaurant) {
      restaurant = await restaurantModel.findOne({ slug: id });
    }
    if (!restaurant) {
      return res.status(404).json({ success: false, message: "Restaurant not found" });
    }
    const menu = await foodModel.find({
      $or: [
        { restaurantId: String(restaurant._id) },
        { restaurantName: restaurant.name },
      ],
    });
    res.json({ success: true, data: restaurant, menu });
  } catch (error) {
    console.error("Get restaurant error:", error);
    res.status(500).json({ success: false, message: "Failed to load restaurant" });
  }
};

const addRestaurant = async (req, res) => {
  try {
    const isAdmin = await isAdminRequester(req.user?.id || req.body.userId);
    if (!isAdmin) {
      return res.status(403).json({ success: false, message: "You are not admin" });
    }
    const {
      name,
      cuisines,
      description,
      deliveryTime,
      distance,
      priceForTwo,
      location,
      offer,
      isVegOnly,
      isOpen,
      featured,
      rating,
    } = req.body;

    if (!name?.trim()) {
      return res.status(400).json({ success: false, message: "Restaurant name is required" });
    }

    const cuisineList = Array.isArray(cuisines)
      ? cuisines
      : String(cuisines || "North Indian")
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean);

    const slug = `${name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")}-${Date.now().toString().slice(-4)}`;

    const restaurant = new restaurantModel({
      slug,
      name: name.trim(),
      cuisines: cuisineList,
      description: description || "Freshly prepared meals delivered fast to your doorstep.",
      deliveryTime: deliveryTime || "30-35 mins",
      distance: distance || "2.5 km",
      priceForTwo: Number(priceForTwo) || 400,
      location: location || "New Delhi",
      offer: offer || "",
      isVegOnly: isVegOnly === true || isVegOnly === "true",
      isOpen: isOpen !== false && isOpen !== "false",
      featured: featured !== false && featured !== "false",
      rating: Number(rating) || 4.5,
      image: req.file ? req.file.filename : req.body.image || "",
    });

    await restaurant.save();
    res.json({ success: true, message: "Restaurant added", data: restaurant });
  } catch (error) {
    console.error("Add restaurant error:", error);
    res.status(500).json({ success: false, message: "Failed to add restaurant" });
  }
};

const updateRestaurant = async (req, res) => {
  try {
    const isAdmin = await isAdminRequester(req.user?.id || req.body.userId);
    if (!isAdmin) {
      return res.status(403).json({ success: false, message: "You are not admin" });
    }
    const { id, name, cuisines, description, deliveryTime, distance, priceForTwo, location, offer, isVegOnly, isOpen, featured, rating } = req.body;
    const updates = {};
    if (name !== undefined) updates.name = name.trim();
    if (cuisines !== undefined) {
      updates.cuisines = Array.isArray(cuisines)
        ? cuisines
        : String(cuisines)
            .split(",")
            .map((item) => item.trim())
            .filter(Boolean);
    }
    if (description !== undefined) updates.description = description;
    if (deliveryTime !== undefined) updates.deliveryTime = deliveryTime;
    if (distance !== undefined) updates.distance = distance;
    if (priceForTwo !== undefined) updates.priceForTwo = Number(priceForTwo);
    if (location !== undefined) updates.location = location;
    if (offer !== undefined) updates.offer = offer;
    if (isVegOnly !== undefined) updates.isVegOnly = isVegOnly === true || isVegOnly === "true";
    if (isOpen !== undefined) updates.isOpen = isOpen === true || isOpen === "true";
    if (featured !== undefined) updates.featured = featured === true || featured === "true";
    if (rating !== undefined) updates.rating = Number(rating);

    const updated = await restaurantModel.findByIdAndUpdate(id, updates, { new: true });
    if (!updated) {
      return res.status(404).json({ success: false, message: "Restaurant not found" });
    }
    res.json({ success: true, message: "Restaurant updated", data: updated });
  } catch (error) {
    console.error("Update restaurant error:", error);
    res.status(500).json({ success: false, message: "Failed to update restaurant" });
  }
};

const removeRestaurant = async (req, res) => {
  try {
    const isAdmin = await isAdminRequester(req.user?.id || req.body.userId);
    if (!isAdmin) {
      return res.status(403).json({ success: false, message: "You are not admin" });
    }
    await restaurantModel.findByIdAndDelete(req.body.id);
    res.json({ success: true, message: "Restaurant removed" });
  } catch (error) {
    console.error("Remove restaurant error:", error);
    res.status(500).json({ success: false, message: "Failed to remove restaurant" });
  }
};

const addRestaurantReview = async (req, res) => {
  try {
    const { restaurantId, rating, comment } = req.body;
    const userId = req.user?.id || req.body.userId;
    if (!restaurantId || !rating || !comment?.trim()) {
      return res.status(400).json({ success: false, message: "Rating and review comment are required" });
    }

    let restaurant = null;
    if (String(restaurantId).match(/^[0-9a-fA-F]{24}$/)) {
      restaurant = await restaurantModel.findById(restaurantId);
    }
    if (!restaurant) {
      restaurant = await restaurantModel.findOne({ slug: restaurantId });
    }
    if (!restaurant) {
      return res.status(404).json({ success: false, message: "Restaurant not found" });
    }

    const user = userId && userId !== "admin-env"
      ? await userModel.findById(userId).select("name")
      : null;

    const numericRating = Math.min(5, Math.max(1, Number(rating)));
    const newReview = {
      userId: String(userId || ""),
      userName: user?.name || req.body.userName || "Lazeez Foodie",
      rating: numericRating,
      comment: comment.trim(),
      date: Date.now(),
    };

    restaurant.reviews.unshift(newReview);
    const totalReviews = restaurant.reviews.length;
    const avg =
      restaurant.reviews.reduce((sum, item) => sum + Number(item.rating || 0), 0) /
      Math.max(1, totalReviews);
    restaurant.rating = Number(avg.toFixed(1));
    restaurant.reviewCount = (restaurant.reviewCount || 0) + 1;

    await restaurant.save();
    res.json({ success: true, message: "Review submitted", data: restaurant });
  } catch (error) {
    console.error("Add review error:", error);
    res.status(500).json({ success: false, message: "Failed to submit review" });
  }
};

export {
  listRestaurants,
  getRestaurantById,
  addRestaurant,
  updateRestaurant,
  removeRestaurant,
  addRestaurantReview,
};

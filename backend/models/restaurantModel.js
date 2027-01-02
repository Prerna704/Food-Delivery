import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema(
  {
    userId: { type: String, default: "" },
    userName: { type: String, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true },
    date: { type: Number, default: Date.now },
  },
  { _id: true }
);

const restaurantSchema = new mongoose.Schema(
  {
    slug: { type: String, unique: true, sparse: true },
    name: { type: String, required: true },
    cuisines: { type: [String], default: ["North Indian", "Fast Food"] },
    description: { type: String, default: "Freshly prepared meals delivered fast to your doorstep." },
    rating: { type: Number, default: 4.5, min: 0, max: 5 },
    reviewCount: { type: Number, default: 120 },
    deliveryTime: { type: String, default: "30-35 mins" },
    distance: { type: String, default: "2.4 km" },
    priceForTwo: { type: Number, default: 400 },
    location: { type: String, default: "Connaught Place, New Delhi" },
    image: { type: String, default: "" },
    offer: { type: String, default: "" },
    isVegOnly: { type: Boolean, default: false },
    isOpen: { type: Boolean, default: true },
    featured: { type: Boolean, default: true },
    reviews: { type: [reviewSchema], default: [] },
  },
  { timestamps: true }
);

const restaurantModel =
  mongoose.models.restaurant || mongoose.model("restaurant", restaurantSchema);

export default restaurantModel;

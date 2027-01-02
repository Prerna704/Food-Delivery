import mongoose from "mongoose";

const foodSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  price: { type: Number, required: true },
  image: { type: String, required: true },
  category: { type: String, required: true },
  restaurantId: { type: String, default: "" },
  restaurantName: { type: String, default: "Lazeez Kitchen" },
  isVeg: { type: Boolean, default: true },
  rating: { type: Number, default: 4.5 },
  isTrending: { type: Boolean, default: false },
});

const foodModel = mongoose.models.food || mongoose.model("food", foodSchema);

export default foodModel;

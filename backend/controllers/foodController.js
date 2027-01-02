import foodModel from "../models/foodModel.js";
import userModel from "../models/userModel.js";
import fs from "fs";

const isAdminRequester = async (userId) => {
  if (userId === "admin-env") return true;
  if (!userId) return false;
  const userData = await userModel.findById(userId).select("role");
  return userData?.role === "admin";
};

// add food items
const addFood = async (req, res) => {
  let image_filename = req.file ? `${req.file.filename}` : req.body.image || "";
  const food = new foodModel({
    name: req.body.name,
    description: req.body.description,
    price: Number(req.body.price),
    category: req.body.category,
    image: image_filename,
    restaurantId: req.body.restaurantId || "",
    restaurantName: req.body.restaurantName || "Lazeez Kitchen",
    isVeg: req.body.isVeg === undefined ? true : req.body.isVeg === true || req.body.isVeg === "true",
    rating: Number(req.body.rating) || 4.5,
    isTrending: req.body.isTrending === true || req.body.isTrending === "true",
  });
  try {
    const isAdmin = await isAdminRequester(req.user?.id || req.body.userId);
    if (isAdmin) {
      await food.save();
      res.json({ success: true, message: "Food Added", data: food });
    } else {
      res.json({ success: false, message: "You are not admin" });
    }
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Error" });
  }
};

// all foods
const listFood = async (req, res) => {
  try {
    const foods = await foodModel.find({});
    res.json({ success: true, data: foods });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Error" });
  }
};

// update food item
const updateFood = async (req, res) => {
  try {
    const isAdmin = await isAdminRequester(req.user?.id || req.body.userId);
    if (!isAdmin) {
      return res.json({ success: false, message: "You are not admin" });
    }
    const { id, name, description, price, category, restaurantId, restaurantName, isVeg, isTrending, rating } = req.body;
    const updates = {};
    if (name !== undefined) updates.name = name;
    if (description !== undefined) updates.description = description;
    if (price !== undefined) updates.price = Number(price);
    if (category !== undefined) updates.category = category;
    if (restaurantId !== undefined) updates.restaurantId = restaurantId;
    if (restaurantName !== undefined) updates.restaurantName = restaurantName;
    if (isVeg !== undefined) updates.isVeg = isVeg === true || isVeg === "true";
    if (isTrending !== undefined) updates.isTrending = isTrending === true || isTrending === "true";
    if (rating !== undefined) updates.rating = Number(rating);

    const updated = await foodModel.findByIdAndUpdate(id, updates, { new: true });
    if (!updated) {
      return res.json({ success: false, message: "Food item not found" });
    }
    res.json({ success: true, message: "Food Updated", data: updated });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Error" });
  }
};

// remove food item
const removeFood = async (req, res) => {
  try {
    const isAdmin = await isAdminRequester(req.user?.id || req.body.userId);
    if (isAdmin) {
      const food = await foodModel.findById(req.body.id);
      if (food?.image) {
        fs.unlink(`uploads/${food.image}`, () => {});
      }
      await foodModel.findByIdAndDelete(req.body.id);
      res.json({ success: true, message: "Food Removed" });
    } else {
      res.json({ success: false, message: "You are not admin" });
    }
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Error" });
  }
};

export { addFood, listFood, updateFood, removeFood };

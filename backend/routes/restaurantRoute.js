import express from "express";
import authMiddleware from "../middleware/auth.js";
import {
  listRestaurants,
  getRestaurantById,
  addRestaurant,
  updateRestaurant,
  removeRestaurant,
  addRestaurantReview,
} from "../controllers/restaurantController.js";

const restaurantRouter = express.Router();

restaurantRouter.get("/list", listRestaurants);
restaurantRouter.get("/:id", getRestaurantById);
restaurantRouter.post("/review", authMiddleware, addRestaurantReview);
restaurantRouter.post("/add", authMiddleware, addRestaurant);
restaurantRouter.post("/update", authMiddleware, updateRestaurant);
restaurantRouter.post("/remove", authMiddleware, removeRestaurant);

export default restaurantRouter;

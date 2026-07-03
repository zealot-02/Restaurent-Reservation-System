import {
  createRestaurant,
  getAllRestaurants,
  getAdminRestaurant,
  updateRestaurantById,
} from "../services/restaurant.service.js";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

export const addRestaurant = async (req, res, next) => {
  try {
    // Pass user ID as owner
    const restaurant = await createRestaurant(req.body, req.user._id);

    res.status(201).json({
      success: true,
      message: "Restaurant created successfully",
      restaurant,
    });
  } catch (error) {
    next(error);
  }
};

export const fetchRestaurants = async (req, res, next) => {
  try {
    let restaurants;
    const authHeader = req.headers.authorization;
    
    if (authHeader && authHeader.startsWith("Bearer ")) {
      const token = authHeader.split(" ")[1];
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const currentUser = await User.findById(decoded.id);
        if (currentUser && currentUser.role === "admin") {
          const rest = await getAdminRestaurant(currentUser._id);
          restaurants = rest ? [rest] : [];
        } else {
          restaurants = await getAllRestaurants();
        }
      } catch (err) {
        restaurants = await getAllRestaurants();
      }
    } else {
      restaurants = await getAllRestaurants();
    }

    res.status(200).json({
      success: true,
      restaurants,
    });
  } catch (error) {
    next(error);
  }
};

export const editRestaurant = async (req, res, next) => {
  try {
    const restaurant = await updateRestaurantById(req.params.id, req.body);

    res.status(200).json({
      success: true,
      message: "Restaurant details updated successfully",
      restaurant,
    });
  } catch (error) {
    next(error);
  }
};
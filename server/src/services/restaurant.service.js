import Restaurant from "../models/Restaurant.js";
import AppError from "../utils/AppError.js";

export const createRestaurant = async (restaurantData, ownerId) => {
  return await Restaurant.create({
    ...restaurantData,
    owner: ownerId,
  });
};

export const getAllRestaurants = async () => {
  return await Restaurant.find().sort({ createdAt: -1 });
};

export const getAdminRestaurant = async (ownerId) => {
  // Find the restaurant owned by this administrator
  return await Restaurant.findOne({ owner: ownerId });
};

export const updateRestaurantById = async (restaurantId, updateData) => {
  const restaurant = await Restaurant.findByIdAndUpdate(restaurantId, updateData, {
    new: true,
    runValidators: true,
  });

  if (!restaurant) {
    throw new AppError("Restaurant not found", 404);
  }

  return restaurant;
};
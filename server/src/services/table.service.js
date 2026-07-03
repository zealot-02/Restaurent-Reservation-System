import Table from "../models/Table.js";
import Restaurant from "../models/Restaurant.js";
import AppError from "../utils/AppError.js";

export const createTable = async (tableData) => {
  const existingTable = await Table.findOne({
    restaurant: tableData.restaurant,
    tableNumber: tableData.tableNumber,
  });

  if (existingTable) {
    throw new AppError(`Table number ${tableData.tableNumber} already exists in this restaurant`, 400);
  }

  return await Table.create(tableData);
};

export const getTables = async (userId, userRole) => {
  // If administrator, filter tables belonging only to their restaurant
  if (userRole === "admin") {
    const restaurant = await Restaurant.findOne({ owner: userId });
    if (!restaurant) return [];
    return await Table.find({ restaurant: restaurant._id }).populate("restaurant").sort({ tableNumber: 1 });
  }
  
  return await Table.find().populate("restaurant").sort({ tableNumber: 1 });
};

export const deleteTable = async (tableId) => {
  const table = await Table.findByIdAndDelete(tableId);
  if (!table) {
    throw new AppError("Table not found", 404);
  }
  return table;
};
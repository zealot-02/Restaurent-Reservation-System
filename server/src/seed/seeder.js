import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "../models/User.js";
import Restaurant from "../models/Restaurant.js";
import Table from "../models/Table.js";
import Reservation from "../models/Reservation.js";

dotenv.config();

const seedDatabase = async () => {
  try {
    console.log("⏳ Starting Database Seeding...");
    await mongoose.connect(process.env.MONGODB_URI);
    
    console.log("🧹 Clearing existing database records...");
    await User.deleteMany({});
    await Restaurant.deleteMany({});
    await Table.deleteMany({});
    await Reservation.deleteMany({});

    console.log("👤 Seeding Users...");
    const admin = await User.create({
      name: "System Administrator",
      email: "admin@restaurant.com",
      password: "admin123",
      role: "admin",
    });

    await User.create({
      name: "Jane Doe",
      email: "customer@restaurant.com",
      password: "customer123",
      role: "customer",
    });

    console.log("🍽️ Seeding Restaurant...");
    const restaurant = await Restaurant.create({
      name: "The Gourmet Bistro",
      address: "123 Culinary Boulevard, Foodville",
      phone: "+1-555-0199",
      email: "bistro@gourmet.com",
      openingTime: "09:00",
      closingTime: "22:00",
      description: "A delightful dining experience serving modern French-Italian fusion cuisine in a cozy glassmorphic atmosphere.",
      image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80",
      owner: admin._id, // Assign the default administrator as owner!
    });

    console.log("🪑 Seeding Tables...");
    const tablesData = [
      { tableNumber: 1, capacity: 2, restaurant: restaurant._id },
      { tableNumber: 2, capacity: 2, restaurant: restaurant._id },
      { tableNumber: 3, capacity: 4, restaurant: restaurant._id },
      { tableNumber: 4, capacity: 4, restaurant: restaurant._id },
      { tableNumber: 5, capacity: 6, restaurant: restaurant._id },
      { tableNumber: 6, capacity: 8, restaurant: restaurant._id },
    ];

    await Table.insertMany(tablesData);
    console.log("🚀 Database Seeding Completed Successfully!");
    process.exit(0);
  } catch (error) {
    console.error("❌ Seeding failed: ", error.message);
    process.exit(1);
  }
};

seedDatabase();

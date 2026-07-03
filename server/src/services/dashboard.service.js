import Reservation from "../models/Reservation.js";
import Table from "../models/Table.js";
import Restaurant from "../models/Restaurant.js";
import User from "../models/User.js";
import { RESERVATION_STATUS } from "../constants/index.js";

export const fetchAdminStats = async (adminId) => {
  // Find the restaurant owned by this administrator
  const restaurant = await Restaurant.findOne({ owner: adminId });
  if (!restaurant) {
    return {
      summary: {
        totalReservations: 0,
        totalTables: 0,
        totalCustomers: 0,
        totalGuestsServed: 0,
      },
      statusDistribution: {
        Pending: 0,
        Confirmed: 0,
        Cancelled: 0,
        Completed: 0,
      },
      recentReservations: [],
    };
  }

  const restaurantId = restaurant._id;

  // 1. Scoped Core Counts
  const totalReservations = await Reservation.countDocuments({ restaurant: restaurantId });
  const totalTables = await Table.countDocuments({ restaurant: restaurantId });
  
  // Find distinct customer count who booked this restaurant
  const customerIds = await Reservation.distinct("customer", { restaurant: restaurantId });
  const totalCustomers = customerIds.length;

  // 2. Scoped Status Breakdown
  const statusCounts = await Reservation.aggregate([
    {
      $match: { restaurant: restaurantId },
    },
    {
      $group: {
        _id: "$status",
        count: { $sum: 1 },
      },
    },
  ]);

  const statsByStatus = {
    Pending: 0,
    Confirmed: 0,
    Cancelled: 0,
    Completed: 0,
  };
  
  statusCounts.forEach((item) => {
    if (statsByStatus[item._id] !== undefined) {
      statsByStatus[item._id] = item.count;
    }
  });

  // 3. Scoped Total Guests served (Completed bookings)
  const guestAggregation = await Reservation.aggregate([
    {
      $match: { restaurant: restaurantId, status: RESERVATION_STATUS.COMPLETED },
    },
    {
      $group: {
        _id: null,
        totalGuests: { $sum: "$numberOfGuests" },
      },
    },
  ]);

  const totalGuestsServed = guestAggregation.length > 0 ? guestAggregation[0].totalGuests : 0;

  // 4. Scoped Recent reservations
  const recentReservations = await Reservation.find({ restaurant: restaurantId })
    .sort({ createdAt: -1 })
    .limit(5)
    .populate("customer", "name email")
    .populate("table", "tableNumber capacity");

  return {
    summary: {
      totalReservations,
      totalTables,
      totalCustomers,
      totalGuestsServed,
    },
    statusDistribution: statsByStatus,
    recentReservations,
  };
};

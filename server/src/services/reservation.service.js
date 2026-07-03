import Reservation from "../models/Reservation.js";
import Table from "../models/Table.js";
import Restaurant from "../models/Restaurant.js";
import AppError from "../utils/AppError.js";
import mongoose from "mongoose";
import { RESERVATION_DURATION_MS, RESERVATION_STATUS } from "../constants/index.js";

// Helper to convert HH:MM string to minutes since midnight
const timeToMinutes = (timeStr) => {
  const [hours, minutes] = timeStr.split(":").map(Number);
  return hours * 60 + minutes;
};

// Helper to check if a date is in the past
const isPastDate = (date) => {
  return new Date(date).getTime() < Date.now();
};

export const createReservation = async (reservationData, userId) => {
  const { numberOfGuests, reservationDate, restaurant: restaurantId } = reservationData;

  if (!numberOfGuests || numberOfGuests <= 0) {
    throw new AppError("Number of guests must be a positive integer", 400);
  }

  const start = new Date(reservationDate);
  if (isNaN(start.getTime())) {
    throw new AppError("Invalid reservation date/time format", 400);
  }

  if (isPastDate(start)) {
    throw new AppError("Reservation date/time must be in the future", 400);
  }

  const restaurant = await Restaurant.findById(restaurantId);
  if (!restaurant) {
    throw new AppError("Restaurant not found", 404);
  }

  const reqHour = start.getHours();
  const reqMin = start.getMinutes();
  const reqStartMinutes = reqHour * 60 + reqMin;
  const reqEndMinutes = reqStartMinutes + 120;

  const openMinutes = timeToMinutes(restaurant.openingTime || "09:00");
  const closeMinutes = timeToMinutes(restaurant.closingTime || "22:00");

  if (reqStartMinutes < openMinutes || reqEndMinutes > closeMinutes) {
    throw new AppError(
      `Booking timeslot falls outside business hours. The restaurant is open from ${restaurant.openingTime} to ${restaurant.closingTime}, and bookings require a 2-hour stay duration.`,
      400
    );
  }

  const end = new Date(start.getTime() + RESERVATION_DURATION_MS);

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const eligibleTables = await Table.find({
      restaurant: restaurantId,
      capacity: { $gte: numberOfGuests },
    }).session(session);

    if (eligibleTables.length === 0) {
      throw new AppError(
        `No tables available with capacity for ${numberOfGuests} guests in this restaurant`,
        400
      );
    }

    const availableTables = [];

    for (const table of eligibleTables) {
      const conflict = await Reservation.findOne({
        table: table._id,
        status: { $in: [RESERVATION_STATUS.PENDING, RESERVATION_STATUS.CONFIRMED] },
        reservationDate: { $lt: end },
        reservationEndDate: { $gt: start },
      }).session(session);

      if (!conflict) {
        availableTables.push(table);
      }
    }

    if (availableTables.length === 0) {
      throw new AppError("All suitable tables are fully booked for this timeslot. Please select another time.", 409);
    }

    availableTables.sort((a, b) => a.capacity - b.capacity || a.tableNumber - b.tableNumber);
    const bestTable = availableTables[0];

    const reservation = await Reservation.create(
      [
        {
          customer: userId,
          restaurant: restaurantId,
          table: bestTable._id,
          reservationDate: start,
          reservationEndDate: end,
          numberOfGuests,
          status: RESERVATION_STATUS.PENDING,
        },
      ],
      { session }
    );

    await session.commitTransaction();
    session.endSession();

    return await Reservation.findById(reservation[0]._id)
      .populate("customer", "name email")
      .populate("restaurant", "name address phone")
      .populate("table", "tableNumber capacity");
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    throw error;
  }
};

export const getReservations = async (userId, userRole, filterDate = null) => {
  const query = {};

  if (userRole === "customer") {
    query.customer = userId;
  } else if (userRole === "admin") {
    // Audit owned restaurant reservations only
    const restaurant = await Restaurant.findOne({ owner: userId });
    if (!restaurant) return [];
    query.restaurant = restaurant._id;
  }

  if (filterDate) {
    const startOfDay = new Date(filterDate);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(filterDate);
    endOfDay.setHours(23, 59, 59, 999);

    query.reservationDate = { $gte: startOfDay, $lte: endOfDay };
  }

  return await Reservation.find(query)
    .populate("customer", "name email")
    .populate("restaurant", "name address")
    .populate("table", "tableNumber capacity")
    .sort({ reservationDate: 1 });
};

export const cancelReservation = async (reservationId, userId, userRole) => {
  const reservation = await Reservation.findById(reservationId);

  if (!reservation) {
    throw new AppError("Reservation not found", 404);
  }

  if (userRole === "customer" && reservation.customer.toString() !== userId.toString()) {
    throw new AppError("You do not have permission to cancel this reservation", 403);
  }

  // Admin bypasses 2-hour restraint, customer must obey
  if (userRole === "customer") {
    const twoHoursInMs = 2 * 60 * 60 * 1000;
    const timeDifference = new Date(reservation.reservationDate).getTime() - Date.now();

    if (timeDifference < twoHoursInMs) {
      throw new AppError(
        "Reservations can only be cancelled up to 2 hours before the scheduled dining time.",
        400
      );
    }
  }

  reservation.status = RESERVATION_STATUS.CANCELLED;
  await reservation.save();

  return await Reservation.findById(reservation._id)
    .populate("customer", "name email")
    .populate("restaurant", "name address")
    .populate("table", "tableNumber capacity");
};

export const confirmReservation = async (reservationId) => {
  const reservation = await Reservation.findById(reservationId);

  if (!reservation) {
    throw new AppError("Reservation not found", 404);
  }

  if (reservation.status === RESERVATION_STATUS.CANCELLED) {
    throw new AppError("Cannot confirm a cancelled reservation", 400);
  }

  reservation.status = RESERVATION_STATUS.CONFIRMED;
  await reservation.save();

  return await Reservation.findById(reservation._id)
    .populate("customer", "name email")
    .populate("restaurant", "name address")
    .populate("table", "tableNumber capacity");
};

export const completeReservation = async (reservationId) => {
  const reservation = await Reservation.findById(reservationId);

  if (!reservation) {
    throw new AppError("Reservation not found", 404);
  }

  if (reservation.status !== RESERVATION_STATUS.CONFIRMED) {
    throw new AppError("Only confirmed reservations can be marked as completed", 400);
  }

  reservation.status = RESERVATION_STATUS.COMPLETED;
  await reservation.save();

  return await Reservation.findById(reservation._id)
    .populate("customer", "name email")
    .populate("restaurant", "name address")
    .populate("table", "tableNumber capacity");
};
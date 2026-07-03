import {
  createReservation,
  getReservations,
  cancelReservation,
  confirmReservation,
  completeReservation,
} from "../services/reservation.service.js";

export const addReservation = async (req, res, next) => {
  try {
    // Send user ID from token
    const reservation = await createReservation(req.body, req.user._id);

    res.status(201).json({
      success: true,
      message: "Reservation created successfully",
      reservation,
    });
  } catch (error) {
    next(error);
  }
};

export const fetchReservations = async (req, res, next) => {
  try {
    // Admin can filter by Date (?date=2026-07-04)
    const { date } = req.query;
    const reservations = await getReservations(req.user._id, req.user.role, date);

    res.status(200).json({
      success: true,
      reservations,
    });
  } catch (error) {
    next(error);
  }
};

export const cancelReservationById = async (req, res, next) => {
  try {
    const reservation = await cancelReservation(req.params.id, req.user._id, req.user.role);

    res.status(200).json({
      success: true,
      message: "Reservation cancelled successfully",
      reservation,
    });
  } catch (error) {
    next(error);
  }
};

export const confirmReservationById = async (req, res, next) => {
  try {
    const reservation = await confirmReservation(req.params.id);

    res.status(200).json({
      success: true,
      message: "Reservation confirmed successfully",
      reservation,
    });
  } catch (error) {
    next(error);
  }
};

export const completeReservationById = async (req, res, next) => {
  try {
    const reservation = await completeReservation(req.params.id);

    res.status(200).json({
      success: true,
      message: "Reservation completed successfully",
      reservation,
    });
  } catch (error) {
    next(error);
  }
};
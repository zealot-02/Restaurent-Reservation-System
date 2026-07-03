import express from "express";
import authMiddleware from "../middleware/auth.middleware.js";
import authorizeRoles from "../middleware/role.middleware.js";
import { createReservationValidator } from "../validators/reservation.validator.js";
import {
  addReservation,
  fetchReservations,
  cancelReservationById,
  confirmReservationById,
  completeReservationById,
} from "../controllers/reservation.controller.js";

const router = express.Router();

// General authenticated users
router.post("/", authMiddleware, createReservationValidator, addReservation);
router.get("/", authMiddleware, fetchReservations);
router.patch("/:id/cancel", authMiddleware, cancelReservationById);

// Admin-only endpoints
router.patch("/:id/confirm", authMiddleware, authorizeRoles("admin"), confirmReservationById);
router.patch("/:id/complete", authMiddleware, authorizeRoles("admin"), completeReservationById);

export default router;
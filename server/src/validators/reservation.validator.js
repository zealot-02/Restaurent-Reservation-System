import { body } from "express-validator";
import { validateRequest } from "../middleware/validate.middleware.js";

export const createReservationValidator = [
  body("numberOfGuests")
    .notEmpty()
    .withMessage("Number of guests is required")
    .isInt({ min: 1, max: 20 })
    .withMessage("Number of guests must be a positive integer between 1 and 20"),

  body("reservationDate")
    .notEmpty()
    .withMessage("Reservation date/time is required")
    .isISO8601()
    .withMessage("Reservation date must be a valid ISO 8601 date string"),

  body("restaurant")
    .notEmpty()
    .withMessage("Restaurant reference is required")
    .isMongoId()
    .withMessage("Invalid restaurant ID format"),

  validateRequest,
];

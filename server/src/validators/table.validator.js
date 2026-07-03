import { body } from "express-validator";
import { validateRequest } from "../middleware/validate.middleware.js";

export const createTableValidator = [
  body("tableNumber")
    .notEmpty()
    .withMessage("Table number is required")
    .isInt({ min: 1 })
    .withMessage("Table number must be a positive integer"),
    
  body("capacity")
    .notEmpty()
    .withMessage("Table capacity is required")
    .isInt({ min: 1, max: 20 })
    .withMessage("Capacity must be a positive integer between 1 and 20"),
    
  body("restaurant")
    .notEmpty()
    .withMessage("Restaurant reference is required")
    .isMongoId()
    .withMessage("Invalid restaurant ID format"),
    
  validateRequest,
];

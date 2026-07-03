import express from "express";
import authMiddleware from "../middleware/auth.middleware.js";
import authorizeRoles from "../middleware/role.middleware.js";
import {
  addRestaurant,
  fetchRestaurants,
  editRestaurant,
} from "../controllers/restaurant.controller.js";

const router = express.Router();

// Publicly visible restaurant info
router.get("/", fetchRestaurants);

// Admin-only endpoints
router.post(
  "/",
  authMiddleware,
  authorizeRoles("admin"),
  addRestaurant
);

router.put(
  "/:id",
  authMiddleware,
  authorizeRoles("admin"),
  editRestaurant
);

export default router;
import express from "express";
import authMiddleware from "../middleware/auth.middleware.js";
import authorizeRoles from "../middleware/role.middleware.js";
import { addTable, fetchTables, removeTable } from "../controllers/table.controller.js";
import { createTableValidator } from "../validators/table.validator.js";

const router = express.Router();

// Fetching tables is protected for authenticated users
router.get("/", authMiddleware, fetchTables);

// Admin-only endpoints
router.post(
  "/",
  authMiddleware,
  authorizeRoles("admin"),
  createTableValidator,
  addTable
);

router.delete(
  "/:id",
  authMiddleware,
  authorizeRoles("admin"),
  removeTable
);

export default router;
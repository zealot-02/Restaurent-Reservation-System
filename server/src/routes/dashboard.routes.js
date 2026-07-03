import express from "express";
import authMiddleware from "../middleware/auth.middleware.js";
import authorizeRoles from "../middleware/role.middleware.js";
import { getDashboardStats } from "../controllers/dashboard.controller.js";

const router = express.Router();

// Dashboard analytics is restricted to admin users only
router.get("/", authMiddleware, authorizeRoles("admin"), getDashboardStats);

export default router;
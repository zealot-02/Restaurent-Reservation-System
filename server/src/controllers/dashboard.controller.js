import { fetchAdminStats } from "../services/dashboard.service.js";

export const getDashboardStats = async (req, res, next) => {
  try {
    // Pass authenticated admin ID to retrieve owned restaurant statistics
    const stats = await fetchAdminStats(req.user._id);

    res.status(200).json({
      success: true,
      stats,
    });
  } catch (error) {
    next(error);
  }
};
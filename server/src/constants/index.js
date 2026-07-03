export const ROLES = {
  CUSTOMER: "customer",
  ADMIN: "admin",
};

export const RESERVATION_STATUS = {
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  CANCELLED: "Cancelled",
  COMPLETED: "Completed",
};

export const RESERVATION_DURATION_MINUTES = 120; // 2 hours
export const RESERVATION_DURATION_MS = RESERVATION_DURATION_MINUTES * 60 * 1000;

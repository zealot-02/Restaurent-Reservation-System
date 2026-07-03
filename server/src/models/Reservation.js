import mongoose from "mongoose";

const reservationSchema = new mongoose.Schema(
  {
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Customer reference is required"],
    },

    restaurant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Restaurant",
      required: [true, "Restaurant reference is required"],
    },

    table: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Table",
      required: [true, "Table reference is required"],
    },

    reservationDate: {
      type: Date,
      required: [true, "Reservation start date/time is required"],
    },

    reservationEndDate: {
      type: Date,
      required: [true, "Reservation end date/time is required"],
    },

    numberOfGuests: {
      type: Number,
      required: [true, "Number of guests is required"],
      min: [1, "Reservation must be for at least 1 guest"],
    },

    status: {
      type: String,
      enum: ["Pending", "Confirmed", "Cancelled", "Completed"],
      default: "Pending",
    },
  },
  {
    timestamps: true,
  }
);

// Compound index to optimize conflict detection queries in the Reservation Engine
reservationSchema.index({ table: 1, reservationDate: 1, reservationEndDate: 1, status: 1 });
reservationSchema.index({ customer: 1 });

export default mongoose.model("Reservation", reservationSchema);
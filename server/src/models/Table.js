import mongoose from "mongoose";

const tableSchema = new mongoose.Schema(
  {
    restaurant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Restaurant",
      required: [true, "Restaurant reference is required"],
    },

    tableNumber: {
      type: Number,
      required: [true, "Table number is required"],
    },

    capacity: {
      type: Number,
      required: [true, "Capacity is required"],
      min: [1, "Capacity must be at least 1 guest"],
    },

    status: {
      type: String,
      enum: ["available", "reserved", "occupied"],
      default: "available",
    },
  },
  {
    timestamps: true,
  }
);

// Enforce unique table numbers per restaurant
tableSchema.index({ restaurant: 1, tableNumber: 1 }, { unique: true });

export default mongoose.model("Table", tableSchema);
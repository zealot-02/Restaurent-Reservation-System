import User from "../models/User.js";
import jwt from "jsonwebtoken";
import AppError from "../utils/AppError.js";

const generateToken = (userId, role) => {
  return jwt.sign({ id: userId, role }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });
};

export const registerUser = async ({ name, email, password, role }) => {
  const existingUser = await User.findOne({ email: email.toLowerCase() });

  if (existingUser) {
    throw new AppError("Email is already registered", 400);
  }

  // Create user - pre-save hook handles hashing
  const user = await User.create({
    name,
    email: email.toLowerCase(),
    password,
    role: role || "customer",
  });

  // Strip password field from output user object manually (since password field select: false doesn't hide it on create)
  const userResponse = user.toObject();
  delete userResponse.password;

  const token = generateToken(user._id, user.role);

  return {
    token,
    user: userResponse,
  };
};

export const loginUser = async ({ email, password }) => {
  // Explicitly select password field since it is select: false by default
  const user = await User.findOne({ email: email.toLowerCase() }).select("+password");

  if (!user) {
    throw new AppError("Invalid email or password", 401);
  }

  const isMatch = await user.comparePassword(password);

  if (!isMatch) {
    throw new AppError("Invalid email or password", 401);
  }

  const userResponse = user.toObject();
  delete userResponse.password;

  const token = generateToken(user._id, user.role);

  return {
    token,
    user: userResponse,
  };
};
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const asyncHandler = require("../utils/asyncHandler");
const HttpError = require("../utils/HttpError");

const makeToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "1d",
  });

const publicUser = (u) => ({ id: u._id, name: u.name, email: u.email, role: u.role, walletBalance: u.walletBalance });

// SIGNUP
const signup = asyncHandler(async (req, res) => {
  const { name, email, password, role = "customer", inviteCode } = req.body;

  if (!name || !email || !password) throw new HttpError(400, "Name, email and password are required");
  if (String(password).length < 8) throw new HttpError(400, "Password must be at least 8 characters");
  if (!["customer", "provider", "admin"].includes(role)) throw new HttpError(400, "Invalid role");

  // Admin sign-up only with the invite code
  if (role === "admin") {
    if (!process.env.ADMIN_INVITE_CODE || inviteCode !== process.env.ADMIN_INVITE_CODE) {
      throw new HttpError(403, "Valid invite code required for admin sign-up");
    }
  }

  const existingUser = await User.findOne({ email: String(email).toLowerCase() });
  if (existingUser) throw new HttpError(400, "User already exists");

  const hashedPassword = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, password: hashedPassword, role });

  res.status(201).json({ message: "Signup successful", token: makeToken(user), user: publicUser(user) });
});

// LOGIN
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) throw new HttpError(400, "Email and password are required");

  const user = await User.findOne({ email: String(email).toLowerCase() }).select("+password");
  const isMatch = user && (await bcrypt.compare(password, user.password));
  if (!isMatch) throw new HttpError(400, "Invalid email or password");

  res.status(200).json({ message: "Login successful", token: makeToken(user), user: publicUser(user) });
});

// Current user
const me = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) throw new HttpError(404, "User not found");
  res.json({ user: publicUser(user) });
});

module.exports = { signup, login, me };

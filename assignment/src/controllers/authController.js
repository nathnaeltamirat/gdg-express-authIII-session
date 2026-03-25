import jwt from "jsonwebtoken";
import { User } from "../models/User.js";
import { env } from "../config/env.js";

const createToken = (userId) => {
  return jwt.sign({ id: userId }, env.jwt.secret, {
    expiresIn: env.jwt.expiresIn,
  });
};

const sendTokenCookie = (res, token) => {
  res.cookie("token", token, {
    httpOnly: true,
    secure: env.nodeEnv === "production",
    sameSite: "strict",
    maxAge: env.jwt.cookieExpiresIn,
  });
};

export const signup = async (req, res) => {
  const { full_name, email, password } = req.body;

  if (!full_name || !email || !password) {
    return res.status(400).json({ message: "All fields are required" });
  }

  if (password.length < 8) {
    return res.status(400).json({ message: "Password must be at least 8 characters" });
  }

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return res.status(409).json({ message: "Email already in use" });
  }

  const user = await User.create({ full_name, email, password });

  const token = createToken(user._id);
  sendTokenCookie(res, token);

  res.status(201).json({
    message: "User created successfully",
    user: {
      id: user._id,
      full_name: user.full_name,
      email: user.email,
    },
  });
};

export const login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  const user = await User.findOne({ email });
  if (!user || !(await user.comparePassword(password))) {
    return res.status(401).json({ message: "Invalid email or password" });
  }

  const token = createToken(user._id);
  sendTokenCookie(res, token);

  res.status(200).json({
    message: "Logged in successfully",
    user: {
      id: user._id,
      full_name: user.full_name,
      email: user.email,
    },
  });
};

export const logout = (req, res) => {
  res.clearCookie("token");
  res.status(200).json({ message: "Logged out successfully" });
};

export const dashboard = (req, res) => {
  res.status(200).json({
    message: `Welcome, ${req.user.full_name}!`,
    user: {
      id: req.user._id,
      full_name: req.user.full_name,
      email: req.user.email,
    },
  });
};

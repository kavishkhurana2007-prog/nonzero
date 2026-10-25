import { Router } from "express";
import rateLimit from "express-rate-limit";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Admin from "../models/admin.js";
import requireAdmin from "../middleware/auth.js";

const router = Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: "Too many login attempts. Try again later.",
  },
});

const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict",
  path: "/",
  maxAge: 8 * 60 * 60 * 1000,
});

router.post("/login", loginLimiter, async (req, res) => {
  const email =
    typeof req.body.email === "string"
      ? req.body.email.trim().toLowerCase()
      : "";

  const password =
    typeof req.body.password === "string"
      ? req.body.password
      : "";

  if (!email || !password || password.length > 200) {
    return res.status(400).json({
      message: "Valid email and password are required",
    });
  }

  const admin = await Admin.findOne({ email }).select("+passwordHash");

  if (
    !admin ||
    !admin.isActive ||
    !(await bcrypt.compare(password, admin.passwordHash))
  ) {
    return res.status(401).json({
      message: "Invalid email or password",
    });
  }

  const token = jwt.sign(
    { sub: admin._id.toString() },
    process.env.JWT_SECRET,
    { expiresIn: "8h" }
  );

  res.cookie("adminToken", token, cookieOptions());

  return res.json({
    message: "Login successful",
    admin: {
      id: admin._id,
      name: admin.name,
      email: admin.email,
    },
  });
});

router.post("/logout", (req, res) => {
  res.clearCookie("adminToken", cookieOptions());

  return res.json({
    message: "Logged out successfully",
  });
});

router.get("/me", requireAdmin, (req, res) => {
  return res.json({
    admin: {
      id: req.admin._id,
      name: req.admin.name,
      email: req.admin.email,
    },
  });
});

export default router;
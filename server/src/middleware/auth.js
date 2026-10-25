import jwt from "jsonwebtoken";
import Admin from "../models/admin.js";

const requireAdmin = async (req, res, next) => {
  try {
    const token = req.cookies?.adminToken;

    if (!token) {
      return res.status(401).json({
        message: "Authentication required",
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const admin = await Admin.findById(decoded.sub);

    if (!admin || !admin.isActive) {
      return res.status(401).json({
        message: "Invalid or inactive admin account",
      });
    }

    req.admin = admin;
    next();
  } catch {
    return res.status(401).json({
      message: "Invalid or expired session",
    });
  }
};

export default requireAdmin;
import "dotenv/config";

import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import connectDB from "../src/config/db.js";
import Admin from "../src/models/admin.js";

const createAdmin = async () => {
  const name = process.env.ADMIN_NAME?.trim();
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!name || !email || !password) {
    throw new Error(
      "Set ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD before running this script"
    );
  }

  if (password.length < 12) {
    throw new Error("Admin password must be at least 12 characters long");
  }

  await connectDB();

  const existingAdmin = await Admin.findOne({ email });

  if (existingAdmin) {
    throw new Error("An admin with this email already exists");
  }

  const passwordHash = await bcrypt.hash(password, 12);

  await Admin.create({
    name,
    email,
    passwordHash,
  });

  console.log(`Admin account created for ${email}`);
};

try {
  await createAdmin();
} catch (error) {
  console.error("Admin creation failed:", error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
import mongoose from "mongoose";

const applicationSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      unique: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
      unique: true,
    },
    year: {
      type: Number,
      required: true,
      min: 1,
      max: 4,
    },
    linkedinUrl: {
      type: String,
      trim: true,
      default: "",
    },

    status: {
      type: String,
      enum: [
        "submitted",
        "under_review",
        "interview",
        "accepted",
        "rejected",
        "waitlisted",
      ],
      default: "submitted",
    },

  },
  { timestamps: true }
);

const Application = mongoose.model("Application", applicationSchema);

export default Application;

import mongoose from "mongoose";

const analyticsEventSchema = new mongoose.Schema(
  {
    eventType: {
      type: String,
      required: true,
      enum: [
        "page_view",
        "join_click",
        "application_form_start",
        "linkedin_click",
      ],
    },
    page: {
      type: String,
      maxlength: 100,
      default: "/",
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

const AnalyticsEvent = mongoose.model(
  "AnalyticsEvent",
  analyticsEventSchema
);

export default AnalyticsEvent;

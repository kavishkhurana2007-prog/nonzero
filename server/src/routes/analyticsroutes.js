
import express from "express";
import rateLimit from "express-rate-limit";

import AnalyticsEvent from "../models/analyticsevent.js";
import Application from "../models/application.js";
import requireAdmin from "../middleware/auth.js";

const router = express.Router();

const eventLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 120,
  standardHeaders: true,
  legacyHeaders: false,
});

const allowedEvents = [
  "page_view",
  "join_click",
  "application_form_start",
  "linkedin_click",

  
];

router.post("/event", eventLimiter, async (req, res, next) => {
  try {
    const { eventType, page } = req.body;

    if (!allowedEvents.includes(eventType)) {
      return res.status(400).json({
        message: "Invalid analytics event",
      });
    }

    const safePage =
      typeof page === "string" &&
      page.startsWith("/") &&
      !page.startsWith("//")
        ? page.split("?")[0].slice(0, 100)
        : "/";

    await AnalyticsEvent.create({
      eventType,
      page: safePage || "/",
    });

    return res.status(204).end();
  } catch (error) {
    next(error);
  }
});

router.get("/summary", requireAdmin, async (req, res, next) => {
  try {
    const days = Math.min(
      Math.max(Number.parseInt(req.query.days, 10) || 30, 1),
      90
    );

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    startDate.setHours(0, 0, 0, 0);

    const [
      totalApplications,
      recentApplications,
      eventTotals,
      dailyEvents,
      dailyApplications,
    ] = await Promise.all([
      Application.countDocuments({}),
      Application.countDocuments({ createdAt: { $gte: startDate } }),
      AnalyticsEvent.aggregate([
        { $match: { createdAt: { $gte: startDate } } },
        {
          $group: {
            _id: "$eventType",
            count: { $sum: 1 },
          },
        },
      ]),
      AnalyticsEvent.aggregate([
    { $match: { createdAt: { $gte: startDate } } },
    {
        $group: {
        _id: {
            date: {
            $dateToString: {
                format: "%Y-%m-%d",
                date: "$createdAt",
                timezone: "Asia/Kolkata",
            },
            },
            eventType: "$eventType",
        },
        count: { $sum: 1 },
        },
    },
    { $sort: { "_id.date": 1, "_id.eventType": 1 } },
    ]),
      Application.aggregate([
        { $match: { createdAt: { $gte: startDate } } },
        {
          $group: {
            _id: {
              $dateToString: {
                format: "%Y-%m-%d",
                date: "$createdAt",
                timezone: "Asia/Kolkata",
              },
            },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
    ]);

    const events = Object.fromEntries(
      eventTotals.map(({ _id, count }) => [_id, count])
    );

    return res.json({
      periodDays: days,
      totalApplications,
      recentApplications,
      events,
      dailyEvents,
      dailyApplications,
    });
  } catch (error) {
    next(error);
  }
});

export default router;

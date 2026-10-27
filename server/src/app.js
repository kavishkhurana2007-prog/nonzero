import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import analyticsRoutes from "./routes/analyticsroutes.js";
import authRoutes from "./routes/authroutes.js";
import applicationRoutes from "./routes/applicationroutes.js";
import adminRoutes from "./routes/adminroutes.js";
import memberRoutes from "./routes/memberroutes.js";
import errorHandler from "./middleware/errorhandler.js";

const app = express();

app.disable("x-powered-by");

app.use(helmet());

app.use(
  cors({
    origin: (origin, callback) => {
      const allowedOrigin = process.env.CLIENT_ORIGIN;
      callback(null, !origin || origin === allowedOrigin);
    },
    credentials: true,
  })
);

app.use(express.json({ limit: "10kb" }));
app.use((req, res, next) => {
  req.body ??= {};
  next();
});
app.use(cookieParser());

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    message: "!zero API is running",
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/applications", applicationRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/members", memberRoutes);
app.use("/api/analytics", analyticsRoutes);

app.use((req, res) => {
  res.status(404).json({
    message: "API endpoint not found",
  });
});

app.use(errorHandler);

export default app;
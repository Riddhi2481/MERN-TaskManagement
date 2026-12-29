
const cors = require("cors");
const express = require("express");

const authRoutes = require("./routes/authRoutes");
const projectRoutes = require("./routes/projectRoutes");
const taskRoutes = require("./routes/taskRoutes");
const userRoutes = require("./routes/userRoutes");
const commentRoutes = require("./routes/commentRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const attachmentRoutes = require("./routes/attachmentRoutes");
const errorMiddleware = require("./middleware/errorMiddleware");

const app = express();

// CORS configuration: Local + Production
const normalizeOrigin = (origin) =>
  typeof origin === "string"
    ? origin.trim().replace(/\/+$/, "")
    : origin;

const allowedOrigins = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "https://mern-taskmanagement-frontend-h6vqdomil-riddhi2481.vercel.app",
  "https://mern-taskmanagement-frontend.vercel.app",
  process.env.CLIENT_URL,
  process.env.FRONTEND_URL,
]
  .filter(Boolean)
  .map(normalizeOrigin);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(normalizeOrigin(origin))) {
        return callback(null, true);
      }
      return callback(new Error("Not allowed by CORS"));
    },
  })
);

app.use(express.json());

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/users", userRoutes);
app.use("/api", commentRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api", attachmentRoutes);

// Health check
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "TeamFlow API is running",
  });
});

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "TeamFlow API is running",
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

app.use(errorMiddleware);

module.exports = app;

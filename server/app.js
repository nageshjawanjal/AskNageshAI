const express = require("express");
const cors = require("cors");
const helmet = require("helmet");

const env = require("./config/env");
const chatRoutes = require("./routes/chatRoutes");
const resumeRoutes = require("./routes/resumeRoutes");
const applicantProfileRoutes = require("./routes/applicantProfileRoutes");

const app = express();

// ===============================
// Security
// ===============================

app.use(helmet());

// ===============================
// CORS
// ===============================

app.use(
  cors({
    origin: env.allowedOrigins,
  })
);

// ===============================
// Body Parser
// ===============================

app.use(express.json({ limit: "10kb" }));

// ===============================
// Health Check
// ===============================

app.get("/", (req, res) => {
  res.json({
    message: "Ask Nagesh AI Backend is running 🚀",
  });
});

// ===============================
// API Routes
// ===============================

app.use("/api", chatRoutes);
app.use("/api", resumeRoutes);
app.use("/api", applicantProfileRoutes);

module.exports = app;
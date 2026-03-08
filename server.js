const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");
const methodOverride = require("method-override");
require("dotenv").config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(methodOverride("_method"));

// Serve static frontend files
app.use(express.static(path.join(__dirname, "public")));

// MongoDB Connection
let dbConnected = false;
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    dbConnected = true;
    console.log("✅ MongoDB Connected to GridFS");
  } catch (err) {
    console.error("❌ MongoDB connection error:", err.message);
    console.warn("⚠️  Server running WITHOUT database. Start MongoDB to enable file operations.");
  }
};

connectDB();

// DB availability check middleware for API routes
app.use("/api", (req, res, next) => {
  if (!dbConnected || mongoose.connection.readyState !== 1) {
    return res.status(503).json({
      success: false,
      message: "⚠️ Database unavailable. Please ensure MongoDB is running on mongodb://127.0.0.1:27017",
    });
  }
  next();
});

// Routes
const uploadRoutes = require("./routes/upload");
app.use("/api/files", uploadRoutes);

// Serve index.html for root route
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: err.message || "Internal Server Error",
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});

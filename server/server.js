import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";

import connectDatabase from "./config/database.js";
import orderRoutes from "./routes/orders.js";

dotenv.config();

const app = express();

const PORT = Number(process.env.PORT) || 5001;


/* ========================================
   CORS CONFIGURATION
======================================== */

const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:4173",
  "http://127.0.0.1:5173",
  "https://grande-amore.vercel.app",

  ...(process.env.CLIENT_URL || "")
    .split(",")
    .map(url => url.trim())

].filter(Boolean);

app.use(cors({
  origin: allowedOrigins,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));


/* ========================================
   MIDDLEWARE
======================================== */

app.use(express.json({
  limit: "100kb"
}));


/* ========================================
   REQUEST LOGGER
======================================== */

app.use((req, res, next) => {

  console.log(
    `[API] ${req.method} ${req.originalUrl}`
  );

  next();

});


/* ========================================
   MAIN ROUTE
======================================== */

app.get("/", (req, res) => {

  res.json({
    name: "Grande Amore API",
    status: "online",
    database: mongoose.connection.readyState === 1
      ? "connected"
      : "disconnected"
  });

});


/* ========================================
   DATABASE HEALTH CHECK
======================================== */

app.get("/health", (req, res) => {

  const connected =
    mongoose.connection.readyState === 1;

  res.status(connected ? 200 : 503).json({

    status: connected ? "ok" : "unavailable",

    database: connected
      ? "connected"
      : "disconnected"

  });

});


/* ========================================
   ORDER ROUTES
======================================== */

app.use("/api/orders", orderRoutes);


/* ========================================
   404 HANDLER
======================================== */

app.use((req, res) => {

  res.status(404).json({

    message: "API endpoint not found",

    method: req.method,

    path: req.originalUrl

  });

});


/* ========================================
   ERROR HANDLER
======================================== */

app.use((error, req, res, next) => {

  console.error(error);

  if (res.headersSent) {
    return next(error);
  }

  res.status(error.status || 500).json({

    message: error.status === 400
      ? "Invalid request"
      : "Internal server error"

  });

});


/* ========================================
   START SERVER
======================================== */

async function startServer() {

  try {

    await connectDatabase();

    const server = app.listen(
      PORT,
      "0.0.0.0",
      () => {

        console.log("");
        console.log("================================");
        console.log(" GRANDE AMORE BACKEND");
        console.log("================================");
        console.log(`Port: ${PORT}`);
        console.log(`API: http://localhost:${PORT}`);
        console.log(`Health: http://localhost:${PORT}/health`);
        console.log(`Orders: http://localhost:${PORT}/api/orders`);
        console.log("================================");
        console.log("");

      }
    );

    server.on("error", error => {

      if (error.code === "EADDRINUSE") {

        console.error(
          `Port ${PORT} is already in use.`
        );

      } else {

        console.error(error.message);

      }

      process.exit(1);

    });

  } catch (error) {

    console.error(
      "Unable to start backend:",
      error.message
    );

    process.exit(1);

  }

}

startServer();
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");

const { apiRouter } = require("./routes");
const { errorHandler } = require("./middlewares/errorHandler");

const app = express();

app.use(
  cors({
    // Allow requests from any origin (web, mobile, Postman, etc.).
    // Using `origin: true` reflects the request Origin header, which is compatible with credentials.
    origin: true,
    credentials: true,
  })
);

app.use(helmet());
app.use(morgan("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Simple logging middleware - just log incoming requests
app.use((req, res, next) => {
  console.log(`\n📍 INCOMING REQUEST`);
  console.log(`   Method: ${req.method}`);
  console.log(`   URL: ${req.originalUrl}`);
  console.log(`   Path: ${req.path}`);
  console.log(`   IP: ${req.ip}`);
  if (req.body && Object.keys(req.body).length > 0) {
    console.log(`   Body:`, req.body);
  }
  if (req.query && Object.keys(req.query).length > 0) {
    console.log(`   Query:`, req.query);
  }
  if (req.params && Object.keys(req.params).length > 0) {
    console.log(`   Params:`, req.params);
  }
  console.log(`───────────────────────────────────────`);
  next();
});

app.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok", service: "echo-alumni-backend" });
});

app.use("/api", apiRouter);
app.use(errorHandler);

module.exports = { app };

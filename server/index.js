const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");
const fs = require("fs");
require("dotenv").config();

const app = express();

const uploadsDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(uploadsDir));

const tradeRoutes = require("./routes/trades");

const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/tradelog";

mongoose.set("bufferCommands", false);
mongoose
  .connect(MONGO_URI, { serverSelectionTimeoutMS: 2000 })
  .then(() => console.log("MongoDB connected"))
  .catch((err) =>
    console.warn(
      "MongoDB connection offline — running in offline/in-memory mode:",
      err.message,
    ),
  );

app.get("/api/ping", (req, res) => {
  res.json({ message: "pong" });
});

app.use("/api/trades", tradeRoutes);

app.use((err, req, res, next) => {
  if (
    err.name === "MongooseError" ||
    err.name === "MongoNetworkError" ||
    err.message?.includes("buffering timed out") ||
    err.message?.includes("ECONNREFUSED")
  ) {
    console.warn("Database offline or query error — handling gracefully");
    if (req.method === "GET") {
      return res.json([]);
    }
    return res.status(503).json({ error: "Database offline" });
  }
  next(err);
});

const distPath = path.join(__dirname, "..", "client", "dist");
app.use(express.static(distPath));
app.get("*", (req, res) => {
  if (req.path.startsWith("/api/")) {
    return res.status(404).json({ error: "API route not found" });
  }
  if (fs.existsSync(path.join(distPath, "index.html"))) {
    res.sendFile(path.join(distPath, "index.html"));
  } else {
    res
      .status(404)
      .send("Application is building, please refresh in a moment.");
  }
});

app.listen(PORT, () => {
  console.log(`Server listening on ${PORT}`);
});

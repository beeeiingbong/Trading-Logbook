const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");
require("dotenv").config();
const app = express();

app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

const tradeRoutes = require("./routes/trades");

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/tradelog";

mongoose
  .connect(MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.warn("MongoDB connection error", err));

app.get("/api/ping", (req, res) => {
  res.json({ message: "pong" });
});

app.use("/api/trades", tradeRoutes);

if (process.env.NODE_ENV === "production") {
  const path = require("path");
  app.use(express.static(path.join(__dirname, "..", "client", "dist")));
  app.get("*", (req, res) =>
    res.sendFile(path.join(__dirname, "..", "client", "dist", "index.html")),
  );
}

app.listen(PORT, () => console.log(`Server listening on ${PORT}`));

require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");


const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/auth", require("../../sugar_cloud/server/routes/auth"));
app.use("/api/box", require("./routes/box"));
app.use("/api/orders", require("./routes/orders"));
app.get("/", (req, res) => {
  res.json({ message: "Sugar Cloud API is running" });
});

app.use("/api/treats", require("./routes/treats"));

// Error handler: turns errors into clean JSON responses
app.use((err, req, res, next) => {
  if (err.name === "ValidationError") {
    const errors = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ message: "Validation failed", errors });
  }
  if (err.name === "CastError") {
    return res.status(400).json({ message: "Invalid id", errors: ["Invalid id"] });
  }
  console.error(err);
  res.status(500).json({ message: "Server error" });
});

const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => console.error("Database connection failed:", err.message));
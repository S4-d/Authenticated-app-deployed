const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");


const router = express.Router();

const makeToken = (user) =>
  jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" });


// Register
router.post("/register", async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    if (typeof password !== "string" || password.length < 6) {
      return res.status(400).json({
        message: "Validation failed",
        errors: ["Password must be at least 6 characters"],
      });
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, passwordHash });
    res.status(201).json({
      token: makeToken(user),
      user: { id: user._id, name: user.name, email: user.email },
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({
        message: "Validation failed",
        errors: ["That email is already registered"],
      });
    }
    next(err);
  }
});
// Login
router.post("/login", async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: String(email || "").toLowerCase().trim() });
    const ok = user && (await bcrypt.compare(String(password || ""), user.passwordHash));
    if (!ok) {
      return res.status(401).json({
        message: "Invalid email or password",
        errors: ["Invalid email or password"],
      });
    }
    res.json({
      token: makeToken(user),
      user: { id: user._id, name: user.name, email: user.email },
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
const express = require("express");
const Treat = require("../models/Treat");

const router = express.Router();

// menu
router.get("/", async (req, res, next) => {
  try {
    res.json(await Treat.find({ available: true }).sort({ createdAt: 1 }));
  } catch (err) {
    next(err);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const treat = await Treat.findById(req.params.id);
    if (!treat) return res.status(404).json({ message: "Treat not found" });
    res.json(treat);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
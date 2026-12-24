const express = require("express");
const BoxItem = require("../models/BoxItem");
const Treat = require("../models/Treat");
const auth = require("../Middleware/auth");

const router = express.Router();
router.use(auth);

// READ my box
router.get("/", async (req, res, next) => {
  try {
    const items = await BoxItem.find({ owner: req.userId })
      .populate("treat")
      .sort({ createdAt: 1 });
    res.json(items.filter((i) => i.treat));
  } catch (err) {
    next(err);
  }
});

// CREATE: add a menu treat to my box (adds to the quantity if it is already there)
router.post("/", async (req, res, next) => {
  try {
    const { treatId } = req.body;
    const quantity = Number(req.body.quantity ?? 1);

    const treat = await Treat.findById(treatId);
    if (!treat) return res.status(404).json({ message: "Treat not found" });

    let item = await BoxItem.findOne({ owner: req.userId, treat: treat._id });
    if (item) {
      item.quantity += quantity;
    } else {
      item = new BoxItem({ owner: req.userId, treat: treat._id, quantity });
    }
    await item.save();
    await item.populate("treat");
    res.status(201).json(item);
  } catch (err) {
    next(err);
  }
});

// UPDATE: change the quantity of an item in my box
router.put("/:id", async (req, res, next) => {
  try {
    const item = await BoxItem.findOneAndUpdate(
      { _id: req.params.id, owner: req.userId },
      { quantity: Number(req.body.quantity) },
      { returnDocument: "after", runValidators: true }
    ).populate("treat");
    if (!item) return res.status(404).json({ message: "Item not found in your box" });
    res.json(item);
  } catch (err) {
    next(err);
  }
});

// DELETE: remove an item from my box
router.delete("/:id", async (req, res, next) => {
  try {
    const item = await BoxItem.findOneAndDelete({ _id: req.params.id, owner: req.userId });
    if (!item) return res.status(404).json({ message: "Item not found in your box" });
    res.json({ message: "Removed from your box" });
  } catch (err) {
    next(err);
  }
});

module.exports = router;

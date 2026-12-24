const express = require("express");
const Order = require("../models/Order");
const BoxItem = require("../models/BoxItem");
const auth = require("../middleware/auth");

const router = express.Router();
router.use(auth);

// My past orders
router.get("/", async (req, res, next) => {
  try {
    res.json(await Order.find({ owner: req.userId }).sort({ createdAt: -1 }));
  } catch (err) {
    next(err);
  }
});

// Check out: turn my box into an order (no payment)
router.post("/", async (req, res, next) => {
  try {
    const boxItems = (await BoxItem.find({ owner: req.userId }).populate("treat")).filter(
      (i) => i.treat
    );
    if (boxItems.length === 0) {
      return res.status(400).json({ message: "Your box is empty", errors: ["Your box is empty"] });
    }

    const items = boxItems.map((i) => ({
      treat: i.treat._id,
      name: i.treat.name,
      price: i.treat.price,
      quantity: i.quantity,
    }));
    const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

    const order = await Order.create({
      owner: req.userId,
      items,
      total,
      address: req.body.address,
      note: req.body.note,
    });

    await BoxItem.deleteMany({ owner: req.userId });
    res.status(201).json(order);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
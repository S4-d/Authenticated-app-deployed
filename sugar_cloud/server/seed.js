require("dotenv").config();
const mongoose = require("mongoose");
const Treat = require("./models/Treat");
const BoxItem = require("./models/BoxItem");

const treats = [
  { name: "Macarons", description: "Strawberry flavored crisp shells filled with vanilla bean buttercream.", price: 99, emoji: "🍬" },
  { name: "Donuts", description: "Fluffy donuts dipped in pastel strawberry glaze and rainbow sprinkles.", price: 99, emoji: "🍩" },
  { name: "Berry Milk", description: "Freshly crushed strawberries swirled into creamy oat milk.", price: 99, emoji: "🥛" },
  { name: "Cookies", description: "Freshly baked Choco chip cookie.", price: 99, emoji: "🍪" },
  { name: "Mochi", description: "Soft, sweet, chewy strawberry mochi.", price: 99, emoji: "🍡" },
];

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  await BoxItem.deleteMany();
  await Treat.deleteMany();
  await Treat.insertMany(treats);
  console.log("Menu seeded");
  process.exit();
}

seed();
const dns = require("dns");

dns.setServers(["8.8.8.8", "8.8.4.4"]);

const mongoose = require("mongoose");

require("dotenv").config();

const connectDB = require("./config/db");
const Pizza = require("./models/Pizza");

const pizzas = [
  {
    name: "Margherita Classic",
    description: "Classic pizza with fresh mozzarella, tomato sauce and basil.",
    price: 199,
    category: "veg",
    image: "https://images.unsplash.com/photo-1579751626657-72bc17010498?w=800",
    isAvailable: true,
  },
  {
    name: "Farmhouse Delight",
    description: "Loaded with capsicum, onion, tomato and mushrooms.",
    price: 299,
    category: "veg",
    image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800",
    isAvailable: true,
  },
  {
    name: "Cheese Burst",
    description: "A delicious pizza filled with extra melted cheese.",
    price: 349,
    category: "veg",
    image: "https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?w=800",
    isAvailable: true,
  },
  {
    name: "Paneer Tikka Pizza",
    description: "Indian-style paneer tikka with onions and spicy sauce.",
    price: 329,
    category: "veg",
    image: "https://images.unsplash.com/photo-1593560708920-61dd98c46a4e?w=800",
    isAvailable: true,
  },
  {
    name: "Chicken Tikka Pizza",
    description: "Juicy chicken tikka with onions and delicious cheese.",
    price: 399,
    category: "non-veg",
    image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800",
    isAvailable: true,
  },
  {
    name: "Pepperoni Pizza",
    description: "Classic pepperoni pizza topped with mozzarella cheese.",
    price: 429,
    category: "non-veg",
    image: "https://images.unsplash.com/photo-1628840042765-356cda07504e?w=800",
    isAvailable: true,
  },
];

const seedPizzas = async () => {
  try {
    await connectDB();

    const operations = pizzas.map((pizza) => ({
      updateOne: {
        filter: { name: pizza.name },
        update: { $setOnInsert: pizza },
        upsert: true,
      },
    }));

    await Pizza.bulkWrite(operations);

    console.log("Pizza sample data added successfully.");
    process.exit(0);
  } catch (error) {
    console.error("Pizza seeding failed:", error.message);
    process.exit(1);
  }
};

seedPizzas();

const dns = require("dns");

dns.setServers(["8.8.8.8", "8.8.4.4"]);

require("dotenv").config();

const connectDB = require("./config/db");
const Ingredient = require("./models/Ingredient");

const ingredients = [
  // Pizza bases
  { name: "Thin Crust", category: "base", price: 80, stockQuantity: 50 },
  { name: "Classic Crust", category: "base", price: 100, stockQuantity: 50 },
  { name: "Cheese Burst Crust", category: "base", price: 150, stockQuantity: 40 },
  { name: "Whole Wheat Crust", category: "base", price: 120, stockQuantity: 40 },
  { name: "Pan Crust", category: "base", price: 110, stockQuantity: 40 },

  // Sauces
  { name: "Classic Tomato Sauce", category: "sauce", price: 20, stockQuantity: 60 },
  { name: "Peri Peri Sauce", category: "sauce", price: 30, stockQuantity: 50 },
  { name: "Barbecue Sauce", category: "sauce", price: 35, stockQuantity: 50 },
  { name: "Pesto Sauce", category: "sauce", price: 40, stockQuantity: 35 },
  { name: "Spicy Schezwan Sauce", category: "sauce", price: 30, stockQuantity: 45 },

  // Cheese
  { name: "Mozzarella Cheese", category: "cheese", price: 60, stockQuantity: 50 },
  { name: "Cheddar Cheese", category: "cheese", price: 70, stockQuantity: 40 },
  { name: "Extra Cheese", category: "cheese", price: 90, stockQuantity: 35 },

  // Vegetables
  { name: "Onion", category: "vegetable", price: 15, stockQuantity: 60 },
  { name: "Capsicum", category: "vegetable", price: 20, stockQuantity: 60 },
  { name: "Tomato", category: "vegetable", price: 15, stockQuantity: 50 },
  { name: "Sweet Corn", category: "vegetable", price: 25, stockQuantity: 45 },
  { name: "Mushroom", category: "vegetable", price: 30, stockQuantity: 40 },
  { name: "Olives", category: "vegetable", price: 35, stockQuantity: 35 },
  { name: "Jalapenos", category: "vegetable", price: 30, stockQuantity: 35 },
];

const seedIngredients = async () => {
  try {
    await connectDB();

    const operations = ingredients.map((ingredient) => ({
      updateOne: {
        filter: {
          name: ingredient.name,
          category: ingredient.category,
        },
        update: { $setOnInsert: ingredient },
        upsert: true,
      },
    }));

    await Ingredient.bulkWrite(operations);

    console.log("Sample ingredients added successfully.");
    process.exit(0);
  } catch (error) {
    console.error("Ingredient seeding failed:", error.message);
    process.exit(1);
  }
};

seedIngredients();

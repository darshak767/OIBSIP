const mongoose = require("mongoose");
const Ingredient = require("../models/Ingredient");
const Order = require("../models/Order");

const VALID_CATEGORIES = ["base", "sauce", "cheese", "vegetable"];

// Get all available ingredients, grouped by category.
const getIngredients = async (req, res) => {
  try {
    const ingredients = await Ingredient.find({
      stockQuantity: { $gt: 0 },
    }).sort({ category: 1, name: 1 });

    const groupedIngredients = {
      base: [],
      sauce: [],
      cheese: [],
      vegetable: [],
    };

    ingredients.forEach((ingredient) => {
      groupedIngredients[ingredient.category].push(ingredient);
    });

    res.status(200).json(groupedIngredients);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch ingredients.",
    });
  }
};

// ADMIN: Get all ingredients (including out-of-stock).
const getAdminIngredients = async (req, res) => {
  try {
    const ingredients = await Ingredient.find().sort({ category: 1, name: 1 });
    res.status(200).json(ingredients);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch ingredients." });
  }
};

// ADMIN: Create an ingredient.
const createIngredient = async (req, res) => {
  try {
    const name = req.body.name?.trim();
    const category = req.body.category;
    const price = Number(req.body.price);
    const stockQuantity = Number(req.body.stockQuantity);
    const lowStockThreshold =
      req.body.lowStockThreshold !== undefined
        ? Number(req.body.lowStockThreshold)
        : 10;

    if (!name || !category || req.body.price === undefined || req.body.stockQuantity === undefined) {
      return res.status(400).json({ message: "Please provide all required ingredient fields." });
    }

    if (!VALID_CATEGORIES.includes(category)) {
      return res.status(400).json({ message: "Invalid ingredient category." });
    }

    if (!Number.isFinite(price) || price < 0) {
      return res.status(400).json({ message: "Price must be a non-negative number." });
    }

    if (!Number.isInteger(stockQuantity) || stockQuantity < 0) {
      return res.status(400).json({ message: "Stock quantity must be a non-negative whole number." });
    }

    if (!Number.isInteger(lowStockThreshold) || lowStockThreshold < 0) {
      return res.status(400).json({ message: "Low-stock threshold must be a non-negative whole number." });
    }

    const existing = await Ingredient.findOne({
      name: { $regex: `^${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i" },
      category,
    });

    if (existing) {
      return res.status(400).json({ message: "Ingredient already exists in this category." });
    }

    const ingredient = await Ingredient.create({
      name,
      category,
      price,
      stockQuantity,
      lowStockThreshold,
    });

    res.status(201).json({
      message: "Ingredient created successfully.",
      ingredient,
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// ADMIN: Update ingredient price, stock, threshold, name, or category.
const updateIngredient = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid ingredient ID." });
    }

    const updates = {};

    if (req.body.name !== undefined) {
      const name = String(req.body.name).trim();
      if (!name) {
        return res.status(400).json({ message: "Ingredient name cannot be empty." });
      }
      updates.name = name;
    }

    if (req.body.category !== undefined) {
      if (!VALID_CATEGORIES.includes(req.body.category)) {
        return res.status(400).json({ message: "Invalid ingredient category." });
      }
      updates.category = req.body.category;
    }

    if (req.body.price !== undefined) {
      const price = Number(req.body.price);
      if (!Number.isFinite(price) || price < 0) {
        return res.status(400).json({ message: "Price must be a non-negative number." });
      }
      updates.price = price;
    }

    if (req.body.stockQuantity !== undefined) {
      const stockQuantity = Number(req.body.stockQuantity);
      if (!Number.isInteger(stockQuantity) || stockQuantity < 0) {
        return res.status(400).json({ message: "Stock quantity must be a non-negative whole number." });
      }
      updates.stockQuantity = stockQuantity;
    }

    if (req.body.lowStockThreshold !== undefined) {
      const lowStockThreshold = Number(req.body.lowStockThreshold);
      if (!Number.isInteger(lowStockThreshold) || lowStockThreshold < 0) {
        return res.status(400).json({ message: "Low-stock threshold must be a non-negative whole number." });
      }
      updates.lowStockThreshold = lowStockThreshold;
    }

    const ingredient = await Ingredient.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    );

    if (!ingredient) {
      return res.status(404).json({ message: "Ingredient not found." });
    }

    res.status(200).json({
      message: "Ingredient updated successfully.",
      ingredient,
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// ADMIN: Delete ingredient only if not referenced by existing orders.
const deleteIngredient = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid ingredient ID." });
    }

    const id = req.params.id;
    const referencedOrder = await Order.findOne({
      $or: [
        { "items.customPizza.base": id },
        { "items.customPizza.sauce": id },
        { "items.customPizza.cheese": id },
        { "items.customPizza.vegetables": id },
      ],
    }).select("_id");

    if (referencedOrder) {
      return res.status(400).json({
        message:
          "Cannot delete ingredient referenced by existing orders. Set stock quantity to 0 instead.",
      });
    }

    const ingredient = await Ingredient.findByIdAndDelete(id);

    if (!ingredient) {
      return res.status(404).json({ message: "Ingredient not found." });
    }

    res.status(200).json({ message: "Ingredient deleted successfully." });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete ingredient." });
  }
};

module.exports = {
  getIngredients,
  getAdminIngredients,
  createIngredient,
  updateIngredient,
  deleteIngredient,
};

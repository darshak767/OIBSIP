
const mongoose = require("mongoose");
const Pizza = require("../models/Pizza");

// GET all available pizzas with optional search and category filters.
const getPizzas = async (req, res) => {
  try {
    const { search, category } = req.query;

    const filter = { isAvailable: true };

    if (category && ["veg", "non-veg"].includes(category)) {
      filter.category = category;
    }

    if (search) {
      filter.name = { $regex: search, $options: "i" };
    }

    const pizzas = await Pizza.find(filter).sort({ createdAt: -1 });

    res.status(200).json(pizzas);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch pizzas." });
  }
};

// GET one pizza by ID.
const getPizzaById = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid pizza ID." });
    }

    const pizza = await Pizza.findOne({
      _id: req.params.id,
      isAvailable: true,
    });

    if (!pizza) {
      return res.status(404).json({ message: "Pizza not found." });
    }

    res.status(200).json(pizza);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch pizza." });
  }
};

// ADMIN: Get all pizzas (including unavailable) with optional filters.
const getAdminPizzas = async (req, res) => {
  try {
    const { search, category } = req.query;
    const filter = {};

    if (category && ["veg", "non-veg"].includes(category)) {
      filter.category = category;
    }

    if (search && search.trim()) {
      filter.name = { $regex: search.trim(), $options: "i" };
    }

    const pizzas = await Pizza.find(filter).sort({ createdAt: -1 });
    res.status(200).json(pizzas);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch pizzas." });
  }
};

// ADMIN: Add a new pizza.
const createPizza = async (req, res) => {
  try {
    const name = req.body.name?.trim();
    const description = req.body.description?.trim();
    const price = Number(req.body.price);
    const { category, image, isAvailable } = req.body;

    if (!name || !description || req.body.price === undefined || !category) {
      return res.status(400).json({ message: "Please provide all required fields." });
    }

    if (!Number.isFinite(price) || price < 0) {
      return res.status(400).json({ message: "Price must be a valid non-negative number." });
    }

    if (!["veg", "non-veg"].includes(category)) {
      return res.status(400).json({ message: "Invalid pizza category." });
    }

    const pizza = await Pizza.create({
      name,
      description,
      price,
      category,
      image: image ? String(image).trim() : "",
      isAvailable: isAvailable !== undefined ? Boolean(isAvailable) : true,
    });

    res.status(201).json({
      message: "Pizza created successfully.",
      pizza,
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// ADMIN: Update a pizza.
const updatePizza = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid pizza ID." });
    }

    const allowedFields = ["name", "description", "price", "category", "image", "isAvailable"];
    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (updates.name !== undefined) {
      updates.name = String(updates.name).trim();
      if (!updates.name) {
        return res.status(400).json({ message: "Pizza name cannot be empty." });
      }
    }

    if (updates.description !== undefined) {
      updates.description = String(updates.description).trim();
      if (!updates.description) {
        return res.status(400).json({ message: "Pizza description cannot be empty." });
      }
    }

    if (updates.price !== undefined) {
      const parsedPrice = Number(updates.price);
      if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
        return res.status(400).json({ message: "Price must be a valid non-negative number." });
      }
      updates.price = parsedPrice;
    }

    if (updates.category !== undefined && !["veg", "non-veg"].includes(updates.category)) {
      return res.status(400).json({ message: "Invalid pizza category." });
    }

    const pizza = await Pizza.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    );

    if (!pizza) {
      return res.status(404).json({ message: "Pizza not found." });
    }

    res.status(200).json({
      message: "Pizza updated successfully.",
      pizza,
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// ADMIN: Delete a pizza.
const deletePizza = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid pizza ID." });
    }

    const pizza = await Pizza.findByIdAndDelete(req.params.id);

    if (!pizza) {
      return res.status(404).json({ message: "Pizza not found." });
    }

    res.status(200).json({ message: "Pizza deleted successfully." });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete pizza." });
  }
};

module.exports = {
  getPizzas,
  getPizzaById,
  getAdminPizzas,
  createPizza,
  updatePizza,
  deletePizza,
};

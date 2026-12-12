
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
    const pizza = await Pizza.findOne({
      _id: req.params.id,
      isAvailable: true,
    });

    if (!pizza) {
      return res.status(404).json({ message: "Pizza not found." });
    }

    res.status(200).json(pizza);
  } catch (error) {
    res.status(400).json({ message: "Invalid pizza ID." });
  }
};

// ADMIN: Add a new pizza.
const createPizza = async (req, res) => {
  try {
    const { name, description, price, category, image } = req.body;

    if (!name || !description || price === undefined || !category) {
      return res.status(400).json({ message: "Please provide all required fields." });
    }

    if (!["veg", "non-veg"].includes(category)) {
      return res.status(400).json({ message: "Invalid pizza category." });
    }

    const pizza = await Pizza.create({
      name,
      description,
      price,
      category,
      image,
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
    const allowedFields = ["name", "description", "price", "category", "image", "isAvailable"];
    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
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
    const pizza = await Pizza.findByIdAndDelete(req.params.id);

    if (!pizza) {
      return res.status(404).json({ message: "Pizza not found." });
    }

    res.status(200).json({ message: "Pizza deleted successfully." });
  } catch (error) {
    res.status(400).json({ message: "Invalid pizza ID." });
  }
};

module.exports = {
  getPizzas,
  getPizzaById,
  createPizza,
  updatePizza,
  deletePizza,
};

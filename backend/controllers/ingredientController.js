
const Ingredient = require("../models/Ingredient");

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

module.exports = { getIngredients };

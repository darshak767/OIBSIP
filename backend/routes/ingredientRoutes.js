
const express = require("express");

const {
  getIngredients,
} = require("../controllers/ingredientController");

const router = express.Router();

// Public route: Get all available ingredients.
router.get("/", getIngredients);

module.exports = router;

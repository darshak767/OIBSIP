const express = require("express");
const { protect, adminOnly } = require("../middleware/authMiddleware");
const {
  getAdminPizzas,
  createPizza,
  updatePizza,
  deletePizza,
} = require("../controllers/pizzaController");
const {
  getAdminIngredients,
  createIngredient,
  updateIngredient,
  deleteIngredient,
} = require("../controllers/ingredientController");
const {
  getDashboardStats,
  getAllOrders,
  getAdminOrderById,
  updateOrderStatus,
  getCustomers,
  getCustomerById,
} = require("../controllers/adminController");

const router = express.Router();

// Every admin route requires a valid JWT and admin role.
router.use(protect, adminOnly);

// Dashboard
router.get("/dashboard", getDashboardStats);

// Pizza Management
router.get("/pizzas", getAdminPizzas);
router.post("/pizzas", createPizza);
router.put("/pizzas/:id", updatePizza);
router.delete("/pizzas/:id", deletePizza);

// Inventory / Ingredient Management
router.get("/ingredients", getAdminIngredients);
router.post("/ingredients", createIngredient);
router.put("/ingredients/:id", updateIngredient);
router.delete("/ingredients/:id", deleteIngredient);

// Order Management
router.get("/orders", getAllOrders);
router.get("/orders/:id", getAdminOrderById);
router.put("/orders/:id/status", updateOrderStatus);

// Customer Management
router.get("/customers", getCustomers);
router.get("/customers/:id", getCustomerById);

module.exports = router;

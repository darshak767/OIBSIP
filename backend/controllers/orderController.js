
const mongoose = require("mongoose");
const Order = require("../models/Order");
const Pizza = require("../models/Pizza");
const Ingredient = require("../models/Ingredient");

const createOrder = async (req, res) => {
  try {
    const { items, deliveryAddress } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: "Your cart is empty." });
    }

    if (!deliveryAddress || deliveryAddress.trim().length < 10) {
      return res.status(400).json({
        message: "Please enter a complete delivery address (at least 10 characters).",
      });
    }

    const orderItems = [];
    let totalAmount = 0;

    for (const item of items) {
      const quantity = Number(item.quantity);

      if (!Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
        return res.status(400).json({ message: "Invalid item quantity." });
      }

      // Regular pizza
      if (item.pizzaId) {
        if (!mongoose.isValidObjectId(item.pizzaId)) {
          return res.status(400).json({ message: "Invalid pizza ID." });
        }

        const pizza = await Pizza.findOne({
          _id: item.pizzaId,
          isAvailable: true,
        });

        if (!pizza) {
          return res.status(400).json({
            message: "A selected pizza is unavailable.",
          });
        }

        const unitPrice = pizza.price;

        orderItems.push({
          pizza: pizza._id,
          quantity,
          unitPrice,
        });

        totalAmount += unitPrice * quantity;
        continue;
      }

      // Custom pizza
      if (item.customPizza) {
        const { base, sauce, cheese, vegetables = [] } = item.customPizza;

        if (!base || !sauce || !cheese || !Array.isArray(vegetables)) {
          return res.status(400).json({
            message: "Custom pizza must include a base, sauce and cheese.",
          });
        }

        if (vegetables.length > 10) {
          return res.status(400).json({
            message: "Too many vegetable selections.",
          });
        }

        const ingredientIds = [base, sauce, cheese, ...vegetables];

        if (
          !ingredientIds.every((id) => mongoose.isValidObjectId(id)) ||
          new Set(ingredientIds).size !== ingredientIds.length
        ) {
          return res.status(400).json({
            message: "Invalid or duplicate ingredient selection.",
          });
        }

        const ingredients = await Ingredient.find({
          _id: { $in: ingredientIds },
          stockQuantity: { $gt: 0 },
        });

        if (ingredients.length !== ingredientIds.length) {
          return res.status(400).json({
            message: "A selected ingredient is unavailable.",
          });
        }

        const ingredientMap = new Map(
          ingredients.map((ingredient) => [
            ingredient._id.toString(),
            ingredient,
          ])
        );

        const selectedBase = ingredientMap.get(base);
        const selectedSauce = ingredientMap.get(sauce);
        const selectedCheese = ingredientMap.get(cheese);
        const selectedVegetables = vegetables.map((id) =>
          ingredientMap.get(id)
        );

        if (
          selectedBase.category !== "base" ||
          selectedSauce.category !== "sauce" ||
          selectedCheese.category !== "cheese" ||
          selectedVegetables.some((ingredient) =>
            ingredient.category !== "vegetable"
          )
        ) {
          return res.status(400).json({
            message: "Invalid custom pizza ingredient categories.",
          });
        }

        const unitPrice = ingredients.reduce(
          (sum, ingredient) => sum + ingredient.price,
          0
        );

        orderItems.push({
          customPizza: {
            base: selectedBase._id,
            sauce: selectedSauce._id,
            cheese: selectedCheese._id,
            vegetables: selectedVegetables.map(
              (ingredient) => ingredient._id
            ),
          },
          quantity,
          unitPrice,
        });

        totalAmount += unitPrice * quantity;
        continue;
      }

      return res.status(400).json({ message: "Invalid cart item." });
    }

    const order = await Order.create({
      user: req.user._id,
      items: orderItems,
      totalAmount,
      deliveryAddress: deliveryAddress.trim(),
      paymentStatus: "pending",
      orderStatus: "placed",
    });

    res.status(201).json({
      message: "Order created successfully.",
      order,
    });
  } catch (error) {
    console.error("Create order error:", error);
    res.status(500).json({ message: "Failed to create order." });
  }
};

const populateOrder = (query) =>
  query
    .populate("items.pizza", "name image category price")
    .populate("items.customPizza.base", "name price")
    .populate("items.customPizza.sauce", "name price")
    .populate("items.customPizza.cheese", "name price")
    .populate("items.customPizza.vegetables", "name price");

// GET logged-in customer's orders
const getMyOrders = async (req, res) => {
  try {
    const orders = await populateOrder(
      Order.find({ user: req.user._id }).sort({ createdAt: -1 })
    );

    res.status(200).json(orders);
  } catch (error) {
    console.error("Get my orders error:", error);
    res.status(500).json({ message: "Failed to fetch your orders." });
  }
};

// GET single order by ID (owned by customer, or admin)
const getOrderById = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid order ID." });
    }

    const order = await populateOrder(Order.findById(req.params.id));

    if (!order) {
      return res.status(404).json({ message: "Order not found." });
    }

    const isOwner = order.user.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== "admin") {
      return res.status(403).json({
        message: "You are not authorized to view this order.",
      });
    }

    res.status(200).json(order);
  } catch (error) {
    console.error("Get order by ID error:", error);
    res.status(500).json({ message: "Failed to fetch order details." });
  }
};

module.exports = { createOrder, getMyOrders, getOrderById };

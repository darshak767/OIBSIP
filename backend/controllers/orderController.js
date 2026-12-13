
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

    if (!deliveryAddress || !deliveryAddress.trim()) {
      return res.status(400).json({ message: "Delivery address is required." });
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

module.exports = { createOrder };

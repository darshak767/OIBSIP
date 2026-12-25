
const mongoose = require("mongoose");
const Order = require("../models/Order");
const Pizza = require("../models/Pizza");
const Ingredient = require("../models/Ingredient");

const createOrderRequestError = (message) =>
  Object.assign(new Error(message), { statusCode: 400 });

const createOrder = async (req, res) => {
  let session;

  try {
    const { items, deliveryAddress } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: "Your cart is empty." });
    }

    if (
      typeof deliveryAddress !== "string" ||
      deliveryAddress.trim().length < 10
    ) {
      return res.status(400).json({
        message: "Please enter a complete delivery address (at least 10 characters).",
      });
    }

    session = await mongoose.startSession();
    let order;

    await session.withTransaction(async () => {
      const orderItems = [];
      const ingredientRequirements = new Map();
      let totalAmount = 0;

      for (const item of items) {
        if (!item || typeof item !== "object") {
          throw createOrderRequestError("Invalid cart item.");
        }

        const quantity = Number(item.quantity);

        if (!Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
          throw createOrderRequestError("Invalid item quantity.");
        }

        // Regular pizzas are availability-managed; only custom ingredients have stock counts.
        if (item.pizzaId) {
          if (!mongoose.isValidObjectId(item.pizzaId)) {
            throw createOrderRequestError("Invalid pizza ID.");
          }

          const pizza = await Pizza.findOne({
            _id: item.pizzaId,
            isAvailable: true,
          }).session(session);

          if (!pizza) {
            throw createOrderRequestError("A selected pizza is unavailable.");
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

        if (!item.customPizza) {
          throw createOrderRequestError("Invalid cart item.");
        }

        const { base, sauce, cheese, vegetables = [] } = item.customPizza;

        if (!base || !sauce || !cheese || !Array.isArray(vegetables)) {
          throw createOrderRequestError(
            "Custom pizza must include a base, sauce and cheese."
          );
        }

        if (vegetables.length > 10) {
          throw createOrderRequestError("Too many vegetable selections.");
        }

        const ingredientIds = [base, sauce, cheese, ...vegetables];

        if (
          !ingredientIds.every((id) => mongoose.isValidObjectId(id)) ||
          new Set(ingredientIds).size !== ingredientIds.length
        ) {
          throw createOrderRequestError(
            "Invalid or duplicate ingredient selection."
          );
        }

        const ingredients = await Ingredient.find({
          _id: { $in: ingredientIds },
          stockQuantity: { $gt: 0 },
        }).session(session);

        if (ingredients.length !== ingredientIds.length) {
          throw createOrderRequestError("A selected ingredient is unavailable.");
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
          throw createOrderRequestError(
            "Invalid custom pizza ingredient categories."
          );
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

        for (const ingredient of ingredients) {
          const ingredientId = ingredient._id.toString();
          ingredientRequirements.set(
            ingredientId,
            (ingredientRequirements.get(ingredientId) || 0) + quantity
          );
        }

        totalAmount += unitPrice * quantity;
      }

      for (const [ingredientId, quantity] of ingredientRequirements) {
        const result = await Ingredient.updateOne(
          {
            _id: ingredientId,
            stockQuantity: { $gte: quantity },
          },
          { $inc: { stockQuantity: -quantity } },
          { session }
        );

        if (result.matchedCount !== 1) {
          throw createOrderRequestError(
            "A selected ingredient is unavailable."
          );
        }
      }

      const [createdOrder] = await Order.create(
        [
          {
            user: req.user._id,
            items: orderItems,
            totalAmount,
            deliveryAddress: deliveryAddress.trim(),
            paymentStatus: "pending",
            orderStatus: "placed",
          },
        ],
        { session }
      );

      order = createdOrder;
    });

    res.status(201).json({
      message: "Order created successfully.",
      order,
    });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({ message: error.message });
    }

    console.error("Create order error:", error);
    res.status(500).json({ message: "Failed to create order." });
  } finally {
    if (session) {
      await session.endSession();
    }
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

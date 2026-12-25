const mongoose = require("mongoose");
const Order = require("../models/Order");
const Pizza = require("../models/Pizza");
const Ingredient = require("../models/Ingredient");
const User = require("../models/user");

const ALLOWED_STATUS_TRANSITIONS = {
  placed: ["preparing", "cancelled"],
  preparing: ["out_for_delivery", "cancelled"],
  out_for_delivery: ["delivered", "cancelled"],
  delivered: [],
  cancelled: [],
};

const populateAdminOrder = (query) =>
  query
    .populate("user", "name email")
    .populate("items.pizza", "name price category image")
    .populate("items.customPizza.base", "name price")
    .populate("items.customPizza.sauce", "name price")
    .populate("items.customPizza.cheese", "name price")
    .populate("items.customPizza.vegetables", "name price");

// GET /api/admin/dashboard
const getDashboardStats = async (req, res) => {
  try {
    const [
      totalOrders,
      statusCounts,
      revenueStats,
      totalCustomers,
      totalPizzas,
      availablePizzas,
      allIngredients,
      recentOrders,
    ] = await Promise.all([
      Order.countDocuments(),
      Order.aggregate([
        { $group: { _id: "$orderStatus", count: { $sum: 1 } } },
      ]),
      Order.aggregate([
        {
          $group: {
            _id: null,
            createdOrderValue: {
              $sum: {
                $cond: [
                  { $ne: ["$orderStatus", "cancelled"] },
                  "$totalAmount",
                  0,
                ],
              },
            },
            paidRevenue: {
              $sum: {
                $cond: [
                  { $eq: ["$paymentStatus", "paid"] },
                  "$totalAmount",
                  0,
                ],
              },
            },
          },
        },
      ]),
      User.countDocuments({ role: "customer" }),
      Pizza.countDocuments(),
      Pizza.countDocuments({ isAvailable: true }),
      Ingredient.find().sort({ stockQuantity: 1, name: 1 }),
      Order.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .populate("user", "name email"),
    ]);

    const statusMap = {
      placed: 0,
      preparing: 0,
      out_for_delivery: 0,
      delivered: 0,
      cancelled: 0,
    };

    statusCounts.forEach((entry) => {
      if (statusMap[entry._id] !== undefined) {
        statusMap[entry._id] = entry.count;
      }
    });

    const lowStockIngredients = allIngredients.filter(
      (item) => item.stockQuantity <= item.lowStockThreshold
    );

    const unavailableIngredientsCount = allIngredients.filter(
      (item) => item.stockQuantity === 0
    ).length;

    const revenue = revenueStats[0] || {
      createdOrderValue: 0,
      paidRevenue: 0,
    };

    res.status(200).json({
      stats: {
        totalOrders,
        pendingOrders: statusMap.placed,
        preparingOrders: statusMap.preparing,
        outForDeliveryOrders: statusMap.out_for_delivery,
        deliveredOrders: statusMap.delivered,
        cancelledOrders: statusMap.cancelled,
        createdOrderValue: revenue.createdOrderValue,
        paidRevenue: revenue.paidRevenue,
        totalCustomers,
        totalPizzas,
        availablePizzas,
        lowStockCount: lowStockIngredients.length,
        unavailableIngredientsCount,
      },
      lowStockIngredients,
      recentOrders,
    });
  } catch (error) {
    console.error("Admin dashboard error:", error);
    res.status(500).json({ message: "Failed to load dashboard statistics." });
  }
};

// GET /api/admin/orders
const getAllOrders = async (req, res) => {
  try {
    const { status, search } = req.query;
    const filter = {};

    if (status && Object.keys(ALLOWED_STATUS_TRANSITIONS).includes(status)) {
      filter.orderStatus = status;
    }

    let orders = await populateAdminOrder(
      Order.find(filter).sort({ createdAt: -1 })
    );

    if (search && search.trim()) {
      const term = search.trim().toLowerCase();
      orders = orders.filter((order) => {
        const idMatch = order._id.toString().toLowerCase().includes(term);
        const nameMatch = order.user?.name?.toLowerCase().includes(term);
        const emailMatch = order.user?.email?.toLowerCase().includes(term);
        const addressMatch = order.deliveryAddress?.toLowerCase().includes(term);
        return idMatch || nameMatch || emailMatch || addressMatch;
      });
    }

    res.status(200).json(orders);
  } catch (error) {
    console.error("Admin getAllOrders error:", error);
    res.status(500).json({ message: "Failed to fetch orders." });
  }
};

// GET /api/admin/orders/:id
const getAdminOrderById = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid order ID." });
    }

    const order = await populateAdminOrder(Order.findById(req.params.id));

    if (!order) {
      return res.status(404).json({ message: "Order not found." });
    }

    res.status(200).json(order);
  } catch (error) {
    console.error("Admin getAdminOrderById error:", error);
    res.status(500).json({ message: "Failed to fetch order details." });
  }
};

// PUT /api/admin/orders/:id/status
const updateOrderStatus = async (req, res) => {
  let session;

  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid order ID." });
    }

    const { orderStatus } = req.body;
    if (!orderStatus || !Object.keys(ALLOWED_STATUS_TRANSITIONS).includes(orderStatus)) {
      return res.status(400).json({ message: "Invalid order status." });
    }

    session = await mongoose.startSession();
    let outcome;

    await session.withTransaction(async () => {
      outcome = null;
      const order = await Order.findById(req.params.id).session(session);

      if (!order) {
        outcome = { status: 404, message: "Order not found." };
        return;
      }

      if (order.orderStatus === orderStatus) {
        outcome = {
          status: 400,
          message: `Order is already marked as ${orderStatus}.`,
        };
        return;
      }

      const allowedNext = ALLOWED_STATUS_TRANSITIONS[order.orderStatus] || [];
      if (!allowedNext.includes(orderStatus)) {
        outcome = {
          status: 400,
          message: `Cannot transition order from "${order.orderStatus}" to "${orderStatus}".`,
        };
        return;
      }

      if (orderStatus === "cancelled") {
        const ingredientRequirements = new Map();

        for (const item of order.items) {
          if (!item.customPizza) continue;

          const ingredientIds = [
            item.customPizza.base,
            item.customPizza.sauce,
            item.customPizza.cheese,
            ...item.customPizza.vegetables,
          ];

          for (const ingredientId of ingredientIds) {
            const id = ingredientId.toString();
            ingredientRequirements.set(
              id,
              (ingredientRequirements.get(id) || 0) + item.quantity
            );
          }
        }

        for (const [ingredientId, quantity] of ingredientRequirements) {
          const result = await Ingredient.updateOne(
            { _id: ingredientId },
            { $inc: { stockQuantity: quantity } },
            { session }
          );

          if (result.matchedCount !== 1) {
            throw new Error(
              `Missing ingredient while cancelling order ${order._id}.`
            );
          }
        }
      }

      order.orderStatus = orderStatus;
      await order.save({ session });
    });

    if (outcome) {
      return res.status(outcome.status).json({ message: outcome.message });
    }

    const updatedOrder = await populateAdminOrder(
      Order.findById(req.params.id)
    );

    return res.status(200).json({
      message: "Order status updated successfully.",
      order: updatedOrder,
    });
  } catch (error) {
    console.error("Admin updateOrderStatus error:", error);
    res.status(500).json({ message: "Failed to update order status." });
  } finally {
    if (session) {
      await session.endSession();
    }
  }
};

// GET /api/admin/customers
const getCustomers = async (req, res) => {
  try {
    const { search } = req.query;
    const filter = { role: "customer" };

    if (search && search.trim()) {
      const regex = { $regex: search.trim(), $options: "i" };
      filter.$or = [{ name: regex }, { email: regex }];
    }

    const [customers, orderSummary] = await Promise.all([
      User.find(filter)
        .select("-password -verificationToken -verificationTokenExpires")
        .sort({ createdAt: -1 })
        .lean(),
      Order.aggregate([
        {
          $group: {
            _id: "$user",
            orderCount: { $sum: 1 },
            totalAmount: { $sum: "$totalAmount" },
          },
        },
      ]),
    ]);

    const summaryMap = new Map(
      orderSummary.map((item) => [item._id.toString(), item])
    );

    const enrichedCustomers = customers.map((customer) => {
      const stats = summaryMap.get(customer._id.toString());
      return {
        ...customer,
        orderCount: stats ? stats.orderCount : 0,
        totalOrderValue: stats ? stats.totalAmount : 0,
      };
    });

    res.status(200).json(enrichedCustomers);
  } catch (error) {
    console.error("Admin getCustomers error:", error);
    res.status(500).json({ message: "Failed to fetch customers." });
  }
};

// GET /api/admin/customers/:id
const getCustomerById = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid customer ID." });
    }

    const customer = await User.findOne({
      _id: req.params.id,
      role: "customer",
    })
      .select("-password -verificationToken -verificationTokenExpires")
      .lean();

    if (!customer) {
      return res.status(404).json({ message: "Customer not found." });
    }

    const orders = await populateAdminOrder(
      Order.find({ user: customer._id }).sort({ createdAt: -1 })
    );

    res.status(200).json({
      customer,
      orders,
    });
  } catch (error) {
    console.error("Admin getCustomerById error:", error);
    res.status(500).json({ message: "Failed to fetch customer details." });
  }
};

module.exports = {
  getDashboardStats,
  getAllOrders,
  getAdminOrderById,
  updateOrderStatus,
  getCustomers,
  getCustomerById,
};

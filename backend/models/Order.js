const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    items: [
      {
        pizza: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Pizza",
        },
        customPizza: {
          base: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Ingredient",
          },
          sauce: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Ingredient",
          },
          cheese: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Ingredient",
          },
          vegetables: [
            {
              type: mongoose.Schema.Types.ObjectId,
              ref: "Ingredient",
            },
          ],
        },
        quantity: {
          type: Number,
          required: true,
          min: 1,
        },
        unitPrice: {
          type: Number,
          required: true,
          min: 0,
        },
      },
    ],
    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "failed"],
      default: "pending",
    },
    paymentId: {
      type: String,
      default: "",
    },
    orderStatus: {
      type: String,
      enum: ["placed", "preparing", "out_for_delivery", "delivered", "cancelled"],
      default: "placed",
    },
    deliveryAddress: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Order", orderSchema);
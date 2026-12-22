import express from "express";
import Order from "../models/Order.js";

import {
  menu,
  addons
} from "../../src/data/menu.js";

const router = express.Router();


/* ========================================
   VALIDATE AND CALCULATE ORDER
======================================== */

function prepareOrder(body) {

  if (
    !Array.isArray(body.items) ||
    body.items.length === 0
  ) {
    throw new Error("Order must contain items");
  }

  const items = body.items.map(item => {

    const category = menu.find(
      group => group.category === item.category
    );

    const product = category?.products.find(
      product => product.name === item.product
    );

    const price = product?.prices[item.size];

    if (typeof price !== "number") {
      throw new Error("Invalid product or size");
    }

    const quantity = Number(item.quantity);

    if (
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > 1000
    ) {
      throw new Error("Invalid quantity");
    }

    const selectedAddons = [];

    const names = [...new Set(
      (item.addons || []).map(addon => addon.name)
    )];

    for (const name of names) {

      const addon = addons.find(
        addon => addon.name === name
      );

      if (!addon || item.category === "Snacks") {
        throw new Error("Invalid add-on");
      }

      selectedAddons.push(addon);
    }

    const addonTotal = selectedAddons.reduce(
      (sum, addon) => sum + addon.price,
      0
    );

    return {
      category: item.category,
      product: item.product,
      size: item.size,
      price,
      quantity,
      addons: selectedAddons,
      amount: (price + addonTotal) * quantity
    };

  });

  return {
    customer:
      String(body.customer || "").trim() || "Walk-in",

    items,

    total: items.reduce(
      (sum, item) => sum + item.amount,
      0
    )
  };
}


/* ========================================
   GET ALL ORDERS
======================================== */

router.get("/", async (req, res) => {
  try {

    const orders = await Order.find()
      .sort({ createdAt: -1 });

    res.json(orders);

  } catch (error) {

    res.status(500).json({
      message: "Unable to load orders"
    });
  }
});


/* ========================================
   CREATE ORDER
======================================== */

router.post("/", async (req, res) => {
  try {

    const data = prepareOrder(req.body);

    const order = await Order.create(data);

    res.status(201).json(order);

  } catch (error) {

    res.status(400).json({
      message: error.message
    });
  }
});


/* ========================================
   UPDATE ORDER
======================================== */

router.put("/:id", async (req, res) => {
  try {

    const data = prepareOrder(req.body);

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      data,
      {
        new: true,
        runValidators: true
      }
    );

    if (!order) {
      return res.status(404).json({
        message: "Order not found"
      });
    }

    res.json(order);

  } catch (error) {

    res.status(400).json({
      message: error.message
    });
  }
});


/* ========================================
   DELETE ORDER
======================================== */

router.delete("/:id", async (req, res) => {
  try {

    const order = await Order.findByIdAndDelete(
      req.params.id
    );

    if (!order) {
      return res.status(404).json({
        message: "Order not found"
      });
    }

    res.json({
      message: "Order deleted successfully"
    });

  } catch (error) {

    res.status(400).json({
      message: "Unable to delete order"
    });
  }
});


export default router;

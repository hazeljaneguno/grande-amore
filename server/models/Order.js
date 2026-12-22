
import mongoose from "mongoose";

const addonSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  price: {
    type: Number,
    required: true,
    min: 0
  }
}, { _id: false });


const itemSchema = new mongoose.Schema({

  category: {
    type: String,
    required: true
  },

  product: {
    type: String,
    required: true
  },

  size: {
    type: String,
    enum: ["S", "M", "L", "Regular"],
    required: true
  },

  price: {
    type: Number,
    required: true,
    min: 0
  },

  quantity: {
    type: Number,
    required: true,
    min: 1,
    validate: Number.isInteger
  },

  addons: {
    type: [addonSchema],
    default: []
  },

  amount: {
    type: Number,
    required: true,
    min: 0
  }

});


const orderSchema = new mongoose.Schema({

  customer: {
    type: String,
    default: "Walk-in",
    trim: true,
    maxlength: 100
  },

  items: {
    type: [itemSchema],
    validate: items => items.length > 0
  },

  total: {
    type: Number,
    required: true,
    min: 0
  }

}, {
  timestamps: true
});


export default mongoose.model(
  "Order",
  orderSchema
);

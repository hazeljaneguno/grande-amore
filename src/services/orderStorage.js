import {
  getOrders as fetchOrders,
  createOrder,
  updateOrder as updateOrderApi,
  deleteOrder as deleteOrderApi
} from "../api.js";


/* ========================================
   GET ORDERS FROM MONGODB
======================================== */

export async function getOrders() {
  return await fetchOrders();
}


/* ========================================
   SAVE ORDER TO MONGODB
======================================== */

export async function saveOrder(
  items,
  customer = "Walk-in"
) {

  if (!Array.isArray(items) || !items.length) {
    throw new Error("Order must contain items");
  }

  return await createOrder({
    customer: customer.trim() || "Walk-in",
    items
  });

}


/* ========================================
   UPDATE ORDER
======================================== */

export async function updateOrder(
  id,
  items,
  customer = "Walk-in"
) {

  return await updateOrderApi(id, {
    customer: customer.trim() || "Walk-in",
    items
  });

}


/* ========================================
   DELETE ORDER
======================================== */

export async function deleteOrder(id) {
  return await deleteOrderApi(id);
}
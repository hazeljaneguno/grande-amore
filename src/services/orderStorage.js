
const STORAGE_KEY = "grande-amore-orders";

export function getOrders() {
  return JSON.parse(
    localStorage.getItem(STORAGE_KEY) || "[]"
  );
}

export function saveOrder(items, customer = "Walk-in") {
  const orders = getOrders();

  const order = {
    id: crypto.randomUUID(),
    customer,
    items,
    total: items.reduce(
      (sum, item) => sum + item.amount,
      0
    ),
    createdAt: new Date().toISOString()
  };

  orders.push(order);

  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(orders)
  );

  return order;
}

export function deleteOrder(id) {
  const orders = getOrders().filter(
    order => order.id !== id
  );

  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(orders)
  );
}

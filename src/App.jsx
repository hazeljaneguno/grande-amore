/* ========================================
   REACT
======================================== */

import { useState, useEffect, useCallback, useRef } from "react";


/* ========================================
   BACKEND API
======================================== */

import {
  getOrders,
  createOrder,
  deleteOrder as deleteOrderApi
} from "./api.js";


/* ========================================
   MENU DATA
======================================== */

import {
  menu,
  addons,
  sizeLabels
} from "./data/menu.js";


/* ========================================
   COMPONENTS
======================================== */

import CustomSelect from "./components/CustomSelect.jsx";


/* ========================================
   LUCIDE ICONS
======================================== */

import {
  CupSoda,
  Coffee,
  Milk,
  Citrus,
  GlassWater,
  Sandwich
} from "lucide-react";


/* ========================================
   STYLES
======================================== */

import "./App.css";


/* ========================================
   CATEGORY ICONS
======================================== */

const categoryIcons = {
  "Milk Tea": CupSoda,
  "Iced Coffee": Coffee,
  "Milkshake": Milk,
  "Puff Series": CupSoda,
  "Fruit Shake": Citrus,
  "Fruit Soda": GlassWater,
  "Snacks": Sandwich
};

function App() {
  const [category, setCategory] = useState("Milk Tea");
  const [product, setProduct] = useState("");
  const [size, setSize] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [selectedAddons, setSelectedAddons] = useState([]);
  const [cart, setCart] = useState([]);
  const [customer, setCustomer] = useState("");

const [orders, setOrders] = useState([]);

const [loading, setLoading] = useState(true);

const [saving, setSaving] = useState(false);

const [error, setError] = useState("");

const [connected, setConnected] = useState(false);
  const busyRef = useRef(false);
  const requestVersion = useRef(0);
  const [deleting, setDeleting] = useState(false);
  const busy = saving || deleting;

  const loadOrders = useCallback(async () => {
    if (busyRef.current) return;
    const version = ++requestVersion.current;
    setLoading(true);
    setError("");
    try {
      const data = await getOrders();
      if (!Array.isArray(data)) throw new Error("Invalid order response");
      if (version !== requestVersion.current) return;
      setOrders(data);
      setConnected(true);
    } catch (err) {
      if (version !== requestVersion.current) return;
      setError(err.message);
      setConnected(false);
    } finally {
      if (version === requestVersion.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOrders();
    return () => { requestVersion.current++; };
  }, [loadOrders]);
/* ========================================
   MENU SELECTION
======================================== */

const categories = menu.map(
  item => item.category
);

const selectedCategory = menu.find(
  item => item.category === category
);

const products = selectedCategory?.products || [];

const selectedProduct = products.find(
  item => item.name === product
);

const prices = selectedProduct?.prices || {};

const price = prices[size] || 0;


/* ========================================
   ADD-ON TOTAL PER PRODUCT
======================================== */

const addonTotal = category === "Snacks"
  ? 0
  : selectedAddons.reduce(
      (sum, addon) =>
        sum + addon.price * (addon.quantity ?? 1),
      0
    );


/* ========================================
   PRICE PER ITEM WITH ADD-ONS
======================================== */

const unitTotal = price + addonTotal;


/* ========================================
   ITEM AMOUNT
======================================== */

const amount = Object.hasOwn(prices, size)
  ? unitTotal * quantity
  : 0;


/* ========================================
   TOTAL ORDER AMOUNT
======================================== */

const total = cart.reduce(
  (sum, item) => sum + item.amount,
  0
);


/* ========================================
   TOTAL ORDER QUANTITY
======================================== */

const totalItems = cart.reduce(
  (sum, item) => sum + item.quantity,
  0
);

  const dayKey = value => new Date(value).toLocaleDateString("en-PH", { timeZone: "Asia/Manila" });
  const todayOrders = orders.filter(order => dayKey(order.createdAt) === dayKey(new Date()));
  const todayItems = todayOrders.reduce((sum, order) => sum + order.items.reduce((n, item) => n + item.quantity, 0), 0);
  const todayTotal = todayOrders.reduce((sum, order) => sum + order.total, 0);

  function changeItemQuantity(id, change) {
    if (busyRef.current) return;
    setCart(previous => previous.map(item => {
      if (item.id !== id) return item;
      const quantity = Math.max(1, Math.min(1000, item.quantity + change));
      const extra = (item.addons ?? []).reduce((sum, addon) => sum + addon.price * (addon.quantity ?? 1), 0);
      return { ...item, quantity, amount: (item.price + extra) * quantity };
    }));
  }

  function changeCategory(value) {
    if (busyRef.current) return;
    setCategory(value);
    setProduct("");
    setSize("");
    setSelectedAddons([]);
  }

  function changeProduct(value) {
    if (busyRef.current) return;
    setProduct(value);
    setSize("");
    setSelectedAddons([]);
  }

/* ========================================
   ADD-ON QUANTITY
======================================== */

function changeAddonQuantity(addon, change) {

  if (busyRef.current || category === "Snacks" || !selectedProduct) return;

  setSelectedAddons(previous => {

    const existing = previous.find(
      item => item.name === addon.name
    );

    const quantity = Math.max(
      0,
      Math.min(100, (existing?.quantity || 0) + change)
    );

    if (quantity === 0) {

      return previous.filter(
        item => item.name !== addon.name
      );

    }

    if (existing) {

      return previous.map(item =>
        item.name === addon.name
          ? { ...item, quantity }
          : item
      );

    }

    return [
      ...previous,
      {
        name: addon.name,
        price: addon.price,
        quantity
      }
    ];

  });

}


/* ========================================
   ADD-ON SIGNATURE
======================================== */

function addonSignature(items = []) {
  return JSON.stringify(
    items
      .map(addon => [
        addon.name,
        addon.price,
        addon.quantity ?? 1
      ])
      .sort((a, b) => a[0].localeCompare(b[0]))
  );
}


/* ========================================
   ADD PRODUCT TO ORDER
======================================== */

function addToOrder() {

  if (
    busyRef.current ||
    !selectedProduct ||
    !Object.hasOwn(prices, size) ||
    !Number.isInteger(quantity) ||
    quantity < 1 ||
    quantity > 1000
  ) {
    return;
  }


  /* PREPARE ADD-ONS */

  const itemAddons = category === "Snacks"
    ? []
    : selectedAddons
        .filter(addon => (addon.quantity ?? 1) > 0)
        .map(addon => ({
          name: addon.name,
          price: addon.price,
          quantity: addon.quantity ?? 1
        }));


  /* CALCULATE PRICE */

  const unitPrice = prices[size];

  const addonTotal = itemAddons.reduce(
    (sum, addon) =>
      sum + addon.price * addon.quantity,
    0
  );


  /* CREATE ORDER ITEM */

  const item = {

    id: globalThis.crypto?.randomUUID?.() ??
      `${Date.now()}-${Math.random().toString(36).slice(2)}`,

    category,
    product,
    size,

    price: unitPrice,

    quantity,

    addons: itemAddons,

    amount: (unitPrice + addonTotal) * quantity

  };


  /* ADD OR COMBINE IDENTICAL PRODUCTS */

  setCart(previous => {

    const existing = previous.find(order =>

      order.category === item.category &&
      order.product === item.product &&
      order.size === item.size &&
      order.price === item.price &&

      order.quantity + item.quantity <= 1000 &&

      addonSignature(order.addons) ===
      addonSignature(item.addons)

    );


    /* DIFFERENT PRODUCT OR ADD-ONS */

    if (!existing) {
      return [...previous, item];
    }


    /* COMBINE IDENTICAL ORDERS */

    return previous.map(order => {

      if (order.id !== existing.id) {
        return order;
      }

      const newQuantity =
        order.quantity + item.quantity;

      const extraTotal = order.addons.reduce(
        (sum, addon) =>
          sum + addon.price * (addon.quantity ?? 1),
        0
      );

      return {
        ...order,

        quantity: newQuantity,

        amount:
          (order.price + extraTotal) * newQuantity
      };

    });

  });


  /* RESET PRODUCT SELECTION ONLY */

  setProduct("");
  setSize("");
  setQuantity(1);
  setSelectedAddons([]);

}


  function removeItem(id) {
    if (busyRef.current) return;
    setCart(previous =>
      previous.filter(item => item.id !== id)
    );
  }

  async function saveOrder() {
    if (!cart.length || busyRef.current || loading) return;
    busyRef.current = true;
    setSaving(true);
    setError("");
    try {
      const order = await createOrder({
        customer: customer.trim() || "Walk-in",
        items: cart
      });
      setOrders(previous => [order, ...previous]);
      setCart([]);
      setCustomer("");
      setConnected(true);
    } catch (err) {
      setError(err.message);
    } finally {
      busyRef.current = false;
      setSaving(false);
    }
  }

  async function deleteOrder(id) {
    if (busyRef.current || loading || !window.confirm("Delete this order?")) return;
    busyRef.current = true;
    setDeleting(true);
    setError("");
    try {
      await deleteOrderApi(id);
      setOrders(previous => previous.filter(order => order._id !== id));
      setConnected(true);
    } catch (err) {
      setError(err.message);
    } finally {
      busyRef.current = false;
      setDeleting(false);
    }
  }

  return (
    <div className="app">

      {/* HEADER */}

      <header className="header">
        <div className="brand">
          <div className="brand-icon">♥</div>

          <div>
            <h1>grande amore.</h1>
            <p>Order Management System</p>
          </div>
        </div>

        <span className="header-date">
          {new Date().toLocaleDateString("en-PH", {
            month: "long",
            day: "numeric",
            year: "numeric"
          })}
        </span>
        <div
    className={`connection-status ${
        connected ? "online" : "offline"
    }`}
>
    <span className="connection-dot"></span>

    {loading
        ? "Connecting..."
        : connected
            ? "Database connected"
            : "Database disconnected"}
</div>
      </header>

      <main className="container">
        {error && <div className="error-message" role="alert">
          <span>{error}</span>
          <button type="button" disabled={busy || loading} onClick={loadOrders}>Retry loading records</button>
        </div>}

        {/* DASHBOARD */}

        <section className="welcome">
          <h2>Overview</h2>
          <p>Manage and record customer orders.</p>
        </section>

        <section className="statistics">

          <div className="stat-card">
            <span>Orders today</span>
            <h2>{todayOrders.length}</h2>
          </div>

          <div className="stat-card">
            <span>Items ordered</span>
            <h2>{todayItems}</h2>
          </div>

          <div className="stat-card">
            <span>Today's order value</span>
            <h2>₱{todayTotal.toLocaleString()}</h2>
          </div>

        </section>

        <section className="order-layout">

          {/* NEW ORDER */}

          <div className="panel">

            <div className="panel-heading">
              <h2>New order</h2>
              <p>Select a product and its size.</p>
            </div>

            <label>Category</label>

            <div className="categories">
  {categories.map(item => {

    const Icon = categoryIcons[item] || CupSoda;

    return (
      <button
        type="button"
        key={item}
        className={
          `category-button ${
            category === item ? "active" : ""
          }`
        }
        disabled={busy}
        onClick={() => changeCategory(item)}
      >
        <Icon size={24} strokeWidth={1.8} />

        <span>{item}</span>
      </button>
    );
  })}
</div>

            <label>Product</label>

<CustomSelect
  options={products}
  value={product}
  onChange={changeProduct}
  placeholder="Select product"
  category={category}
/>

            <label>Select size</label>

            <div className="sizes">

              {Object.entries(prices).map(
                ([item, value]) => (
                  <button
                    key={item}
                    className={
                      `size-button ${
                        size === item ? "active" : ""
                      }`
                    }
                    disabled={busy}
                    onClick={() => setSize(item)}
                  >
                    <span>{sizeLabels[item] || item}</span>
                    <strong>₱{value}</strong>
                  </button>
                )
              )}

              {!product && (
                <p className="muted">
                  Select a product first.
                </p>
              )}

            </div>

            <label>Quantity</label>

            <div className="quantity">

              <button
                onClick={() =>
                  setQuantity(value =>
                    Math.max(1, value - 1)
                  )
                }
              >
                −
              </button>

              <span>{quantity}</span>

              <button
                onClick={() =>
                  setQuantity(value => Math.min(1000, value + 1))
                }
              >
                +
              </button>

            </div>

{category !== "Snacks" && (
  <div className="addon-section">
    <div className="addon-heading"><label>Add-ons</label><span className="optional-label">Optional · per item</span></div>
    <div className="addon-list">
      {addons.map(addon => {
        const count = selectedAddons.find(item => item.name === addon.name)?.quantity ?? 0;
        return (
          <div key={addon.name} className={`addon-row ${count ? "active" : ""}`}>
            <div className="addon-info"><strong>{addon.name}</strong><span>+₱{addon.price} each</span></div>
            <div className="addon-controls">
              <button type="button" aria-label={`Remove ${addon.name}`} disabled={busy || !count} onClick={() => changeAddonQuantity(addon, -1)}>−</button>
              <span>{count}</span>
              <button type="button" aria-label={`Add ${addon.name}`} disabled={busy || !selectedProduct || count >= 100} onClick={() => changeAddonQuantity(addon, 1)}>+</button>
            </div>
            {count > 0 && <strong className="addon-amount">+₱{addon.price * count}</strong>}
          </div>
        );
      })}
    </div>
    {selectedAddons.length > 0 && <button type="button" className="clear-addons" disabled={busy} onClick={() => setSelectedAddons([])}>Remove all add-ons</button>}
  </div>
)}

<div className="price-breakdown">

  <div className="price-row">
    <span>Base price</span>
    <strong>₱{price}</strong>
  </div>

  {selectedAddons.length > 0 && (
    <div className="price-addons">

      {selectedAddons.map(addon => (
        <div className="price-row" key={addon.name}>
          <span>
            {addon.quantity ?? 1} × {addon.name}
          </span>

          <strong>
            +₱{addon.price * (addon.quantity ?? 1)}
          </strong>
        </div>
      ))}

    </div>
  )}

  <div className="price-row">
    <span>Price per item</span>
    <strong>₱{size ? unitTotal : 0}</strong>
  </div>

  <div className="price-row">
    <span>Quantity</span>
    <strong>×{quantity}</strong>
  </div>

  <div className="amount">
    <span>Item amount</span>
    <strong>₱{amount.toLocaleString("en-PH")}</strong>
  </div>

</div>
<button
  className="primary-button"
  disabled={!selectedProduct || !Object.hasOwn(prices, size) || busy}
  onClick={addToOrder}
>
  + Add to order
</button>

          </div>

          {/* CURRENT ORDER */}

          <div className="panel order-panel">

            <div className="panel-heading">
              <h2>Order details</h2>
              <p>{totalItems} items · Review the customer's order.</p>
            </div>

            <input
              type="text"
              placeholder="Customer name (optional)"
              disabled={busy}
              maxLength={100}
              value={customer}
              onChange={event =>
                setCustomer(event.target.value)
              }
            />

            <div className="order-items">

              {cart.length === 0 && (
                <div className="empty">
                  <span>🛍</span>
                  <h3>No items yet</h3>
                  <p>Add a product to start an order.</p>
                </div>
              )}

              {cart.map(item => (
                <div className="order-item" key={item.id}>

                  <div>
                    <h3>{item.product}</h3>

                    <p>
                      {item.category} · {item.size}
                      {" · ×"}{item.quantity}
                    </p>

                    <p>
                      {(item.addons ?? []).map(
                        addon => `${addon.quantity ?? 1} × ${addon.name}`
                      ).join(", ")}
                    </p>
                    <div className="cart-quantity">
                      <button type="button" disabled={busy || item.quantity <= 1} onClick={() => changeItemQuantity(item.id, -1)}>−</button>
                      <span>{item.quantity}</span>
                      <button type="button" disabled={busy || item.quantity >= 1000} onClick={() => changeItemQuantity(item.id, 1)}>+</button>
                    </div>
                  </div>

                  <div className="item-right">
                    <strong>₱{item.amount}</strong>

                    <button
                      className="delete-button"
                      disabled={busy}
                      onClick={() => removeItem(item.id)}
                    >
                      Remove
                    </button>
                  </div>

                </div>
              ))}

            </div>

            <div className="order-total">
              <span>Total amount</span>
              <strong>₱{total.toLocaleString()}</strong>
            </div>

            <button
              className="primary-button"
              disabled={!cart.length || busy || loading}
              onClick={saveOrder}
            >
              {saving ? "Saving order..." : "Save order"}
            </button>

          </div>

        </section>

        {/* ORDER RECORDS */}

        <section className="panel records">

          <div className="panel-heading">
            <h2>Order records</h2>
            <p>All recorded customer orders.</p>
            <button type="button" className="delete-button" disabled={busy || loading} onClick={loadOrders}>Refresh records</button>
          </div>

          <div className="table-container">

            <table>
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Products</th>
                  <th>Total</th>
                  <th>Date & time</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>

                {orders.length === 0 && (
                  <tr>
                    <td colSpan="6" className="empty">
                      {loading ? "Loading orders..." : !connected ? "Unable to load orders." : "No saved orders."}
                    </td>
                  </tr>
                )}

                {orders.map(order => (
                  <tr key={order._id}>

                    <td>
    #{order._id.slice(-8).toUpperCase()}
</td>

                    <td>{order.customer}</td>

                    <td>
                      {order.items.map((item, index) => (
                        <div
                          className="record-product"
                          key={item._id || item.id || index}
                        >
                          {item.quantity} × {item.product}
                          {" "}({item.size})

                          <small>
                            {item.category}
                            {" · ₱"}{item.amount}
                          </small>

                          {(item.addons ?? []).length > 0 && (
                            <small>
                              {(item.addons ?? []).map(
                                addon => `${addon.quantity ?? 1} × ${addon.name}`
                              ).join(", ")}
                            </small>
                          )}
                        </div>
                      ))}
                    </td>

                    <td>₱{order.total}</td>

                    <td>
                      {new Date(
                        order.createdAt
                      ).toLocaleString("en-PH")}
                    </td>

                    <td>
                      <button
                        className="delete-button"
                        disabled={busy || loading}
                        onClick={() => deleteOrder(order._id)}
                      >
                        Delete
                      </button>
                    </td>

                  </tr>
                ))}

              </tbody>
            </table>

          </div>

        </section>

      </main>
    </div>
  );
}

export default App;
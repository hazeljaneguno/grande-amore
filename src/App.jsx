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

  const addonTotal = selectedAddons.reduce(
    (sum, item) => sum + item.price,
    0
  );

  const amount = (price + addonTotal) * quantity;

  const total = cart.reduce(
    (sum, item) => sum + item.amount,
    0
  );

  const todayOrders = orders.filter(
    order =>
      new Date(order.createdAt).toDateString() ===
      new Date().toDateString()
  );

  const todayTotal = todayOrders.reduce(
    (sum, order) => sum + order.total,
    0
  );

  const todayItems = todayOrders.reduce(
    (sum, order) =>
      sum + order.items.reduce(
        (count, item) => count + item.quantity,
        0
      ),
    0
  );

  function changeCategory(value) {
    setCategory(value);
    setProduct("");
    setSize("");
    setSelectedAddons([]);
  }

  function changeProduct(value) {
    setProduct(value);
    setSize("");
    setSelectedAddons([]);
  }

  function toggleAddon(addon) {
    setSelectedAddons(previous =>
      previous.some(item => item.name === addon.name)
        ? previous.filter(item => item.name !== addon.name)
        : [...previous, addon]
    );
  }

  function addToOrder() {
    if (busyRef.current || !selectedProduct || !Object.hasOwn(prices, size)) return;

    const item = {
      id: globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      category,
      product,
      size,
      price,
      quantity,
      addons: selectedAddons,
      amount
    };

    setCart(previous => [...previous, item]);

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
  <>
    <div className="addon-heading">
      <label>Add-ons</label>
      <span className="optional-label">Optional</span>
    </div>

    <div className="addons">
      {addons.map(addon => {
        const selected = selectedAddons.some(
          item => item.name === addon.name
        );

        return (
          <button
            type="button"
            key={addon.name}
            className={selected ? "active" : ""}
            aria-pressed={selected}
            onClick={() => toggleAddon(addon)}
          >
            {addon.name}
            <span>+₱{addon.price}</span>
          </button>
        );
      })}
    </div>

    {selectedAddons.length > 0 && (
      <button
        type="button"
        className="clear-addons"
        onClick={() => setSelectedAddons([])}
      >
        Remove all add-ons
      </button>
    )}
  </>
)}

            <div className="amount">
              <span>Item amount</span>
              <strong>₱{size ? amount : 0}</strong>
            </div>

<button
  className="primary-button"
  disabled={!product || !size || saving}
  onClick={addToOrder}
>
  + Add to order
</button>

          </div>

          {/* CURRENT ORDER */}

          <div className="panel order-panel">

            <div className="panel-heading">
              <h2>Order details</h2>
              <p>Review the customer's order.</p>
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
                      {item.addons.map(
                        addon => addon.name
                      ).join(", ")}
                    </p>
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

                          {item.addons.length > 0 && (
                            <small>
                              {item.addons.map(
                                addon => addon.name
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
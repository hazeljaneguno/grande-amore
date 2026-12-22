import { useState } from "react";
import {
  CupSoda,
  Coffee,
  Milk,
  Citrus,
  GlassWater,
  Sandwich
} from "lucide-react";
import { menu, addons } from "./data/menu";
import "./App.css";
import CustomSelect from "./components/CustomSelect";
function App() {
  const [category, setCategory] = useState("Milk Tea");
  const [product, setProduct] = useState("");
  const [size, setSize] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [selectedAddons, setSelectedAddons] = useState([]);
  const [cart, setCart] = useState([]);
  const [customer, setCustomer] = useState("");

  const [orders, setOrders] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("grande-amore-orders") || "[]"
      );
    } catch {
      return [];
    }
  });

/* ========================================
   MENU SELECTION
======================================== */

const categories = menu.map(
  item => item.category
);

const selectedCategory = menu.find(
  item => item.category === category
);

const products = selectedCategory?.products.map(
  item => item.name
) || [];

const selectedProduct = selectedCategory?.products.find(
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
    if (!product || !size) return;

    const item = {
      id: crypto.randomUUID(),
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
    setCart(previous =>
      previous.filter(item => item.id !== id)
    );
  }

  function saveOrder() {
    if (!cart.length) return;

    const order = {
      id: crypto.randomUUID(),
      number: Math.max(
        0,
        ...orders.map(item => item.number || 0)
      ) + 1,
      customer: customer.trim() || "Walk-in",
      items: cart,
      total,
      createdAt: new Date().toISOString()
    };

    const updatedOrders = [order, ...orders];

    localStorage.setItem(
      "grande-amore-orders",
      JSON.stringify(updatedOrders)
    );

    setOrders(updatedOrders);
    setCart([]);
    setCustomer("");
  }

  function deleteOrder(id) {
    if (!window.confirm("Delete this order record?")) {
      return;
    }

    const updatedOrders = orders.filter(
      order => order.id !== id
    );

    localStorage.setItem(
      "grande-amore-orders",
      JSON.stringify(updatedOrders)
    );

    setOrders(updatedOrders);
  }
const categoryIcons = {
  "Milk Tea": CupSoda,
  "Iced Coffee": Coffee,
  "Milkshake": Milk,
  "Puff Series": CupSoda,
  "Fruit Shake": Citrus,
  "Fruit Soda": GlassWater,
  "Snacks": Sandwich
};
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
      </header>

      <main className="container">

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
                    <span>{item}</span>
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
                  setQuantity(value => value + 1)
                }
              >
                +
              </button>

            </div>

            {category !== "Snacks" && (
              <>
                <label>Add-ons</label>

                <div className="addons">

                  {addons.map(addon => (
                    <button
                      key={addon.name}
                      className={
                        selectedAddons.some(
                          item => item.name === addon.name
                        ) ? "active" : ""
                      }
                      onClick={() => toggleAddon(addon)}
                    >
                      {addon.name}
                      <span>+₱{addon.price}</span>
                    </button>
                  ))}

                </div>
              </>
            )}

            <div className="amount">
              <span>Item amount</span>
              <strong>₱{size ? amount : 0}</strong>
            </div>

            <button
              className="primary-button"
              disabled={!product || !size}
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
              disabled={!cart.length}
              onClick={saveOrder}
            >
              Save order
            </button>

          </div>

        </section>

        {/* ORDER RECORDS */}

        <section className="panel records">

          <div className="panel-heading">
            <h2>Order records</h2>
            <p>All recorded customer orders.</p>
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
                      No saved orders.
                    </td>
                  </tr>
                )}

                {orders.map(order => (
                  <tr key={order.id}>

                    <td>
                      #{String(order.number).padStart(4, "0")}
                    </td>

                    <td>{order.customer}</td>

                    <td>
                      {order.items.map(item => (
                        <div
                          className="record-product"
                          key={item.id}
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
                        onClick={() => deleteOrder(order.id)}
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
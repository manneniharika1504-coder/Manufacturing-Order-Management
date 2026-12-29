import React, { useEffect, useState } from "react";

const API = "http://localhost:5000";

function App() {
  const [page, setPage] = useState("Dashboard");
  const [companies, setCompanies] = useState([]);
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    customerName: "",
    companyId: "",
    productName: "",
    quantity: 1,
    totalAmount: ""
  });

  const products = [
    { name: "Steel Rods", price: 500 },
    { name: "Car Parts", price: 1200 },
    { name: "Cotton Fabric", price: 300 },
    { name: "Electronic Components", price: 800 },
    { name: "Plastic Products", price: 200 },
    { name: "Batteries", price: 1500 },
    { name: "Paper Rolls", price: 250 },
    { name: "Cement Bags", price: 400 },
    { name: "Industrial Tools", price: 900 },
    { name: "Water Pumps", price: 2000 },
    { name: "Medical Equipment", price: 2500 },
    { name: "Packaging Boxes", price: 100 }
  ];

  async function loadData() {
    try {
      setError("");

      const companyResponse = await fetch(
        `${API}/api/companies`
      );

      const orderResponse = await fetch(
        `${API}/api/orders`
      );

      if (!companyResponse.ok || !orderResponse.ok) {
        throw new Error("Unable to load server data");
      }

      const companyData = await companyResponse.json();
      const orderData = await orderResponse.json();

      setCompanies(
        Array.isArray(companyData)
          ? companyData
          : companyData.companies || []
      );

      setOrders(
        Array.isArray(orderData)
          ? orderData
          : orderData.orders || []
      );

    } catch (err) {
      setError(
        "Cannot connect to backend. Start your server on port 5000."
      );
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function registerCompanies() {
    try {
      const response = await fetch(
        `${API}/api/companies/seed`,
        { method: "POST" }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Registration failed");
      }

      alert(data.message || "Companies registered successfully");
      loadData();

    } catch (err) {
      alert(err.message);
    }
  }

  function selectProduct(productName) {
    const product = products.find(
      p => p.name === productName
    );

    setForm({
      ...form,
      productName,
      totalAmount: product
        ? product.price * Number(form.quantity)
        : ""
    });
  }

  function changeQuantity(quantity) {
    const product = products.find(
      p => p.name === form.productName
    );

    setForm({
      ...form,
      quantity,
      totalAmount: product
        ? product.price * Number(quantity)
        : form.totalAmount
    });
  }

  async function placeOrder(e) {
    e.preventDefault();

    try {
      const response = await fetch(
        `${API}/api/orders`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            ...form,
            quantity: Number(form.quantity),
            totalAmount: Number(form.totalAmount)
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Order failed");
      }

      alert("Order placed successfully!");

      setForm({
        customerName: "",
        companyId: "",
        productName: "",
        quantity: 1,
        totalAmount: ""
      });

      await loadData();
      setPage("Orders");

    } catch (err) {
      alert(err.message);
    }
  }

  async function updateStatus(orderId, status) {
    try {
      const response = await fetch(
        `${API}/api/orders/${orderId}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ status })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Update failed");
      }

      loadData();

    } catch (err) {
      alert(err.message);
    }
  }

  async function cancelOrder(orderId) {
    if (!window.confirm("Are you sure you want to cancel this order?")) {
      return;
    }

    try {
      const response = await fetch(
        `${API}/api/orders/${orderId}/cancel`,
        { method: "PATCH" }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Cancellation failed");
      }

      alert("Order cancelled successfully");
      loadData();

    } catch (err) {
      alert(err.message);
    }
  }

  const total = orders.length;

  const pending = orders.filter(
    o => o.status === "Pending"
  ).length;

  const delivered = orders.filter(
    o => o.status === "Delivered"
  ).length;

  function companyName(order) {
    if (order.company?.companyName) {
      return order.company.companyName;
    }

    return companies.find(
      c => c.companyId === order.companyId
    )?.companyName || "—";
  }

  return (
    <div className="app">

      <aside className="sidebar">
        <h2>🏭 ManuFlow</h2>
        <p>MANUFACTURING SYSTEM</p>

        {[
          "Dashboard",
          "Companies",
          "Products",
          "Create Order",
          "Orders"
        ].map(item => (
          <button
            key={item}
            className={page === item ? "active" : ""}
            onClick={() => {
              setPage(item);
              setSelectedOrder(null);
            }}
          >
            {item}
          </button>
        ))}
      </aside>

      <main className="main">

        <header>
          <div>
            <h1>{page}</h1>
            <p>Manufacturing Order Management System</p>
          </div>

          <button onClick={loadData}>
            ↻ Refresh
          </button>
        </header>

        {error && (
          <div className="error">{error}</div>
        )}

        {page === "Dashboard" && (
          <>
            <h2>Dashboard Overview</h2>

            <div className="stats">
              <div className="stat">
                <h3>Total Orders</h3>
                <strong>{total}</strong>
              </div>

              <div className="stat">
                <h3>Companies</h3>
                <strong>{companies.length}</strong>
              </div>

              <div className="stat">
                <h3>Pending Orders</h3>
                <strong>{pending}</strong>
              </div>

              <div className="stat">
                <h3>Delivered Orders</h3>
                <strong>{delivered}</strong>
              </div>
            </div>

            <h2>Recent Orders</h2>
            <OrderTable
              orders={orders.slice(0, 5)}
              companyName={companyName}
              viewOrder={setSelectedOrder}
              updateStatus={updateStatus}
              cancelOrder={cancelOrder}
            />
          </>
        )}

        {page === "Companies" && (
          <>
            <div className="section-title">
              <h2>Manufacturing Companies</h2>
              <button onClick={registerCompanies}>
                Register 14 Companies
              </button>
            </div>

            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Company Name</th>
                  <th>Category</th>
                  <th>Location</th>
                </tr>
              </thead>

              <tbody>
                {companies.map(company => (
                  <tr key={company._id}>
                    <td>{company.companyId}</td>
                    <td>{company.companyName}</td>
                    <td>{company.category || "—"}</td>
                    <td>{company.location || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}

        {page === "Products" && (
          <>
            <h2>Product Catalogue</h2>

            <div className="products">
              {products.map(product => (
                <div className="product" key={product.name}>
                  <div className="product-icon">📦</div>
                  <h3>{product.name}</h3>
                  <p>₹{product.price.toLocaleString("en-IN")} / unit</p>
                  <button onClick={() => {
                    setForm({
                      ...form,
                      productName: product.name,
                      totalAmount: product.price * Number(form.quantity)
                    });
                    setPage("Create Order");
                  }}>
                    Order Product
                  </button>
                </div>
              ))}
            </div>

            <p className="note">
              Product catalogue prices are sample frontend prices.
              They are not fetched from a product database.
            </p>
          </>
        )}

        {page === "Create Order" && (
          <>
            <h2>Place a New Order</h2>

            <form className="form" onSubmit={placeOrder}>

              <label>Customer Name</label>
              <input
                required
                value={form.customerName}
                onChange={e =>
                  setForm({
                    ...form,
                    customerName: e.target.value
                  })
                }
                placeholder="Enter customer name"
              />

              <label>Manufacturing Company</label>
              <select
                required
                value={form.companyId}
                onChange={e =>
                  setForm({
                    ...form,
                    companyId: e.target.value
                  })
                }
              >
                <option value="">Select Company</option>

                {companies.map(company => (
                  <option
                    key={company.companyId}
                    value={company.companyId}
                  >
                    {company.companyId} - {company.companyName}
                  </option>
                ))}
              </select>

              <label>Select Product</label>
              <select
                required
                value={form.productName}
                onChange={e => selectProduct(e.target.value)}
              >
                <option value="">Select Product</option>

                {products.map(product => (
                  <option
                    key={product.name}
                    value={product.name}
                  >
                    {product.name} - ₹{product.price}
                  </option>
                ))}
              </select>

              <label>Quantity</label>
              <input
                type="number"
                min="1"
                required
                value={form.quantity}
                onChange={e => changeQuantity(e.target.value)}
              />

              <label>Total Amount (₹)</label>
              <input
                type="number"
                min="0"
                required
                value={form.totalAmount}
                onChange={e =>
                  setForm({
                    ...form,
                    totalAmount: e.target.value
                  })
                }
              />

              <button type="submit">
                Place Order
              </button>

              {!companies.length && (
                <p className="note">
                  Register companies first from the Companies page.
                </p>
              )}

            </form>
          </>
        )}

        {page === "Orders" && (
          <>
            <h2>All Manufacturing Orders</h2>

            <OrderTable
              orders={orders}
              companyName={companyName}
              viewOrder={setSelectedOrder}
              updateStatus={updateStatus}
              cancelOrder={cancelOrder}
            />
          </>
        )}

        {selectedOrder && (
          <div className="modal">
            <div className="modal-content">
              <button
                className="close"
                onClick={() => setSelectedOrder(null)}
              >
                ✕
              </button>

              <h2>Order Details</h2>

              <p><b>Order ID:</b> {selectedOrder.orderId}</p>
              <p><b>Customer:</b> {selectedOrder.customerName}</p>
              <p><b>Company:</b> {companyName(selectedOrder)}</p>
              <p><b>Product:</b> {selectedOrder.productName}</p>
              <p><b>Quantity:</b> {selectedOrder.quantity}</p>
              <p><b>Total Amount:</b> ₹{selectedOrder.totalAmount}</p>
              <p><b>Status:</b> {selectedOrder.status}</p>

              <button onClick={() => setSelectedOrder(null)}>
                Close Details
              </button>
            </div>
          </div>
        )}

      </main>
    </div>
  );
}

function OrderTable({
  orders,
  companyName,
  viewOrder,
  updateStatus,
  cancelOrder
}) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Order ID</th>
            <th>Customer</th>
            <th>Company</th>
            <th>Product</th>
            <th>Quantity</th>
            <th>Amount</th>
            <th>Status</th>
            <th>Details</th>
          </tr>
        </thead>

        <tbody>
          {orders.map(order => (
            <tr key={order._id || order.orderId}>
              <td>{order.orderId}</td>
              <td>{order.customerName}</td>
              <td>{companyName(order)}</td>
              <td>{order.productName}</td>
              <td>{order.quantity}</td>
              <td>₹{order.totalAmount}</td>
              <td>
                <select
                  value={order.status}
                  disabled={
                    order.status === "Cancelled" ||
                    order.status === "Delivered"
                  }
                  onChange={e =>
                    updateStatus(order.orderId, e.target.value)
                  }
                >
                  <option value="Pending">Pending</option>
                  <option value="Confirmed">Confirmed</option>
                  <option value="Processing">Processing</option>
                  <option value="Shipped">Shipped</option>
                  <option value="Delivered">Delivered</option>
                </select>

                {(order.status === "Pending" ||
                  order.status === "Confirmed") && (
                  <button
                    className="cancel"
                    onClick={() => cancelOrder(order.orderId)}
                  >
                    Cancel
                  </button>
                )}
              </td>
              <td>
                <button onClick={() => viewOrder(order)}>
                  View Details
                </button>
              </td>
            </tr>
          ))}

          {orders.length === 0 && (
            <tr>
              <td colSpan="8">No orders found.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export default App;
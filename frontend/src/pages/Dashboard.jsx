import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest } from "../services/api";

const ORDER_STEPS = [
  { key: "placed", label: "Order Placed" },
  { key: "preparing", label: "Preparing" },
  { key: "out_for_delivery", label: "Out for Delivery" },
  { key: "delivered", label: "Delivered" },
];

const STATUS_LABELS = {
  placed: "Placed",
  preparing: "Preparing",
  out_for_delivery: "Out for Delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

const formatDate = (dateString) => {
  if (!dateString) return "N/A";
  return new Date(dateString).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

export default function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "{}");
    } catch {
      return {};
    }
  });
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    const [profileData, ordersData] = await Promise.all([
      apiRequest("/auth/me"),
      apiRequest("/orders/my-orders"),
    ]);

    if (profileData?.user) {
      setUser(profileData.user);
      localStorage.setItem("user", JSON.stringify(profileData.user));
    }

    setOrders(Array.isArray(ordersData) ? ordersData : []);
  }, []);

  const handleRefresh = async () => {
    try {
      setLoading(true);
      setError("");
      await loadDashboard();
    } catch (err) {
      if (err.message.toLowerCase().includes("authorized") || err.message.toLowerCase().includes("token")) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login", { replace: true });
        return;
      }
      setError(err.message || "Unable to load your dashboard.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    const initDashboard = async () => {
      try {
        const [profileData, ordersData] = await Promise.all([
          apiRequest("/auth/me"),
          apiRequest("/orders/my-orders"),
        ]);

        if (!active) return;

        if (profileData?.user) {
          setUser(profileData.user);
          localStorage.setItem("user", JSON.stringify(profileData.user));
        }

        setOrders(Array.isArray(ordersData) ? ordersData : []);
      } catch (err) {
        if (!active) return;
        if (err.message.toLowerCase().includes("authorized") || err.message.toLowerCase().includes("token")) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          navigate("/login", { replace: true });
          return;
        }
        setError(err.message || "Unable to load your dashboard.");
      } finally {
        if (active) setLoading(false);
      }
    };

    initDashboard();

    return () => {
      active = false;
    };
  }, [navigate]);

  const handleViewOrder = async (orderId) => {
    try {
      setDetailLoading(true);
      const order = await apiRequest(`/orders/${orderId}`);
      setSelectedOrder(order);
    } catch (err) {
      setError(err.message || "Unable to load order details.");
    } finally {
      setDetailLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const renderOrderItemTitle = (item) => {
    if (item.pizza) {
      return item.pizza.name;
    }
    if (item.customPizza) {
      const parts = [
        item.customPizza.base?.name,
        item.customPizza.sauce?.name,
        item.customPizza.cheese?.name,
        ...(item.customPizza.vegetables || []).map((v) => v?.name),
      ].filter(Boolean);
      return parts.length > 0
        ? `Custom Pizza (${parts.join(", ")})`
        : "Custom Pizza";
    }
    return "Pizza Item";
  };

  const getStepIndex = (status) => {
    return ORDER_STEPS.findIndex((step) => step.key === status);
  };

  return (
    <main className="customer-dashboard">
      <section className="dashboard-header-bar">
        <div>
          <p className="menu-label">CUSTOMER ACCOUNT</p>
          <h1>Welcome back, {user.name || "Customer"} 🍕</h1>
          <p className="subtitle">
            Manage your profile, view order history, and track your deliveries.
          </p>
        </div>

        <div className="dashboard-header-actions">
          <Link to="/menu" className="hero-primary-btn">
            Order Pizza
          </Link>
          <button type="button" className="nav-logout" onClick={logout}>
            Logout
          </button>
        </div>
      </section>

      <section className="dashboard-summary-grid">
        <div className="dashboard-stat-card">
          <span className="stat-label">Account Name</span>
          <strong>{user.name || "Customer"}</strong>
          <small>{user.email || "Not available"}</small>
        </div>

        <div className="dashboard-stat-card">
          <span className="stat-label">Account Status</span>
          <strong>{user.isEmailVerified === false ? "Unverified" : "Verified"}</strong>
          <small>Role: {user.role || "customer"}</small>
        </div>

        <div className="dashboard-stat-card">
          <span className="stat-label">Total Orders</span>
          <strong>{orders.length}</strong>
          <small>All time PizzaHub orders</small>
        </div>
      </section>

      {error && <div className="alert error">{error}</div>}

      <section className="dashboard-orders-section">
        <div className="orders-section-header">
          <h2>Your Orders</h2>
          <button
            type="button"
            className="refresh-btn"
            onClick={handleRefresh}
            disabled={loading}
          >
            {loading ? "Refreshing..." : "Refresh Status"}
          </button>
        </div>

        {loading ? (
          <p className="menu-message">Loading your orders...</p>
        ) : orders.length === 0 ? (
          <div className="empty-cart">
            <div>🍕</div>
            <h2>No orders yet</h2>
            <p>You haven't placed any orders yet. Explore our fresh pizzas!</p>
            <Link to="/menu" className="cart-shop-button">
              Browse Menu
            </Link>
          </div>
        ) : (
          <div className="orders-list">
            {orders.map((order) => (
              <article className="order-card" key={order._id}>
                <div className="order-card-top">
                  <div>
                    <span className="order-id">
                      Order #{order._id.slice(-8).toUpperCase()}
                    </span>
                    <p className="order-date">{formatDate(order.createdAt)}</p>
                  </div>

                  <div className="order-badges">
                    <span className={`status-badge status-${order.orderStatus}`}>
                      {STATUS_LABELS[order.orderStatus] || order.orderStatus}
                    </span>
                    <span className={`payment-badge payment-${order.paymentStatus}`}>
                      Payment: {order.paymentStatus}
                    </span>
                  </div>
                </div>

                <div className="order-items-preview">
                  {order.items.map((item, idx) => (
                    <div className="order-preview-row" key={item._id || idx}>
                      <span>
                        {renderOrderItemTitle(item)} × {item.quantity}
                      </span>
                      <strong>₹{item.unitPrice * item.quantity}</strong>
                    </div>
                  ))}
                </div>

                <div className="order-card-bottom">
                  <div>
                    <span>Total Amount: </span>
                    <strong className="order-total">₹{order.totalAmount}</strong>
                  </div>

                  <button
                    type="button"
                    className="track-order-btn"
                    onClick={() => handleViewOrder(order._id)}
                  >
                    {detailLoading && selectedOrder?._id === order._id
                      ? "Loading..."
                      : "Track & View Details"}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {selectedOrder && (
        <div
          className="order-modal-backdrop"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="order-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="order-modal-header">
              <div>
                <p className="menu-label">ORDER TRACKING</p>
                <h2>Order #{selectedOrder._id.slice(-8).toUpperCase()}</h2>
                <small>Full ID: {selectedOrder._id}</small>
              </div>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setSelectedOrder(null)}
                aria-label="Close order details"
              >
                ✕
              </button>
            </div>

            {selectedOrder.orderStatus === "cancelled" ? (
              <div className="alert error" style={{ margin: "16px 0" }}>
                This order has been cancelled.
              </div>
            ) : (
              <div className="order-tracker">
                {ORDER_STEPS.map((step, index) => {
                  const currentIndex = getStepIndex(selectedOrder.orderStatus);
                  const isCompleted = index <= currentIndex;
                  const isCurrent = index === currentIndex;

                  return (
                    <div
                      key={step.key}
                      className={`tracker-step ${isCompleted ? "completed" : ""} ${
                        isCurrent ? "current" : ""
                      }`}
                    >
                      <div className="tracker-dot">{isCompleted ? "✓" : index + 1}</div>
                      <span>{step.label}</span>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="order-detail-meta">
              <p>
                <strong>Placed On:</strong> {formatDate(selectedOrder.createdAt)}
              </p>
              <p>
                <strong>Delivery Address:</strong> {selectedOrder.deliveryAddress}
              </p>
              <p>
                <strong>Payment Status:</strong>{" "}
                <span className={`payment-badge payment-${selectedOrder.paymentStatus}`}>
                  {selectedOrder.paymentStatus}
                </span>
              </p>
            </div>

            <div className="order-detail-items">
              <h3>Ordered Items</h3>
              {selectedOrder.items.map((item, idx) => (
                <div className="order-preview-row" key={item._id || idx}>
                  <span>
                    {renderOrderItemTitle(item)} × {item.quantity} (₹{item.unitPrice} each)
                  </span>
                  <strong>₹{item.unitPrice * item.quantity}</strong>
                </div>
              ))}
              <div className="order-detail-total">
                <span>Total Amount</span>
                <strong>₹{selectedOrder.totalAmount}</strong>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

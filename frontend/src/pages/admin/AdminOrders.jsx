import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "../../services/api";

const ALLOWED_TRANSITIONS = {
  placed: ["preparing", "cancelled"],
  preparing: ["out_for_delivery", "cancelled"],
  out_for_delivery: ["delivered", "cancelled"],
  delivered: [],
  cancelled: [],
};

const formatDate = (dateString) => {
  if (!dateString) return "N/A";
  return new Date(dateString).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const loadOrders = useCallback(async () => {
    const params = new URLSearchParams();
    if (search.trim()) params.append("search", search.trim());
    if (statusFilter !== "all") params.append("status", statusFilter);
    const query = params.toString();
    const data = await apiRequest(`/admin/orders${query ? `?${query}` : ""}`);
    setOrders(Array.isArray(data) ? data : []);
  }, [search, statusFilter]);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams();
    if (search.trim()) params.append("search", search.trim());
    if (statusFilter !== "all") params.append("status", statusFilter);
    const query = params.toString();

    apiRequest(`/admin/orders${query ? `?${query}` : ""}`)
      .then((data) => {
        if (active) setOrders(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        if (active) setError(err.message || "Failed to load orders.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [search, statusFilter]);

  const handleStatusUpdate = async (orderId, nextStatus) => {
    if (!nextStatus) return;
    try {
      setError("");
      setSuccess("");
      setUpdatingId(orderId);

      const res = await apiRequest(`/admin/orders/${orderId}/status`, {
        method: "PUT",
        body: JSON.stringify({ orderStatus: nextStatus }),
      });

      setSuccess(`Order status updated to "${nextStatus.replace(/_/g, " ")}".`);
      if (selectedOrder?._id === orderId && res.order) {
        setSelectedOrder(res.order);
      }
      await loadOrders();
    } catch (err) {
      setError(err.message || "Failed to update order status.");
    } finally {
      setUpdatingId(null);
    }
  };

  const renderItemTitle = (item) => {
    if (item.pizza) return item.pizza.name;
    if (item.customPizza) {
      const parts = [
        item.customPizza.base?.name,
        item.customPizza.sauce?.name,
        item.customPizza.cheese?.name,
        ...(item.customPizza.vegetables || []).map((v) => v?.name),
      ].filter(Boolean);
      return parts.length
        ? `Custom Pizza (${parts.join(", ")})`
        : "Custom Pizza";
    }
    return "Pizza Item";
  };

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <div>
          <h1>Order Management</h1>
          <p className="subtitle">View customer orders and update delivery status.</p>
        </div>
      </div>

      {error && <div className="alert error">{error}</div>}
      {success && <div className="alert success">{success}</div>}

      <section className="admin-card">
        <div className="admin-toolbar">
          <input
            type="text"
            placeholder="Search by order ID, customer, or address..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Statuses</option>
            <option value="placed">Placed</option>
            <option value="preparing">Preparing</option>
            <option value="out_for_delivery">Out for Delivery</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        {loading ? (
          <p className="admin-message">Loading orders...</p>
        ) : orders.length === 0 ? (
          <p className="admin-empty">No orders match the current filter.</p>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Total</th>
                  <th>Payment</th>
                  <th>Status</th>
                  <th>Update Status</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => {
                  const nextOptions = ALLOWED_TRANSITIONS[order.orderStatus] || [];
                  return (
                    <tr key={order._id}>
                      <td>
                        <strong>#{order._id.slice(-8).toUpperCase()}</strong>
                        <div className="table-subtext">
                          {formatDate(order.createdAt)}
                        </div>
                      </td>
                      <td>
                        <strong>{order.user?.name || "Customer"}</strong>
                        <div className="table-subtext">{order.user?.email || ""}</div>
                      </td>
                      <td>₹{order.totalAmount}</td>
                      <td>
                        <span className={`payment-badge payment-${order.paymentStatus}`}>
                          {order.paymentStatus}
                        </span>
                      </td>
                      <td>
                        <span className={`status-badge status-${order.orderStatus}`}>
                          {order.orderStatus.replace(/_/g, " ")}
                        </span>
                      </td>
                      <td>
                        {nextOptions.length === 0 ? (
                          <span className="table-subtext">Finalized</span>
                        ) : (
                          <select
                            className="admin-status-select"
                            value=""
                            disabled={updatingId === order._id}
                            onChange={(e) =>
                              handleStatusUpdate(order._id, e.target.value)
                            }
                          >
                            <option value="" disabled>
                              {updatingId === order._id
                                ? "Updating..."
                                : "Move to..."}
                            </option>
                            {nextOptions.map((st) => (
                              <option key={st} value={st}>
                                {st.replace(/_/g, " ")}
                              </option>
                            ))}
                          </select>
                        )}
                      </td>
                      <td>
                        <button
                          type="button"
                          className="refresh-btn"
                          onClick={() => setSelectedOrder(order)}
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {selectedOrder && (
        <div
          className="order-modal-backdrop"
          onClick={() => setSelectedOrder(null)}
        >
          <div className="order-modal" onClick={(e) => e.stopPropagation()}>
            <div className="order-modal-header">
              <div>
                <p className="menu-label">ORDER DETAILS</p>
                <h2>Order #{selectedOrder._id.slice(-8).toUpperCase()}</h2>
                <small>ID: {selectedOrder._id}</small>
              </div>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setSelectedOrder(null)}
              >
                ✕
              </button>
            </div>

            <div className="order-detail-meta" style={{ marginTop: "16px" }}>
              <p>
                <strong>Customer:</strong> {selectedOrder.user?.name || "Customer"} (
                {selectedOrder.user?.email || "N/A"})
              </p>
              <p>
                <strong>Placed On:</strong> {formatDate(selectedOrder.createdAt)}
              </p>
              <p>
                <strong>Delivery Address:</strong> {selectedOrder.deliveryAddress}
              </p>
              <p>
                <strong>Order Status:</strong>{" "}
                <span className={`status-badge status-${selectedOrder.orderStatus}`}>
                  {selectedOrder.orderStatus.replace(/_/g, " ")}
                </span>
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
                    {renderItemTitle(item)} × {item.quantity} (₹{item.unitPrice} each)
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
    </div>
  );
}

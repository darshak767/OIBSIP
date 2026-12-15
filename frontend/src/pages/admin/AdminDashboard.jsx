import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../../services/api";

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = async () => {
    try {
      setLoading(true);
      setError("");
      const res = await apiRequest("/admin/dashboard");
      setData(res);
    } catch (err) {
      setError(err.message || "Failed to load admin dashboard.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    apiRequest("/admin/dashboard")
      .then((res) => {
        if (active) setData(res);
      })
      .catch((err) => {
        if (active) setError(err.message || "Failed to load admin dashboard.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <p className="admin-message">Loading dashboard statistics...</p>;
  }

  if (error) {
    return (
      <div className="admin-section">
        <div className="alert error">{error}</div>
        <button type="button" className="refresh-btn" onClick={loadDashboard}>
          Retry
        </button>
      </div>
    );
  }

  const stats = data?.stats || {};
  const lowStock = data?.lowStockIngredients || [];
  const recentOrders = data?.recentOrders || [];

  const statusBreakdown = [
    { label: "Placed", count: stats.pendingOrders || 0, cls: "status-placed" },
    { label: "Preparing", count: stats.preparingOrders || 0, cls: "status-preparing" },
    { label: "Out for Delivery", count: stats.outForDeliveryOrders || 0, cls: "status-out_for_delivery" },
    { label: "Delivered", count: stats.deliveredOrders || 0, cls: "status-delivered" },
    { label: "Cancelled", count: stats.cancelledOrders || 0, cls: "status-cancelled" },
  ];

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <div>
          <h1>Dashboard Overview</h1>
          <p className="subtitle">Live store metrics from MongoDB</p>
        </div>
        <button type="button" className="refresh-btn" onClick={loadDashboard}>
          Refresh Data
        </button>
      </div>

      <section className="admin-stats-grid">
        <div className="dashboard-stat-card">
          <span className="stat-label">Total Orders</span>
          <strong>{stats.totalOrders ?? 0}</strong>
          <small>{stats.pendingOrders ?? 0} placed / pending</small>
        </div>

        <div className="dashboard-stat-card">
          <span className="stat-label">Order Value (Created)</span>
          <strong>₹{stats.createdOrderValue ?? 0}</strong>
          <small>Paid Revenue: ₹{stats.paidRevenue ?? 0} (payments pending)</small>
        </div>

        <div className="dashboard-stat-card">
          <span className="stat-label">Total Customers</span>
          <strong>{stats.totalCustomers ?? 0}</strong>
          <small>Registered customer accounts</small>
        </div>

        <div className="dashboard-stat-card">
          <span className="stat-label">Menu Pizzas</span>
          <strong>{stats.totalPizzas ?? 0}</strong>
          <small>{stats.availablePizzas ?? 0} currently available</small>
        </div>

        <div className="dashboard-stat-card">
          <span className="stat-label">Preparing Orders</span>
          <strong>{stats.preparingOrders ?? 0}</strong>
          <small>{stats.outForDeliveryOrders ?? 0} out for delivery</small>
        </div>

        <div className="dashboard-stat-card">
          <span className="stat-label">Delivered Orders</span>
          <strong>{stats.deliveredOrders ?? 0}</strong>
          <small>{stats.cancelledOrders ?? 0} cancelled</small>
        </div>

        <div className="dashboard-stat-card">
          <span className="stat-label">Low-Stock Ingredients</span>
          <strong>{stats.lowStockCount ?? 0}</strong>
          <small>{stats.unavailableIngredientsCount ?? 0} out of stock</small>
        </div>
      </section>

      <div className="admin-two-col">
        <section className="admin-card">
          <div className="admin-card-header">
            <h2>Order Status Summary</h2>
            <Link to="/admin/orders">Manage Orders →</Link>
          </div>
          <div className="status-summary-list">
            {statusBreakdown.map((row) => {
              const pct = stats.totalOrders
                ? Math.round((row.count / stats.totalOrders) * 100)
                : 0;
              return (
                <div className="status-summary-row" key={row.label}>
                  <div className="status-summary-label">
                    <span className={`status-badge ${row.cls}`}>{row.label}</span>
                    <strong>{row.count}</strong>
                  </div>
                  <div className="status-bar-track">
                    <div
                      className={`status-bar-fill ${row.cls}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="admin-card">
          <div className="admin-card-header">
            <h2>Low-Stock Alerts</h2>
            <Link to="/admin/inventory">Manage Inventory →</Link>
          </div>
          {lowStock.length === 0 ? (
            <p className="admin-empty">All ingredients are sufficiently stocked.</p>
          ) : (
            <div className="low-stock-list">
              {lowStock.map((item) => (
                <div className="low-stock-row" key={item._id}>
                  <div>
                    <strong>{item.name}</strong>
                    <small>{item.category}</small>
                  </div>
                  <span
                    className={`status-badge ${
                      item.stockQuantity === 0 ? "status-cancelled" : "status-preparing"
                    }`}
                  >
                    {item.stockQuantity === 0
                      ? "Out of stock"
                      : `${item.stockQuantity} left (min ${item.lowStockThreshold})`}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <section className="admin-card" style={{ marginTop: "24px" }}>
        <div className="admin-card-header">
          <h2>Recent Orders</h2>
          <Link to="/admin/orders">View All →</Link>
        </div>

        {recentOrders.length === 0 ? (
          <p className="admin-empty">No orders placed yet.</p>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Total</th>
                  <th>Payment</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((order) => (
                  <tr key={order._id}>
                    <td>#{order._id.slice(-8).toUpperCase()}</td>
                    <td>{order.user?.name || order.user?.email || "Customer"}</td>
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
                    <td>{new Date(order.createdAt).toLocaleDateString("en-IN")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

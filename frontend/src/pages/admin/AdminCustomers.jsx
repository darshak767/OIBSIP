import { useEffect, useState } from "react";
import { apiRequest } from "../../services/api";

export default function AdminCustomers() {
  const [customers, setCustomers] = useState([]);
  const [selectedData, setSelectedData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams();
    if (search.trim()) params.append("search", search.trim());
    const query = params.toString();

    apiRequest(`/admin/customers${query ? `?${query}` : ""}`)
      .then((data) => {
        if (active) setCustomers(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        if (active) setError(err.message || "Failed to load customers.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [search]);

  const handleViewCustomer = async (customerId) => {
    try {
      setError("");
      setDetailLoading(true);
      const data = await apiRequest(`/admin/customers/${customerId}`);
      setSelectedData(data);
    } catch (err) {
      setError(err.message || "Failed to load customer details.");
    } finally {
      setDetailLoading(false);
    }
  };

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <div>
          <h1>Customer Management</h1>
          <p className="subtitle">
            View registered customers, verification status, and order history.
          </p>
        </div>
      </div>

      {error && <div className="alert error">{error}</div>}

      <section className="admin-card">
        <div className="admin-toolbar">
          <input
            type="text"
            placeholder="Search customers by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {loading ? (
          <p className="admin-message">Loading customers...</p>
        ) : customers.length === 0 ? (
          <p className="admin-empty">No customers found.</p>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Account Status</th>
                  <th>Orders</th>
                  <th>Total Order Value</th>
                  <th>Joined</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((customer) => (
                  <tr key={customer._id}>
                    <td>
                      <strong>{customer.name}</strong>
                    </td>
                    <td>{customer.email}</td>
                    <td>
                      <span
                        className={`status-badge ${
                          customer.isEmailVerified
                            ? "status-delivered"
                            : "status-preparing"
                        }`}
                      >
                        {customer.isEmailVerified ? "Verified" : "Unverified"}
                      </span>
                    </td>
                    <td>{customer.orderCount ?? 0}</td>
                    <td>₹{customer.totalOrderValue ?? 0}</td>
                    <td>
                      {new Date(customer.createdAt).toLocaleDateString("en-IN")}
                    </td>
                    <td>
                      <button
                        type="button"
                        className="refresh-btn"
                        disabled={detailLoading}
                        onClick={() => handleViewCustomer(customer._id)}
                      >
                        View History
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {selectedData && (
        <div
          className="order-modal-backdrop"
          onClick={() => setSelectedData(null)}
        >
          <div className="order-modal" onClick={(e) => e.stopPropagation()}>
            <div className="order-modal-header">
              <div>
                <p className="menu-label">CUSTOMER PROFILE</p>
                <h2>{selectedData.customer.name}</h2>
                <small>{selectedData.customer.email}</small>
              </div>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setSelectedData(null)}
              >
                ✕
              </button>
            </div>

            <div className="order-detail-meta" style={{ marginTop: "16px" }}>
              <p>
                <strong>Account Status:</strong>{" "}
                {selectedData.customer.isEmailVerified ? "Verified" : "Unverified"}
              </p>
              <p>
                <strong>Registered On:</strong>{" "}
                {new Date(selectedData.customer.createdAt).toLocaleString("en-IN")}
              </p>
              <p>
                <strong>Total Orders:</strong> {selectedData.orders.length}
              </p>
            </div>

            <div className="order-detail-items">
              <h3>Order History</h3>
              {selectedData.orders.length === 0 ? (
                <p className="admin-empty">This customer has not placed any orders.</p>
              ) : (
                selectedData.orders.map((order) => (
                  <div className="order-preview-row" key={order._id}>
                    <span>
                      #{order._id.slice(-8).toUpperCase()} —{" "}
                      {new Date(order.createdAt).toLocaleDateString("en-IN")} (
                      {order.orderStatus.replace(/_/g, " ")})
                    </span>
                    <strong>₹{order.totalAmount}</strong>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

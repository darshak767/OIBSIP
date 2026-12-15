import { useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";

export default function AdminLayout() {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  let user;
  try {
    user = JSON.parse(localStorage.getItem("user") || "{}");
  } catch {
    user = {};
  }

  const closeSidebar = () => setSidebarOpen(false);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/admin/login", { replace: true });
  };

  return (
    <div className="admin-shell">
      <aside className={`admin-sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="admin-brand">
          <span>🍕</span>
          <div>
            <strong>PizzaHub</strong>
            <small>Admin Panel</small>
          </div>
        </div>

        <nav className="admin-nav">
          <NavLink to="/admin/dashboard" onClick={closeSidebar}>
            Dashboard
          </NavLink>
          <NavLink to="/admin/pizzas" onClick={closeSidebar}>
            Pizza Management
          </NavLink>
          <NavLink to="/admin/orders" onClick={closeSidebar}>
            Order Management
          </NavLink>
          <NavLink to="/admin/inventory" onClick={closeSidebar}>
            Inventory Management
          </NavLink>
          <NavLink to="/admin/customers" onClick={closeSidebar}>
            Customer Management
          </NavLink>
        </nav>

        <div className="admin-sidebar-footer">
          <Link to="/" className="admin-store-link" onClick={closeSidebar}>
            View Storefront ↗
          </Link>
          <button type="button" className="admin-logout-btn" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-header">
          <button
            type="button"
            className="admin-menu-btn"
            aria-label="Toggle admin sidebar"
            onClick={() => setSidebarOpen((prev) => !prev)}
          >
            {sidebarOpen ? "✕" : "☰"}
          </button>
          <div className="admin-header-title">Operations Console</div>
          <div className="admin-user-pill">
            <span>{user.name || "Administrator"}</span>
            <small>{user.email || ""}</small>
          </div>
        </header>

        <div className="admin-content">
          <Outlet />
        </div>
      </div>
    </div>
  );
}

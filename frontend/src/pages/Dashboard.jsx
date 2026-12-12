
import { Navigate, useNavigate } from "react-router-dom";

export default function Dashboard() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <div className="dashboard">
      <div className="dashboard-card">
        <div className="auth-icon">🍕</div>
        <h1>Welcome to PizzaHub!</h1>
        <p className="subtitle">
          Your authentication is working.
        </p>

        <div className="user-info">
          <p><strong>Name:</strong> {user.name || "Customer"}</p>
          <p><strong>Email:</strong> {user.email || "Not available"}</p>
          <p><strong>Role:</strong> {user.role || "customer"}</p>
        </div>

        <button className="primary-btn" onClick={logout}>
          Logout
        </button>
      </div>
    </div>
  );
}

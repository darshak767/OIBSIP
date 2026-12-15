import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { apiRequest } from "../../services/api";

export default function AdminLogin() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const existingToken = localStorage.getItem("token");
  let existingUser;
  try {
    existingUser = JSON.parse(localStorage.getItem("user") || "{}");
  } catch {
    existingUser = {};
  }

  if (existingToken && existingUser.role === "admin") {
    return <Navigate to="/admin/dashboard" replace />;
  }

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      setLoading(true);
      const data = await apiRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify(form),
      });

      if (!data.token || data.user?.role !== "admin") {
        throw new Error("Access denied. Administrator account required.");
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      navigate("/admin/dashboard", { replace: true });
    } catch (err) {
      setError(err.message || "Admin login failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <form className="auth-card" onSubmit={handleSubmit}>
        <div className="auth-icon">🛡️</div>
        <h1>Admin Portal</h1>
        <p className="subtitle">Sign in with your administrator credentials.</p>

        {error && <div className="alert error">{error}</div>}

        <label>Admin Email</label>
        <input
          name="email"
          type="email"
          placeholder="Enter admin email"
          value={form.email}
          onChange={handleChange}
          required
        />

        <label>Password</label>
        <input
          name="password"
          type="password"
          placeholder="Enter password"
          value={form.password}
          onChange={handleChange}
          required
        />

        <button className="primary-btn" disabled={loading}>
          {loading ? "Signing in..." : "Sign In to Admin Panel"}
        </button>

        <p className="auth-footer">
          Customer account? <Link to="/login">Customer Login</Link>
        </p>
      </form>
    </div>
  );
}

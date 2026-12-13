import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";

export default function Navbar() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const { cartCount } = useCart();

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
    window.location.reload();
  };

  return (
    <nav className="navbar">
      <Link to="/" className="brand">
        <span className="brand-icon">🍕</span>
        PizzaHub<span className="brand-dot">.</span>
      </Link>

      <div className="nav-links">
        <Link to="/">Home</Link>
        <a href="/menu">Our Pizzas</a>
        <Link to="/custom-pizza">Build Your Pizza</Link>
        <a href="/#why-us">About Us</a>
        <Link to="/cart">Cart ({cartCount})</Link>

        {token ? (
          <>
            <Link to="/dashboard">Dashboard</Link>
            <button className="nav-logout" onClick={logout}>
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="nav-login">
              Login
            </Link>
            <Link to="/register" className="nav-register">
              Get Started <span>→</span>
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}

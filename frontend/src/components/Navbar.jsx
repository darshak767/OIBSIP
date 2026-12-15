import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";

export default function Navbar() {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const token = localStorage.getItem("token");
  const { cartCount } = useCart();

  const closeMenu = () => setMenuOpen(false);

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    closeMenu();
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <Link to="/" className="brand" onClick={closeMenu}>
        <span className="brand-icon">🍕</span>
        PizzaHub<span className="brand-dot">.</span>
      </Link>

      <button
        type="button"
        className="nav-toggle"
        aria-label="Toggle navigation"
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen((prev) => !prev)}
      >
        {menuOpen ? "✕" : "☰"}
      </button>

      <div className={`nav-links ${menuOpen ? "open" : ""}`}>
        <NavLink to="/" end onClick={closeMenu}>
          Home
        </NavLink>
        <NavLink to="/menu" onClick={closeMenu}>
          Our Pizzas
        </NavLink>
        <NavLink to="/custom-pizza" onClick={closeMenu}>
          Build Your Pizza
        </NavLink>
        <NavLink to="/cart" onClick={closeMenu}>
          Cart ({cartCount})
        </NavLink>

        {token ? (
          <>
            <NavLink to="/dashboard" onClick={closeMenu}>
              Dashboard
            </NavLink>
            <button type="button" className="nav-logout" onClick={logout}>
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="nav-login" onClick={closeMenu}>
              Login
            </Link>
            <Link to="/register" className="nav-register" onClick={closeMenu}>
              Get Started <span>→</span>
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}


import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";

export default function Cart() {
  const {
    cartItems,
    updateQuantity,
    removeFromCart,
    cartTotal,
    clearCart,
  } = useCart();

  return (
    <main className="cart-page">
      <div className="cart-header">
        <p className="menu-label">YOUR ORDER</p>
        <h1>Shopping Cart</h1>
      </div>

      {cartItems.length === 0 ? (
        <div className="empty-cart">
          <div>🛒</div>
          <h2>Your cart is empty</h2>
          <p>Add some delicious pizzas to get started.</p>
          <Link to="/menu" className="cart-shop-button">
            Explore Pizzas
          </Link>
        </div>
      ) : (
        <div className="cart-layout">
          <section className="cart-items">
            {cartItems.map((item) => (
              <article className="cart-item" key={item.id}>
                <div className="cart-item-image">
                  {item.image ? (
                    <img src={item.image} alt={item.name} />
                  ) : (
                    "🍕"
                  )}
                </div>

                <div className="cart-item-details">
                  <h2>{item.name}</h2>
                  <p>
                    {item.type === "custom"
                      ? item.details || "Custom Pizza"
                      : "Regular Pizza"}
                  </p>

                  <strong>₹{item.unitPrice}</strong>

                  <div className="cart-quantity">
                    <button
                      type="button"
                      aria-label={`Decrease ${item.name} quantity`}
                      onClick={() =>
                        updateQuantity(item.id, item.quantity - 1)
                      }
                      disabled={item.quantity <= 1}
                    >
                      −
                    </button>

                    <span>{item.quantity}</span>

                    <button
                      type="button"
                      aria-label={`Increase ${item.name} quantity`}
                      onClick={() =>
                        updateQuantity(item.id, item.quantity + 1)
                      }
                      disabled={item.quantity >= 20}
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="cart-item-actions">
                  <strong>
                    ₹{item.unitPrice * item.quantity}
                  </strong>
                  <button
                    className="remove-cart"
                    onClick={() => removeFromCart(item.id)}
                  >
                    Remove
                  </button>
                </div>
              </article>
            ))}

            <button className="clear-cart" onClick={clearCart}>
              Clear Cart
            </button>
          </section>

          <aside className="cart-summary">
            <h2>Order Summary</h2>

            <div className="cart-summary-row">
              <span>Items</span>
              <strong>
                {cartItems.reduce(
                  (total, item) => total + item.quantity,
                  0
                )}
              </strong>
            </div>

            <div className="cart-summary-row">
              <span>Subtotal</span>
              <strong>₹{cartTotal}</strong>
            </div>

            <div className="cart-summary-row">
              <span>Delivery</span>
              <strong>Calculated at checkout</strong>
            </div>

            <div className="cart-grand-total">
              <span>Total</span>
              <strong>₹{cartTotal}</strong>
            </div>

            <Link to="/checkout" className="checkout-button">
              Proceed to Checkout
            </Link>

            <Link to="/menu" className="continue-shopping">
              Continue Shopping
            </Link>
          </aside>
        </div>
      )}
    </main>
  );
}

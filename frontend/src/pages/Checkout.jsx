
import { useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../services/api";
import { useCart } from "../context/CartContext";

function Checkout() {
  const {
    cartItems,
    cartTotal,
    clearCart,
  } = useCart();

  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [createdOrder, setCreatedOrder] = useState(null);

  const handlePlaceOrder = async (event) => {
    event.preventDefault();
    setError("");

    if (cartItems.length === 0) {
      setError("Your cart is empty.");
      return;
    }

    if (deliveryAddress.trim().length < 10) {
      setError("Please enter a complete delivery address (at least 10 characters).");
      return;
    }

    try {
      setLoading(true);

      const items = cartItems.map((item) => {
        if (item.type === "regular") {
          return {
            pizzaId: item.productKey,
            quantity: item.quantity,
          };
        }

        return {
          customPizza: item.customPizza,
          quantity: item.quantity,
        };
      });

      const response = await apiRequest("/orders", {
        method: "POST",
        body: JSON.stringify({
          items,
          deliveryAddress: deliveryAddress.trim(),
        }),
      });

      setCreatedOrder(response.order);
      clearCart();
    } catch (err) {
      setError(err.message || "Unable to create your order.");
    } finally {
      setLoading(false);
    }
  };

  if (createdOrder) {
    return (
      <main className="checkout-page">
        <div className="checkout-card">
          <h1>Order Created!</h1>
          <p>Your order has been saved successfully.</p>
          <p>
            Order ID: <strong>{createdOrder._id}</strong>
          </p>
          <p>
            Amount: <strong>₹{createdOrder.totalAmount}</strong>
          </p>
          <p>Payment is pending. Online payment will be added next.</p>
          <Link to="/dashboard">Go to Dashboard</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="checkout-page">
      <div className="checkout-card">
        <h1>Checkout</h1>

        {cartItems.length === 0 ? (
          <>
            <p>Your cart is empty.</p>
            <Link to="/menu">Browse Menu</Link>
          </>
        ) : (
          <>
            <h2>Order Summary</h2>

            {cartItems.map((item) => (
              <div className="checkout-item" key={item.id}>
                <span>
                  {item.name} × {item.quantity}
                </span>
                <strong>
                  ₹{item.unitPrice * item.quantity}
                </strong>
              </div>
            ))}

            <h3>Total: ₹{cartTotal}</h3>

            <form onSubmit={handlePlaceOrder}>
              <label htmlFor="deliveryAddress">
                Delivery Address
              </label>

              <textarea
                id="deliveryAddress"
                value={deliveryAddress}
                onChange={(event) =>
                  setDeliveryAddress(event.target.value)
                }
                placeholder="Enter your complete delivery address"
                required
                minLength={10}
                rows={4}
              />

              {error && <p className="checkout-error">{error}</p>}

              <button type="submit" disabled={loading}>
                {loading ? "Creating Order..." : "Place Order"}
              </button>
            </form>

            <Link to="/cart">Back to Cart</Link>
          </>
        )}
      </div>
    </main>
  );
}

export default Checkout;

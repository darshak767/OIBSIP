
/* eslint-disable react-refresh/only-export-components */

import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState(() => {
    try {
      const savedCart = localStorage.getItem("pizzahub-cart");
      return savedCart ? JSON.parse(savedCart) : [];
    } catch {
      return [];
    }
  });

  // Save cart whenever it changes.
  useEffect(() => {
    localStorage.setItem("pizzahub-cart", JSON.stringify(cartItems));
  }, [cartItems]);

  // Add a pizza or custom pizza.
  const addToCart = (item) => {
    setCartItems((previous) => {
      const existingItem = item.productKey
        ? previous.find(
            (cartItem) => cartItem.productKey === item.productKey
          )
        : null;

      if (existingItem) {
        return previous.map((cartItem) =>
          cartItem.id === existingItem.id
            ? { ...cartItem, quantity: cartItem.quantity + 1 }
            : cartItem
        );
      }

      return [
        ...previous,
        {
          ...item,
          id: `${Date.now()}-${Math.random()}`,
          quantity: 1,
        },
      ];
    });
  };

  // Change item quantity.
  const updateQuantity = (id, quantity) => {
    if (quantity < 1 || quantity > 20) return;

    setCartItems((previous) =>
      previous.map((item) =>
        item.id === id ? { ...item, quantity } : item
      )
    );
  };

  // Remove an item.
  const removeFromCart = (id) => {
    setCartItems((previous) =>
      previous.filter((item) => item.id !== id)
    );
  };

  // Empty the cart.
  const clearCart = () => {
    setCartItems([]);
  };

  // Calculate total quantity and amount.
  const cartCount = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const cartTotal = cartItems.reduce(
    (total, item) => total + item.unitPrice * item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        cartCount,
        cartTotal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used inside CartProvider.");
  }

  return context;
}

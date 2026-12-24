import { createContext, useCallback, useContext, useState, useEffect } from "react";
import { toList } from "../lib/format";
import { useAuth } from "./AuthContext";

const CartContext = createContext();
const GUEST_KEY = "kalasetu_cart:guest";
const keyFor = (user) => (user ? `kalasetu_cart:${user._id}` : GUEST_KEY);

// Older versions kept one cart for everybody who used this browser
localStorage.removeItem("kalasetu_cart");

const loadCart = (key) => {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    return Array.isArray(saved) ? saved : [];
  } catch (e) {
    console.error("Failed to parse cart from localStorage", e);
    return [];
  }
};

const stockLimit = (item) => item.stock ?? 999;

/** Add a guest's items to the cart the account already had. */
const mergeCarts = (saved, guest) => {
  const merged = new Map(saved.map((item) => [item._id, item]));
  guest.forEach((item) => {
    const quantity = (merged.get(item._id)?.quantity || 0) + item.quantity;
    merged.set(item._id, { ...item, quantity: Math.max(1, Math.min(quantity, stockLimit(item))) });
  });
  return [...merged.values()];
};

/**
 * Every account has its own cart, and so do visitors who are not signed in.
 * Signing in moves the visitor's items into the account; signing out leaves
 * the account's cart saved for next time and starts from an empty one.
 */
export const CartProvider = ({ children }) => {
  const { user } = useAuth();
  const key = keyFor(user);
  const [cart, setCart] = useState(() => ({ key: GUEST_KEY, items: loadCart(GUEST_KEY) }));

  // Switch during render, so one person's cart is never shown to another
  let current = cart;
  if (cart.key !== key) {
    const saved = loadCart(key);
    current = { key, items: cart.key === GUEST_KEY ? mergeCarts(saved, cart.items) : saved };
    setCart(current);
  }
  const cartItems = current.items;

  const setCartItems = useCallback(
    (update) => setCart((prev) => ({ ...prev, items: typeof update === "function" ? update(prev.items) : update })),
    [setCart]
  );

  useEffect(() => {
    try {
      localStorage.setItem(cart.key, JSON.stringify(cart.items));
      // Those items now belong to the account
      if (cart.key !== GUEST_KEY) localStorage.removeItem(GUEST_KEY);
    } catch (e) {
      console.error("Failed to save cart to localStorage", e);
    }
  }, [cart]);

  // Follow changes made to this cart in another tab
  useEffect(() => {
    const onStorage = (event) => {
      if (event.key === key) setCart({ key, items: loadCart(key) });
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [key]);

  const addToCart = (product, quantity = 1) => {
    setCartItems((prev) => {
      const limit = stockLimit(product);
      if (prev.some((item) => item._id === product._id)) {
        return prev.map((item) =>
          item._id === product._id
            ? { ...item, stock: product.stock, quantity: Math.min(item.quantity + quantity, limit) }
            : item
        );
      }
      return [
        ...prev,
        {
          _id: product._id,
          title: product.title,
          price: Number(product.price),
          image: toList(product.image)[0] || "",
          category: product.category,
          artForm: product.artForm,
          stock: product.stock,
          artisan: product.artistId,
          quantity: Math.min(quantity, limit),
        },
      ];
    });
  };

  const removeFromCart = (productId) => {
    setCartItems((prev) => prev.filter((item) => item._id !== productId));
  };

  const updateQuantity = (productId, newQuantity) => {
    if (newQuantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCartItems((prev) =>
      prev.map((item) =>
        item._id === productId
          ? { ...item, quantity: Math.min(newQuantity, stockLimit(item)) }
          : item
      )
    );
  };

  // The cart lives in the browser, so prices and stock can go stale. Pieces that
  // sold out or were removed stay visible with stock 0 rather than vanishing.
  const syncCart = useCallback((products) => {
    const catalogue = new Map(products.map((product) => [product._id, product]));
    setCartItems((prev) =>
      prev.map((item) => {
        const live = catalogue.get(item._id);
        if (!live) return { ...item, stock: 0 };
        return {
          ...item,
          title: live.title,
          price: Number(live.price),
          image: toList(live.image)[0] || "",
          stock: live.stock,
          quantity: Math.max(1, Math.min(item.quantity, stockLimit(live))),
        };
      })
    );
  }, [setCartItems]);

  const clearCart = () => setCartItems([]);

  const available = cartItems.filter((item) => stockLimit(item) > 0);
  const totalItems = cartItems.reduce((acc, item) => acc + item.quantity, 0);
  const total = available.reduce((acc, item) => acc + item.price * item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        updateQuantity,
        removeFromCart,
        syncCart,
        clearCart,
        totalItems,
        total,
        hasUnavailable: available.length < cartItems.length,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);

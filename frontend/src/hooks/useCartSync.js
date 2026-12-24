import { useEffect } from "react";
import { useCart } from "../context/CartContext";
import { useApi } from "./useApi";

/** Bring saved cart prices and stock in line with the live catalogue. */
export function useCartSync() {
  const { syncCart } = useCart();
  const { data } = useApi("/products");

  useEffect(() => {
    if (data?.products) syncCart(data.products);
  }, [data, syncCart]);
}

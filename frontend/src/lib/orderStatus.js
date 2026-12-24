export const ORDER_STATUSES = {
  pending: {
    label: "Pending",
    light: "bg-amber-50 text-amber-800 border-amber-200",
    dark: "bg-amber-500/10 text-amber-300 border-amber-500/30",
  },
  confirmed: {
    label: "Confirmed",
    light: "bg-blue-50 text-blue-800 border-blue-200",
    dark: "bg-blue-500/10 text-blue-300 border-blue-500/30",
  },
  shipped: {
    label: "Shipped",
    light: "bg-purple-50 text-purple-800 border-purple-200",
    dark: "bg-purple-500/10 text-purple-300 border-purple-500/30",
  },
  delivered: {
    label: "Delivered",
    light: "bg-emerald-50 text-emerald-800 border-emerald-200",
    dark: "bg-emerald-500/10 text-emerald-300 border-emerald-500/30",
  },
  cancelled: {
    label: "Cancelled",
    light: "bg-red-50 text-red-800 border-red-200",
    dark: "bg-red-500/10 text-red-300 border-red-500/30",
  },
};

// The normal path of an order; "cancelled" sits outside it
export const ORDER_STEPS = ["pending", "confirmed", "shipped", "delivered"];

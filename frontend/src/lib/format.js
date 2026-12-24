export const formatPrice = (value) => `₹${(Number(value) || 0).toLocaleString("en-IN")}`;

export const formatDate = (value) =>
  new Date(value).toLocaleDateString("en-IN", { year: "numeric", month: "short", day: "numeric" });

export const pluralize = (count, word) => `${count} ${word}${count === 1 ? "" : "s"}`;

export const shortOrderId = (id = "") => `#${id.slice(-8).toUpperCase()}`;

// The API stores lists, but older records may hold a single string
export const toList = (value) => (Array.isArray(value) ? value : [value]).filter(Boolean);

export const splitCommas = (text) => text.split(",").map((part) => part.trim()).filter(Boolean);

export const getErrorMessage = (err, fallback) => {
  if (!err?.response) return "Unable to reach the server. Please check your connection and try again.";
  // 5xx messages are internal details that mean nothing to a visitor
  if (err.response.status >= 500) return fallback;
  return err.response.data?.message || fallback;
};

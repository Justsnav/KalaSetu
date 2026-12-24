import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { ShieldCheck, Lock, Wallet } from "lucide-react";
import Page, { BackLink, PageHeader } from "../components/Page";
import SafeImage from "../components/SafeImage";
import { Field } from "../components/Field";
import { Alert, Spinner } from "../components/Feedback";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { useCartSync } from "../hooks/useCartSync";
import { formatPrice, getErrorMessage } from "../lib/format";
import api from "../api/axios";

const Checkout = () => {
  const { cartItems, total, clearCart, hasUnavailable } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  useCartSync();

  const [address, setAddress] = useState({
    fullName: user.name || "",
    phone: user.phone || "",
    address: user.address?.street || "",
    city: user.address?.city || "",
    state: user.address?.state || "",
    pincode: user.address?.pincode || "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [placed, setPlaced] = useState(false);
  const [error, setError] = useState("");

  // Placing the order empties the cart, so that must not count as an empty checkout
  if (!placed && (cartItems.length === 0 || hasUnavailable)) {
    return <Navigate to="/cart" replace />;
  }

  const bind = (name) => ({
    name,
    value: address[name],
    onChange: (e) => {
      setAddress((prev) => ({ ...prev, [name]: e.target.value }));
      setError("");
    },
    tone: "light",
    required: true,
  });

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const response = await api.post("/orders", {
        items: cartItems.map((item) => ({
          product: item._id,
          quantity: item.quantity,
          title: item.title,
        })),
        shippingAddress: Object.fromEntries(
          Object.entries(address).map(([key, value]) => [key, value.trim()])
        ),
      });
      setPlaced(true);
      clearCart();
      navigate(`/order-success/${response.data.order._id}`, { replace: true });
    } catch (err) {
      console.error("Order placement error:", err);
      setError(getErrorMessage(err, "Failed to place order. Please try again."));
      setSubmitting(false);
    }
  };

  return (
    <Page title="Checkout" width="max-w-[1200px]">
      <BackLink to="/cart">Back to Cart</BackLink>
      <PageHeader eyebrow="Final Step" title="Secure Checkout" />

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="space-y-6 lg:col-span-7">
          <section className="panel-light p-6 md:p-8">
            <h2 className="border-b border-line-soft pb-4 font-display text-4xl text-bark-deep">Delivery Address</h2>
            <div className="mt-6 space-y-5">
              <Field {...bind("fullName")} label="Full Name" autoComplete="name" placeholder="e.g. Priya Sharma" />
              <Field
                {...bind("phone")}
                label="Phone Number"
                type="tel"
                autoComplete="tel"
                pattern="[0-9+\s\-]{10,16}"
                title="Enter a phone number with at least 10 digits"
                placeholder="e.g. +91 98765 43210"
              />
              <Field
                {...bind("address")}
                label="Street Address"
                as="textarea"
                rows={3}
                autoComplete="street-address"
                placeholder="House / Flat / Building No., Street / Area"
              />
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                <Field {...bind("city")} label="City" autoComplete="address-level2" placeholder="e.g. Jaipur" />
                <Field {...bind("state")} label="State" autoComplete="address-level1" placeholder="e.g. Rajasthan" />
                <Field
                  {...bind("pincode")}
                  label="Pincode"
                  inputMode="numeric"
                  autoComplete="postal-code"
                  pattern="[1-9][0-9]{5}"
                  title="Enter a 6-digit pincode"
                  placeholder="e.g. 302001"
                />
              </div>
            </div>
          </section>

          <section className="panel-light p-6 md:p-8">
            <h2 className="border-b border-line-soft pb-4 font-display text-4xl text-bark-deep">Payment Method</h2>
            <div className="mt-5 flex items-start gap-4 rounded-xl border border-clay/30 bg-clay/5 p-4">
              <Wallet size={20} className="mt-0.5 shrink-0 text-clay" />
              <div>
                <p className="text-sm font-semibold">Cash on Delivery</p>
                <p className="mt-1 text-sm leading-relaxed text-stone">
                  No payment is taken now. Your order is verified directly with the artisan first.
                </p>
              </div>
            </div>
          </section>
        </div>

        <aside className="lg:col-span-5">
          <div className="panel-light p-6 lg:sticky lg:top-28">
            <h2 className="border-b border-line-soft pb-4 font-display text-4xl text-bark-deep">Order Review</h2>

            <ul className="mt-4 max-h-[300px] divide-y divide-line-soft overflow-y-auto pr-2">
              {cartItems.map((item) => (
                <li key={item._id} className="flex items-center gap-3 py-3 first:pt-0">
                  <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-line bg-linen">
                    <SafeImage src={item.image} alt="" fallback="Art" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-lg">{item.title}</p>
                    <p className="text-xs text-stone">Qty: {item.quantity}</p>
                  </div>
                  <p className="shrink-0 text-sm font-semibold">{formatPrice(item.price * item.quantity)}</p>
                </li>
              ))}
            </ul>

            <dl className="mt-4 space-y-2 border-t border-line-soft pt-4 text-sm text-stone">
              <div className="flex justify-between">
                <dt>Subtotal</dt>
                <dd>{formatPrice(total)}</dd>
              </div>
              <div className="flex justify-between">
                <dt>Shipping</dt>
                <dd className="text-emerald-700">Free</dd>
              </div>
              <div className="flex items-baseline justify-between border-t border-line-soft pt-3 text-base font-bold text-bark-deep">
                <dt>Total Amount</dt>
                <dd className="font-display text-4xl text-clay">{formatPrice(total)}</dd>
              </div>
            </dl>

            <Alert tone="light" className="mt-5">{error}</Alert>

            <button type="submit" disabled={submitting} className="btn btn-ink mt-6 w-full py-4">
              {submitting ? <Spinner /> : <Lock size={16} />}
              {submitting ? "Placing Order..." : "Place Order"}
            </button>
            <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-stone">
              <ShieldCheck size={14} className="text-clay" /> Secure Handmade Order Commitment
            </p>
          </div>
        </aside>
      </form>
    </Page>
  );
};

export default Checkout;

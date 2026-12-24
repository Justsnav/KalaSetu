import { Link, useNavigate } from "react-router-dom";
import { Trash2, ShoppingBag, ArrowRight, ShieldCheck, Sparkles } from "lucide-react";
import Page, { BackLink, PageHeader } from "../components/Page";
import QuantityStepper from "../components/QuantityStepper";
import SafeImage from "../components/SafeImage";
import { Alert, EmptyState, Loader } from "../components/Feedback";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useCartSync } from "../hooks/useCartSync";
import { formatPrice, pluralize } from "../lib/format";

const CartItem = ({ item }) => {
  const { updateQuantity, removeFromCart } = useCart();
  const maxStock = item.stock ?? 999;
  const unavailable = maxStock <= 0;

  return (
    <li className="panel-light flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between">
      <div className={`flex min-w-0 items-center gap-4 ${unavailable ? "opacity-60" : ""}`}>
        <Link
          to={`/products/${item._id}`}
          tabIndex={-1}
          aria-hidden="true"
          className="h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-line bg-linen"
        >
          <SafeImage src={item.image} alt="" />
        </Link>
        <div className="min-w-0">
          <p className="font-mono text-xs uppercase text-clay">{item.category || "Handmade"}</p>
          <Link
            to={`/products/${item._id}`}
            className="line-clamp-2 font-display text-2xl text-bark-deep transition hover:text-clay"
          >
            {item.title}
          </Link>
          <p className="mt-1 text-xs text-stone">{formatPrice(item.price)} each</p>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-line-soft pt-4 sm:gap-4 sm:border-t-0 sm:pt-0">
        {unavailable ? (
          <span className="text-sm font-medium text-red-700">No longer available</span>
        ) : (
          <>
            <QuantityStepper
              value={item.quantity}
              max={maxStock}
              onChange={(quantity) => updateQuantity(item._id, quantity)}
              label={`Quantity of ${item.title}`}
            />
            <p className="flex-1 text-right sm:min-w-[90px] font-display text-2xl text-bark-deep">
              {formatPrice(item.price * item.quantity)}
            </p>
          </>
        )}
        <button
          onClick={() => removeFromCart(item._id)}
          aria-label={`Remove ${item.title}`}
          title="Remove"
          className="rounded-lg p-2 text-ash transition hover:bg-red-50 hover:text-red-600"
        >
          <Trash2 size={18} />
        </button>
      </div>
    </li>
  );
};

const Cart = () => {
  const { cartItems, total, totalItems, hasUnavailable } = useCart();
  const { loading: checkingSession } = useAuth();
  const navigate = useNavigate();
  useCartSync();

  // Until we know who is signed in, we don't know whose cart to show
  if (checkingSession) {
    return <Page title="Your Cart"><Loader>Opening your cart...</Loader></Page>;
  }

  return (
    <Page title="Your Cart">
      <PageHeader eyebrow="Shopping Bag" title="Your Cart">{pluralize(totalItems, "item")}</PageHeader>

      {cartItems.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title="Your cart is waiting for something special."
          action={
            <Link to="/marketplace" className="btn btn-ink">
              <Sparkles size={16} /> Explore Marketplace
            </Link>
          }
        >
          Explore authentic creations handcrafted by master Indian artisans and discover the stories behind them.
        </EmptyState>
      ) : (
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-8">
            <ul className="mb-8 space-y-4">
              {cartItems.map((item) => <CartItem key={item._id} item={item} />)}
            </ul>
            <BackLink to="/marketplace">Continue Shopping</BackLink>
          </div>

          <aside className="lg:col-span-4">
            <div className="panel-light p-6 lg:sticky lg:top-28">
              <h2 className="border-b border-line-soft pb-4 font-display text-4xl text-bark-deep">Order Summary</h2>
              <dl className="mt-5 space-y-3 text-sm text-stone">
                <div className="flex justify-between">
                  <dt>Subtotal</dt>
                  <dd className="font-medium text-bark">{formatPrice(total)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt>Shipping</dt>
                  <dd className="font-medium text-emerald-700">Free</dd>
                </div>
                <div className="flex items-baseline justify-between border-t border-line-soft pt-4 text-base font-bold text-bark-deep">
                  <dt>Total</dt>
                  <dd className="font-display text-4xl text-clay">{formatPrice(total)}</dd>
                </div>
              </dl>

              {hasUnavailable && (
                <Alert tone="light" className="mt-5">
                  Some pieces are no longer available. Remove them to continue.
                </Alert>
              )}

              <button
                onClick={() => navigate("/checkout")}
                disabled={hasUnavailable}
                className="btn btn-ink mt-6 w-full py-4"
              >
                Proceed to Checkout <ArrowRight size={17} />
              </button>

              <div className="mt-6 rounded-xl bg-paper p-4 text-xs leading-relaxed text-stone">
                <p className="flex items-center gap-2 font-medium text-bark">
                  <ShieldCheck size={16} className="text-clay" /> Direct from Master Artisans
                </p>
                <p className="mt-2">Your purchase directly supports the craftspeople who made your pieces.</p>
              </div>
            </div>
          </aside>
        </div>
      )}
    </Page>
  );
};

export default Cart;

import { Link } from "react-router-dom";
import { Check, Clock, MapPin, Package, Sparkles } from "lucide-react";
import Page, { PageHeader } from "../components/Page";
import SafeImage from "../components/SafeImage";
import StatusBadge from "../components/StatusBadge";
import { EmptyState, ErrorState, Loader } from "../components/Feedback";
import { useApi } from "../hooks/useApi";
import { ORDER_STATUSES, ORDER_STEPS } from "../lib/orderStatus";
import { formatDate, formatPrice, pluralize, shortOrderId } from "../lib/format";

const OrderProgress = ({ status }) => {
  const current = ORDER_STEPS.indexOf(status);
  if (current === -1) return null;

  return (
    <ol aria-label="Order progress" className="flex border-b border-line-soft py-6">
      {ORDER_STEPS.map((step, index) => {
        const done = index <= current;
        return (
          <li
            key={step}
            aria-current={index === current ? "step" : undefined}
            className="relative flex flex-1 flex-col items-center"
          >
            {index > 0 && (
              <span className={`absolute right-1/2 top-3.5 h-0.5 w-full ${done ? "bg-clay" : "bg-line"}`} />
            )}
            <span
              className={`relative z-10 flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold ${
                done ? "bg-clay text-white" : "border border-line bg-white text-stone"
              }`}
            >
              {done ? <Check size={14} /> : index + 1}
            </span>
            <span className={`mt-2 text-[11px] sm:text-xs ${done ? "font-medium text-bark" : "text-stone"}`}>
              {ORDER_STATUSES[step].label}
            </span>
          </li>
        );
      })}
    </ol>
  );
};

const OrderCard = ({ order }) => {
  const { shippingAddress: ship } = order;

  return (
    <article className="panel-light p-6 md:p-8">
      <header className="flex flex-col justify-between gap-4 border-b border-line-soft pb-5 sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="font-mono text-sm font-semibold text-bark-deep">Order {shortOrderId(order._id)}</h2>
            <StatusBadge status={order.status} />
          </div>
          <p className="mt-1.5 flex items-center gap-1 text-xs text-stone">
            <Clock size={12} /> Placed on {formatDate(order.createdAt)}
          </p>
        </div>
        <div className="sm:text-right">
          <p className="text-xs text-stone">Order Total</p>
          <p className="font-display text-4xl text-clay">{formatPrice(order.totalAmount)}</p>
        </div>
      </header>

      <OrderProgress status={order.status} />

      <ul className="divide-y divide-line-soft py-5">
        {order.items.map((item) => (
          <li key={item._id} className="flex items-center gap-4 py-3 first:pt-0 last:pb-0">
            <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-line bg-linen">
              <SafeImage src={item.image} alt="" fallback="Item" />
            </div>
            <div className="min-w-0 flex-1">
              <Link
                to={`/products/${item.product}`}
                className="block truncate font-display text-2xl text-bark-deep transition hover:text-clay"
              >
                {item.title}
              </Link>
              <p className="text-xs text-stone">
                Qty {item.quantity} • {formatPrice(item.price)} each
              </p>
              {item.artisan?.name && (
                <p className="text-xs text-stone">
                  By{" "}
                  <Link to={`/artisans/${item.artisan._id}`} className="font-medium text-clay hover:underline">
                    {item.artisan.name}
                  </Link>
                </p>
              )}
            </div>
            <p className="shrink-0 font-display text-bark-deep">
              {formatPrice(item.price * item.quantity)}
            </p>
          </li>
        ))}
      </ul>

      {ship && (
        <footer className="flex items-start gap-2 border-t border-line-soft pt-4 text-xs leading-relaxed text-stone">
          <MapPin size={14} className="mt-0.5 shrink-0 text-clay" />
          <span>
            Shipping to <strong className="text-bark">{ship.fullName}</strong>, {ship.address}, {ship.city},{" "}
            {ship.state} {ship.pincode} • {ship.phone}
          </span>
        </footer>
      )}
    </article>
  );
};

const BuyerOrders = () => {
  const { data, loading, error, reload } = useApi("/orders", "Failed to load your orders.");
  const orders = data?.orders || [];

  return (
    <Page title="My Orders" width="max-w-[1200px]">
      <PageHeader eyebrow="Order History" title="My Orders">
        {data && pluralize(orders.length, "order")}
      </PageHeader>

      {loading && <Loader>Loading order history...</Loader>}
      {error && <ErrorState message={error} onRetry={reload} />}

      {data && orders.length === 0 && (
        <EmptyState
          icon={Package}
          title="Your journey hasn't begun yet."
          action={
            <Link to="/marketplace" className="btn btn-ink">
              <Sparkles size={16} /> Explore Marketplace
            </Link>
          }
        >
          You haven't placed any orders yet. Discover timeless handcrafted creations and support Indian artisans.
        </EmptyState>
      )}

      <div className="space-y-6">
        {orders.map((order) => <OrderCard key={order._id} order={order} />)}
      </div>
    </Page>
  );
};

export default BuyerOrders;

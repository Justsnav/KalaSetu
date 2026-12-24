import { useState } from "react";
import { Clock, MapPin, ShoppingBag } from "lucide-react";
import Page, { BackLink, PageHeader } from "../components/Page";
import ConfirmDialog from "../components/ConfirmDialog";
import SafeImage from "../components/SafeImage";
import StatusBadge from "../components/StatusBadge";
import { EmptyState, ErrorState, Loader } from "../components/Feedback";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { useApi } from "../hooks/useApi";
import { ORDER_STATUSES } from "../lib/orderStatus";
import { formatDate, formatPrice, getErrorMessage, pluralize, shortOrderId } from "../lib/format";
import api from "../api/axios";

const OrderCard = ({ order, items, updating, onStatusChange }) => {
  const { shippingAddress: ship } = order;
  const revenue = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <article className="panel-dark p-6 md:p-8">
      <header className="flex flex-col justify-between gap-4 border-b border-white/[0.06] pb-5 sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="font-mono text-sm font-semibold">Order {shortOrderId(order._id)}</h2>
            <StatusBadge status={order.status} tone="dark" />
          </div>
          <p className="mt-1.5 flex items-center gap-1 text-xs text-ash">
            <Clock size={12} /> Received on {formatDate(order.createdAt)}
          </p>
        </div>

        <label className="flex items-center gap-3 text-xs text-ash">
          Update Status
          <select
            value={order.status}
            // Cancelling is final, because the pieces go back on sale
            disabled={updating || order.status === "cancelled"}
            onChange={(e) => onStatusChange(order, e.target.value)}
            className="field-dark w-auto py-2.5 text-xs font-semibold disabled:opacity-50"
          >
            {Object.entries(ORDER_STATUSES).map(([value, { label }]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </label>
      </header>

      <ul className="divide-y divide-white/[0.06] py-5">
        {items.map((item) => (
          <li key={item._id} className="flex items-center gap-4 py-3 first:pt-0 last:pb-0">
            <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-white/[0.08] bg-panel-deep">
              <SafeImage src={item.image} alt="" fallback="Item" />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="truncate font-display text-2xl">{item.title}</h3>
              <p className="text-xs text-ash">
                Qty: <strong className="text-cream">{item.quantity}</strong> • {formatPrice(item.price)} each
              </p>
            </div>
            <p className="shrink-0 font-display text-gold">{formatPrice(item.price * item.quantity)}</p>
          </li>
        ))}
      </ul>

      <footer className="flex flex-col justify-between gap-4 border-t border-white/[0.06] pt-5 text-sm text-ash sm:flex-row sm:items-end">
        {ship && (
          <address className="flex items-start gap-2 not-italic leading-relaxed">
            <MapPin size={15} className="mt-1 shrink-0 text-gold" />
            <span>
              <strong className="text-cream">{ship.fullName}</strong> •{" "}
              <a href={`tel:${ship.phone}`} className="text-gold hover:text-gold-light">{ship.phone}</a>
              <br />
              {ship.address}, {ship.city}, {ship.state} {ship.pincode}
            </span>
          </address>
        )}
        <p className="shrink-0">
          Your Revenue: <strong className="font-display text-2xl text-cream">{formatPrice(revenue)}</strong>
        </p>
      </footer>
    </article>
  );
};

const ArtisanOrders = () => {
  const { user } = useAuth();
  const showToast = useToast();
  const { data, loading, error, reload, updateData } = useApi("/orders", "Failed to load customer orders.");
  const orders = data?.orders || [];

  const [filter, setFilter] = useState("all");
  const [updatingId, setUpdatingId] = useState(null);
  const [cancelling, setCancelling] = useState(null);

  const visible = filter === "all" ? orders : orders.filter((order) => order.status === filter);

  const updateStatus = async (order, status) => {
    setUpdatingId(order._id);
    try {
      await api.patch(`/orders/${order._id}/status`, { status });
      updateData((prev) => ({
        ...prev,
        orders: prev.orders.map((o) => (o._id === order._id ? { ...o, status } : o)),
      }));
      showToast(`Order ${shortOrderId(order._id)} is now ${ORDER_STATUSES[status].label.toLowerCase()}.`);
    } catch (err) {
      console.error("Failed to update status:", err);
      showToast(getErrorMessage(err, "Failed to update order status."), "error");
    } finally {
      setUpdatingId(null);
      setCancelling(null);
    }
  };

  const handleStatusChange = (order, status) => {
    if (status === "cancelled") setCancelling(order);
    else updateStatus(order, status);
  };

  return (
    <Page title="Customer Orders" tone="dark" width="max-w-[1300px]">
      <BackLink to="/artisan/dashboard" tone="dark">Back to Dashboard</BackLink>
      <PageHeader eyebrow="Customer Orders" title="Manage Workshop Orders" tone="dark">
        {data && pluralize(orders.length, "order")}
      </PageHeader>

      {loading && <Loader tone="dark">Loading customer orders...</Loader>}
      {error && <ErrorState tone="dark" message={error} onRetry={reload} />}

      {data && orders.length === 0 && (
        <EmptyState icon={ShoppingBag} tone="dark" title="No orders yet">
          When buyers order your handcrafted creations, they will appear here with shipping details and status
          controls.
        </EmptyState>
      )}

      {orders.length > 0 && (
        <>
          <div role="group" aria-label="Filter by status" className="mb-6 flex flex-wrap gap-2">
            {["all", ...Object.keys(ORDER_STATUSES)].map((status) => {
              const count = status === "all" ? orders.length : orders.filter((o) => o.status === status).length;
              return (
                <button
                  key={status}
                  onClick={() => setFilter(status)}
                  aria-pressed={filter === status}
                  className={`rounded-full border px-4 py-2 text-xs font-medium transition ${
                    filter === status
                      ? "border-gold/50 bg-gold/10 text-gold-light"
                      : "border-white/[0.08] text-ash hover:border-white/20 hover:text-cream"
                  }`}
                >
                  {ORDER_STATUSES[status]?.label || "All"} ({count})
                </button>
              );
            })}
          </div>

          <div className="space-y-6">
            {visible.length === 0 && (
              <p className="py-16 text-center text-sm text-ash">
                No {ORDER_STATUSES[filter].label.toLowerCase()} orders.
              </p>
            )}
            {visible.map((order) => (
              <OrderCard
                key={order._id}
                order={order}
                // An order can include other artisans' pieces; show only this artisan's
                items={order.items.filter((item) => (item.artisan?._id ?? item.artisan) === user._id)}
                updating={updatingId === order._id}
                onStatusChange={handleStatusChange}
              />
            ))}
          </div>
        </>
      )}

      <ConfirmDialog
        open={Boolean(cancelling)}
        title="Cancel this order?"
        confirmLabel="Cancel Order"
        busy={Boolean(updatingId)}
        onConfirm={() => updateStatus(cancelling, "cancelled")}
        onClose={() => setCancelling(null)}
      >
        The buyer will see order {shortOrderId(cancelling?._id)} as cancelled, and the pieces go back on sale. This cannot be undone.
      </ConfirmDialog>
    </Page>
  );
};

export default ArtisanOrders;

import { useParams, Link } from "react-router-dom";
import { CheckCircle2, ArrowRight, Package } from "lucide-react";
import Page from "../components/Page";
import { ErrorState, Loader } from "../components/Feedback";
import { useAuth } from "../context/AuthContext";
import { useApi } from "../hooks/useApi";
import { formatPrice, pluralize, shortOrderId } from "../lib/format";

const OrderSuccess = () => {
  const { id } = useParams();
  const { user } = useAuth();
  // Load the real order, so this page never confirms one that doesn't exist
  const { data, loading, error, reload } = useApi(`/orders/${id}`, "We could not find this order.");
  const order = data?.order;

  return (
    <Page title="Order Confirmed" width="max-w-2xl">
      {loading && <Loader>Confirming your order...</Loader>}
      {error && <ErrorState message={error} onRetry={reload} />}

      {order && (
        <div className="panel-light my-4 p-7 text-center md:my-8 md:p-12">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border border-emerald-200 bg-emerald-50 text-emerald-600">
            <CheckCircle2 size={44} />
          </div>
          <p className="eyebrow mt-6 text-clay">Order Received</p>
          <h1 className="mt-2 font-display text-5xl text-bark-deep md:text-7xl">
            Thank You for Supporting Indian Craftsmanship
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-stone">
            Your order has been sent directly to the artisan workshop. Every creation will be prepared with
            authentic care.
          </p>

          <dl className="mt-8 divide-y divide-line rounded-2xl border border-line bg-paper px-5 text-sm">
            {[
              ["Order reference", <span key="id" className="font-mono">{shortOrderId(order._id)}</span>],
              ["Items", pluralize(order.items.reduce((sum, item) => sum + item.quantity, 0), "piece")],
              ["Total, cash on delivery", formatPrice(order.totalAmount)],
              ["Delivering to", `${order.shippingAddress.city}, ${order.shippingAddress.state}`],
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between gap-4 py-3.5">
                <dt className="text-left text-stone">{label}</dt>
                <dd className="text-right font-semibold text-bark-deep">{value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            {/* For artisans, the orders API lists sales rather than purchases */}
            {user.role !== "artisan" && (
              <Link to="/orders" className="btn btn-ink">
                <Package size={16} /> View My Orders
              </Link>
            )}
            <Link to="/marketplace" className="btn btn-ghost-light">
              Continue Exploring <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      )}
    </Page>
  );
};

export default OrderSuccess;

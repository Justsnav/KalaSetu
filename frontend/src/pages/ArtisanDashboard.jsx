import { useState } from "react";
import { Link } from "react-router-dom";
import { ClipboardList, Eye, IndianRupee, Package, Pencil, Plus, ShoppingBag, Trash2 } from "lucide-react";
import Page, { PageHeader } from "../components/Page";
import ConfirmDialog from "../components/ConfirmDialog";
import SafeImage from "../components/SafeImage";
import { EmptyState, ErrorState, Loader } from "../components/Feedback";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { useApi } from "../hooks/useApi";
import { formatPrice, getErrorMessage, toList } from "../lib/format";
import api from "../api/axios";

const ROW_GRID = "md:grid-cols-[2fr_1fr_1fr_160px]";

const StatCard = ({ icon: Icon, tag, label, value, to, accent }) => {
  const Wrapper = to ? Link : "div";
  return (
    <Wrapper
      {...(to && { to })}
      className={`block rounded-[28px] border border-white/15 bg-panel p-6 transition ${
        to ? "hover:-translate-y-1 hover:border-gold/30" : ""
      }`}
    >
      <div className="flex items-center justify-between">
        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-gold/10 text-gold">
          <Icon size={22} />
        </span>
        <span className="font-mono text-xs uppercase text-ash">{tag}</span>
      </div>
      <p className="mt-5 text-sm text-ash">{label}</p>
      <p className={`mt-1 font-display text-5xl ${accent ? "text-gold" : "text-cream"}`}>{value}</p>
    </Wrapper>
  );
};

const StockBadge = ({ stock }) => {
  const soldOut = !(stock > 0);
  const style = soldOut
    ? "border-red-500/20 bg-red-500/10 text-red-300"
    : stock <= 2
      ? "border-amber-500/20 bg-amber-500/10 text-amber-300"
      : "border-transparent bg-white/[0.05] text-sand";
  return (
    <span className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${style}`}>
      {soldOut ? "Sold out" : `${stock} in stock`}
    </span>
  );
};

const ProductRow = ({ product, onDelete }) => (
  <li className={`grid grid-cols-2 items-center gap-4 p-5 transition hover:bg-white/[0.02] md:px-6 ${ROW_GRID}`}>
    <div className="col-span-2 flex min-w-0 items-center gap-4 md:col-span-1">
      <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-white/[0.08] bg-panel-deep">
        <SafeImage src={toList(product.image)[0]} alt="" fallback="Piece" />
      </div>
      <div className="min-w-0">
        <h3 className="truncate font-display text-2xl">{product.title}</h3>
        <p className="mt-0.5 truncate text-xs text-ash">
          {[product.category, product.artForm].filter(Boolean).join(" • ")}
        </p>
      </div>
    </div>

    <p className="font-display text-2xl">{formatPrice(product.price)}</p>
    <div className="text-right md:text-left"><StockBadge stock={product.stock} /></div>

    <div className="col-span-2 flex items-center gap-2 md:col-span-1 md:justify-end">
      <Link to={`/products/${product._id}`} aria-label={`View ${product.title}`} title="View" className="icon-btn">
        <Eye size={15} />
      </Link>
      <Link
        to={`/products/${product._id}/edit`}
        aria-label={`Edit ${product.title}`}
        title="Edit"
        className="icon-btn"
      >
        <Pencil size={15} />
      </Link>
      <button
        onClick={() => onDelete(product)}
        aria-label={`Delete ${product.title}`}
        title="Delete"
        className="icon-btn hover:border-red-500/40 hover:text-red-400"
      >
        <Trash2 size={15} />
      </button>
    </div>
  </li>
);

const ArtisanDashboard = () => {
  const { user } = useAuth();
  const showToast = useToast();
  const collection = useApi(`/auth/artisans/${user._id}`, "Failed to load your collection.");
  const orders = useApi("/orders", "Failed to load your sales.");

  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const products = [...(collection.data?.products || [])].sort(
    (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
  );
  const stats = orders.data?.stats;
  // Show a dash, not a misleading zero, while numbers are loading or unavailable
  const statValue = (value, format = (v) => v) => (value === undefined ? "—" : format(value));

  const deleteProduct = async () => {
    setDeleting(true);
    try {
      await api.delete(`/products/${toDelete._id}`);
      collection.updateData((prev) => ({
        ...prev,
        products: prev.products.filter((product) => product._id !== toDelete._id),
      }));
      showToast(`"${toDelete.title}" was removed from your collection.`);
    } catch (err) {
      console.error("Delete error:", err);
      showToast(getErrorMessage(err, "Failed to delete product."), "error");
    } finally {
      setDeleting(false);
      setToDelete(null);
    }
  };

  return (
    <Page title="Artisan Dashboard" tone="dark">
      {/* WELCOME BANNER */}
      <section className="mb-8 rounded-[28px] bg-gold p-7 text-ink md:p-12">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div>
            <p className="eyebrow mb-1 w-fit -rotate-3 text-clay-dark">
              your studio
            </p>
            <h1 className="font-display text-5xl md:text-5xl">Welcome back, {user.name}</h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed">
              Manage your creations, track buyer orders, and share your ancestral craft with the world.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link to="/artisan/orders" className="btn btn-ghost-light">
              <ClipboardList size={16} /> Manage Orders
            </Link>
            <Link to="/add-product" className="btn btn-ink">
              <Plus size={17} /> Add Product
            </Link>
          </div>
        </div>
      </section>

      {/* STATS */}
      <section aria-label="Your numbers" className="mb-12 grid grid-cols-1 gap-5 sm:grid-cols-3">
        <StatCard
          icon={Package}
          tag="Collection"
          label="Total Products"
          value={statValue(collection.data?.products.length)}
        />
        <StatCard
          icon={ShoppingBag}
          tag="Sales"
          label="Total Orders"
          value={statValue(stats?.totalOrders)}
          to="/artisan/orders"
        />
        <StatCard
          icon={IndianRupee}
          tag="Earnings"
          label="Total Revenue"
          value={statValue(stats?.totalRevenue, formatPrice)}
          accent
        />
      </section>

      {/* PRODUCTS */}
      <section>
        <PageHeader eyebrow="Artisan Studio Catalog" title="My Handcrafted Pieces" tone="dark" as="h2" />

        {collection.loading && <Loader tone="dark">Loading your collection...</Loader>}
        {collection.error && <ErrorState tone="dark" message={collection.error} onRetry={collection.reload} />}

        {collection.data && products.length === 0 && (
          <EmptyState
            icon={Package}
            tone="dark"
            title="Your collection is waiting"
            action={
              <Link to="/add-product" className="btn btn-gold">
                <Plus size={16} /> Add Your First Creation
              </Link>
            }
          >
            Add your first handcrafted artifact to make it discoverable in the KalaSetu marketplace.
          </EmptyState>
        )}

        {products.length > 0 && (
          <div className="panel-dark overflow-hidden">
            <div
              aria-hidden="true"
              className={`hidden gap-4 border-b border-white/[0.06] bg-white/[0.02] px-6 py-4 font-mono text-xs uppercase text-ash md:grid ${ROW_GRID}`}
            >
              <span>Product</span>
              <span>Price</span>
              <span>Stock</span>
              <span className="text-right">Actions</span>
            </div>
            <ul className="divide-y divide-white/[0.06]">
              {products.map((product) => (
                <ProductRow key={product._id} product={product} onDelete={setToDelete} />
              ))}
            </ul>
          </div>
        )}
      </section>

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Remove this creation?"
        confirmLabel="Delete"
        busy={deleting}
        onConfirm={deleteProduct}
        onClose={() => setToDelete(null)}
      >
        "{toDelete?.title}" will be permanently removed from your collection and the marketplace.
      </ConfirmDialog>
    </Page>
  );
};

export default ArtisanDashboard;

import { lazy, Suspense, useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  ArrowRight,
  MapPin,
  Pencil,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from "lucide-react";
import Page, { BackLink, PageHeader } from "../components/Page";
import ProductCard, { ProductGrid } from "../components/ProductCard";
import Pot from "../components/Pot";
import QuantityStepper from "../components/QuantityStepper";
import SafeImage from "../components/SafeImage";
import { ErrorState, Loader } from "../components/Feedback";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useToast } from "../context/ToastContext";
import { useApi } from "../hooks/useApi";
import { formatPrice, pluralize, toList } from "../lib/format";

const ModelViewer = lazy(() => import("../components/ModelViewer"));

const formatDimensions = ({ height, width, depth, unit } = {}) => {
  const sizes = [height, width, depth].filter(Boolean);
  return sizes.length ? `${sizes.join(" × ")} ${unit || "cm"}` : "";
};

const Gallery = ({ product }) => {
  const images = toList(product.image);
  const [selected, setSelected] = useState(0);

  return (
    <div className="panel-light overflow-hidden">
      <div className="relative aspect-[4/3] w-full bg-linen">
        <SafeImage
          key={selected}
          src={images[selected]}
          alt={product.title}
          fallback="No Image Available"
          loading="eager"
          className="animate-page-in"
        />
        {product.artForm && (
          <span className="absolute left-5 top-5 -rotate-6 rounded-full bg-gold px-5 py-2 font-display text-2xl text-ink">
            {product.artForm}
          </span>
        )}
      </div>

      {images.length > 1 && (
        <div className="flex gap-3 overflow-x-auto border-t border-line-soft p-4">
          {images.map((src, index) => (
            <button
              key={`${index}-${src}`}
              onClick={() => setSelected(index)}
              aria-label={`Show image ${index + 1} of ${images.length}`}
              aria-pressed={selected === index}
              className={`h-20 w-20 shrink-0 overflow-hidden rounded-lg border-2 bg-linen transition ${
                selected === index ? "border-clay" : "border-transparent opacity-70 hover:opacity-100"
              }`}
            >
              <SafeImage src={src} alt="" fallback="N/A" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

const PurchasePanel = ({ product }) => {
  const { cartItems, addToCart } = useCart();
  const showToast = useToast();
  const [quantity, setQuantity] = useState(1);

  const inCart = cartItems.find((item) => item._id === product._id)?.quantity || 0;
  const remaining = Math.max(0, (product.stock || 0) - inCart);
  const soldOut = !(product.stock > 0);
  const chosen = Math.min(quantity, Math.max(1, remaining));

  const handleAdd = () => {
    addToCart(product, chosen);
    setQuantity(1);
    showToast(`Added ${chosen > 1 ? `${chosen} × ` : ""}"${product.title}" to your cart.`);
  };

  return (
    <div className="panel-light mt-8 p-5">
      <div className="flex flex-wrap items-center gap-4">
        {remaining > 0 && (
          <QuantityStepper value={chosen} max={remaining} onChange={setQuantity} label="Quantity" />
        )}
        <button disabled={remaining === 0} onClick={handleAdd} className="btn btn-ink flex-1 whitespace-nowrap">
          <ShoppingBag size={18} />
          {soldOut ? "Out of Stock" : remaining === 0 ? "All Available Units in Cart" : "Add to Cart"}
        </button>
      </div>

      {inCart > 0 && (
        <Link to="/cart" className="btn btn-ghost-light mt-3 w-full">
          View Cart ({inCart} of this piece) <ArrowRight size={16} />
        </Link>
      )}

      <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 border-t border-line-soft pt-4 text-xs text-stone">
        <span className="flex items-center gap-1.5">
          <ShieldCheck size={14} className="text-clay" /> Direct Artisan Support
        </span>
        <span className="flex items-center gap-1.5">
          <Truck size={14} className="text-clay" /> Secure Packaging
        </span>
      </div>
    </div>
  );
};

const ArtisanCard = ({ artisan }) => (
  <div className="mt-10 flex flex-col items-center justify-between gap-6 rounded-[28px] bg-paper p-6 md:flex-row md:p-8">
    <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:text-left">
      <div className="h-20 w-20 shrink-0 overflow-hidden rounded-full border-[1.5px] border-ink bg-slip">
        <SafeImage
          src={artisan.profileImage}
          alt={artisan.name}
          fallback={<Pot shape="matka" glaze="indigo" className="h-[68%]" />}
        />
      </div>
      <div>
        <p className="font-mono text-xs uppercase text-clay">Made by</p>
        <h3 className="font-display text-4xl ">{artisan.name}</h3>
        {artisan.location && (
          <p className="mt-1 flex items-center justify-center gap-1 text-sm text-stone sm:justify-start">
            <MapPin size={13} />
            {artisan.location}
          </p>
        )}
        {artisan.craft && <p className="mt-1 text-sm text-stone">{artisan.craft}</p>}
      </div>
    </div>
    <Link
      to={`/artisans/${artisan._id}`}
      className="btn btn-ink"
    >
      Meet the Artisan <ArrowRight size={16} />
    </Link>
  </div>
);

const MoreFromArtisan = ({ artisan, currentId }) => {
  const { data } = useApi(`/auth/artisans/${artisan._id}`);
  const others = (data?.products || []).filter((product) => product._id !== currentId).slice(0, 4);
  if (others.length === 0) return null;

  return (
    <section className="mt-16">
      <PageHeader eyebrow="From the Same Hands" title={`More by ${artisan.name}`} as="h2" />
      <ProductGrid>
        {others.map((product) => (
          <ProductCard key={product._id} product={{ ...product, artistId: artisan }} />
        ))}
      </ProductGrid>
    </section>
  );
};

const ProductView = ({ product }) => {
  const { user } = useAuth();
  const artisan = product.artistId;
  const isOwner = Boolean(user && artisan?._id === user._id);
  const soldOut = !(product.stock > 0);

  const specs = [
    ["Material", toList(product.material).join(", ")],
    ["Dimensions", formatDimensions(product.dimensions)],
    ["Art Form", product.artForm],
    ["Made By", artisan?.name],
  ].filter(([, value]) => value);

  return (
    <>
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16">
        {/* GALLERY */}
        <div className="min-w-0 lg:col-span-7">
          <Gallery product={product} />

          {product.model3D?.enabled && product.model3D.glbUrl && (
            <section className="panel-light mt-6 overflow-hidden">
              <h2 className="border-b-[1.5px] border-ink px-5 py-4 font-display text-3xl">See it in 3D</h2>
              <Suspense fallback={<Loader>Loading the 3D viewer...</Loader>}>
                <ModelViewer
                  src={product.model3D.glbUrl}
                  iosSrc={product.model3D.usdzUrl}
                  title={product.title}
                  wall={product.category?.toLowerCase() === "painting"}
                />
              </Suspense>
            </section>
          )}
        </div>

        {/* DETAILS */}
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <p className="eyebrow text-clay">{product.category}</p>
            <h1 className="mt-2 font-display text-5xl text-bark-deep md:text-7xl">{product.title}</h1>
            <p className="mt-4 font-display text-5xl text-bark-deep">{formatPrice(product.price)}</p>

            <p className="mt-4 flex items-center gap-2 text-sm text-stone">
              <span className={`h-2.5 w-2.5 rounded-full ${soldOut ? "bg-red-500" : "bg-emerald-600"}`} />
              {soldOut ? "Sold out" : `${pluralize(product.stock, "unit")} available`}
            </p>

            <dl className="mt-6 grid grid-cols-2 gap-4 border-y-[1.5px] border-ink py-5 text-sm">
              {specs.map(([label, value]) => (
                <div key={label} className="min-w-0">
                  <dt className="font-mono text-xs uppercase text-stone">{label}</dt>
                  <dd className="mt-0.5 break-words font-medium">{value}</dd>
                </div>
              ))}
            </dl>

            {product.description && (
              <div className="mt-6">
                <h2 className="font-mono text-xs uppercase text-stone">About the Creation</h2>
                <p className="mt-2 whitespace-pre-line leading-relaxed text-[#5a524b]">{product.description}</p>
              </div>
            )}

            {isOwner ? (
              <div className="panel-light mt-8 p-5">
                <p className="text-sm text-stone">This is your creation, as buyers see it.</p>
                <Link to={`/products/${product._id}/edit`} className="btn btn-ink mt-4 w-full">
                  <Pencil size={16} /> Edit Creation
                </Link>
              </div>
            ) : (
              <PurchasePanel product={product} />
            )}
          </div>
        </div>
      </div>

      {/* STORY */}
      <section className="mt-20 rounded-[28px] bg-terracotta p-7 text-ink md:p-14">
        <div className="mx-auto max-w-4xl">
          <p className="eyebrow -rotate-3 text-cream">
            the story behind it
          </p>
          <h2 className="mt-3 font-display text-5xl md:text-7xl">
            {product.story ? "The Journey of This Creation" : "Crafted by Tradition"}
          </h2>
          <p className="mt-4 max-w-[70ch] whitespace-pre-line text-lg leading-relaxed">
            {product.story ||
              "Every handcrafted piece in KalaSetu represents hours of disciplined heritage technique, passed down across generations."}
          </p>
          {artisan && <ArtisanCard artisan={artisan} />}
        </div>
      </section>

      {artisan && <MoreFromArtisan artisan={artisan} currentId={product._id} />}
    </>
  );
};

const ProductDetails = () => {
  const { id } = useParams();
  const { data, loading, error, reload } = useApi(
    `/products/${id}`,
    "The creation you are looking for might have been moved or archived."
  );

  return (
    <Page title={data?.product.title || "Creation"}>
      <BackLink to="/marketplace">Back to Marketplace</BackLink>
      {loading && <Loader>Unveiling masterpiece...</Loader>}
      {error && <ErrorState message={error} onRetry={reload} />}
      {/* The key resets the gallery and quantity when moving between products */}
      {data && <ProductView key={id} product={data.product} />}
    </Page>
  );
};

export default ProductDetails;

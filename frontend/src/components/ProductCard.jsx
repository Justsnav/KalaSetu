import { Link } from "react-router-dom";
import SafeImage from "./SafeImage";
import { formatPrice, toList } from "../lib/format";

const ProductCard = ({ product }) => {
    const artisan = product.artistId;
    const soldOut = !(product.stock > 0);
    const lowStock = !soldOut && product.stock <= 3;
    const madeBy = [artisan?.name, artisan?.location].filter(Boolean).join(", ");

    return (
        <Link
            to={`/products/${product._id}`}
            className="group flex h-full flex-col overflow-hidden rounded-[28px] border-[1.5px] border-ink bg-paper text-ink transition duration-300 hover:-translate-y-1.5 hover:-rotate-1 hover:bg-gold"
        >
            {/* IMAGE */}
            <div className="relative aspect-square overflow-hidden border-b-[1.5px] border-ink bg-linen">
                <SafeImage
                    src={toList(product.image)[0]}
                    alt={product.title}
                    fallback="Photo coming soon"
                    fallbackClassName="font-brush text-2xl text-clay"
                    className={`transition duration-500 group-hover:scale-105 ${soldOut ? "opacity-60 grayscale" : ""}`}
                />

                {(soldOut || lowStock) && (
                    <span
                        className={`absolute bottom-4 left-4 -rotate-6 rounded-full px-4 py-1.5 font-display text-xl ${
                            soldOut ? "bg-ink text-cream" : "bg-gold text-ink"
                        }`}
                    >
                        {soldOut ? "Sold Out" : `Only ${product.stock} left`}
                    </span>
                )}
                {product.model3D?.enabled && (
                    <span className="absolute right-4 top-4 rounded-full bg-ink px-3 py-1 font-mono text-[11px] uppercase text-gold">
                        3D + AR
                    </span>
                )}
            </div>

            {/* CONTENT */}
            <div className="flex flex-1 flex-col p-5">
                <p className="truncate font-mono text-xs uppercase text-clay group-hover:text-ink">
                    {product.artForm || product.category}
                </p>
                <h3 className="mt-2 line-clamp-2 font-display text-3xl">{product.title}</h3>
                {madeBy && <p className="mt-2 line-clamp-1 text-sm text-stone group-hover:text-ink">by {madeBy}</p>}
                <p className="mt-auto pt-5 font-display text-3xl">{formatPrice(product.price)}</p>
            </div>
        </Link>
    );
};

export const ProductGrid = ({ children }) => (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{children}</div>
);

export const ProductCardSkeleton = () => (
    <div aria-hidden="true" className="animate-pulse overflow-hidden rounded-[28px] border-[1.5px] border-ink/20 bg-paper">
        <div className="aspect-square bg-linen" />
        <div className="space-y-3 p-5">
            <div className="h-3 w-1/3 rounded bg-linen" />
            <div className="h-7 w-4/5 rounded bg-linen" />
            <div className="h-3 w-1/2 rounded bg-linen" />
            <div className="h-7 w-1/4 rounded bg-linen" />
        </div>
    </div>
);

export default ProductCard;

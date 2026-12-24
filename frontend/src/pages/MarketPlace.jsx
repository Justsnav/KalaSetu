import { useState } from "react";
import { useLocation, useNavigationType, useSearchParams } from "react-router-dom";
import { ChevronDown, Search, Sparkles, X } from "lucide-react";
import Page, { PageHeader } from "../components/Page";
import ProductCard, { ProductCardSkeleton, ProductGrid } from "../components/ProductCard";
import { EmptyState, ErrorState } from "../components/Feedback";
import { SlipRise } from "../components/Slip";
import { useApi } from "../hooks/useApi";
import { pluralize, toList } from "../lib/format";
import buyerArt from "../assets/buyer-cutout.webp";

const SORTERS = {
    latest: (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0),
    "price-low": (a, b) => a.price - b.price,
    "price-high": (a, b) => b.price - a.price,
};

const NO_FILTERS = { q: "", category: "", artForm: "", inStock: "", sort: "latest" };

const readFilters = (params) => {
    const filters = { ...NO_FILTERS, ...Object.fromEntries(params) };
    return filters.sort in SORTERS ? filters : { ...filters, sort: "latest" };
};

/**
 * Filters mirrored to the URL, so they survive Back, refresh and sharing.
 * Inputs read local state because the router applies URL changes with a delay,
 * which would drop characters while typing.
 */
const useFilters = () => {
    const [params, setParams] = useSearchParams();
    const { key } = useLocation();
    const navigationType = useNavigationType();
    const [filters, setFilters] = useState(() => readFilters(params));
    const [seenKey, setSeenKey] = useState(key);

    // Our own updates are REPLACE; anything else is a real navigation to follow
    if (key !== seenKey) {
        setSeenKey(key);
        if (navigationType !== "REPLACE") setFilters(readFilters(params));
    }

    const updateFilters = (next) => {
        setFilters(next);
        const active = Object.entries(next).filter(([name, value]) => value && value !== NO_FILTERS[name]);
        setParams(Object.fromEntries(active), { replace: true });
    };

    return [filters, updateFilters];
};

const sameText = (a, b) => (a || "").trim().toLowerCase() === (b || "").trim().toLowerCase();

/** Choices for a filter. Artisans type these freely, so "pottery" and "Pottery" count as one. */
const filterOptions = (products, key, selected) =>
    [selected, ...products.map((product) => product[key])]
        .filter((value, index, all) => value && all.findIndex((other) => sameText(other, value)) === index)
        .sort((a, b) => a.localeCompare(b));

const matchesSearch = (product, term) =>
    [product.title, product.category, product.artForm, product.artistId?.name, ...toList(product.material)].some(
        (text) => text?.toLowerCase().includes(term)
    );

const FilterSelect = ({ label, value, onChange, className, children }) => (
    <div className={`relative ${className}`}>
        <select
            value={value}
            onChange={(e) => onChange(e.target.value)}
            aria-label={label}
            className="h-14 w-full appearance-none truncate rounded-full border-[1.5px] border-ink bg-paper pl-5 pr-10 font-mono text-[13px] uppercase text-ink outline-none focus:ring-2 focus:ring-clay/40"
        >
            {children}
        </select>
        <ChevronDown size={16} className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-ink" />
    </div>
);

const Hero = () => (
    <section className="relative overflow-hidden bg-gold">
        <div className="mx-auto flex max-w-[1400px] flex-col justify-between gap-6 px-5 pt-8 md:flex-row md:items-end md:px-8 md:pt-4">
            <h1 className="font-display text-[clamp(4.2rem,9vw,9rem)] leading-[1.04] md:pb-[13vw] lg:pb-40">
                Discover
                <br />
                handmade
                <span className="relative -mt-[0.26em] ml-[0.7em] block w-fit -rotate-6 font-brush text-[0.66em] text-clay-dark">
                    stories
                </span>
            </h1>
            <img
                src={buyerArt}
                alt=""
                width="1250"
                height="944"
                className="mx-auto mb-6 h-auto w-full max-w-[420px] md:mx-0 md:mb-8 md:w-[52%] md:max-w-[620px]"
            />
        </div>
        <SlipRise className="h-[clamp(50px,8vw,130px)]! text-paper" />
    </section>
);

const Marketplace = () => {
    const { data, loading, error, reload } = useApi(
        "/products",
        "Failed to load creations. Please try again in a moment."
    );
    const products = data?.products || [];

    const [filters, setFilters] = useFilters();
    const { q: search, category, artForm, inStock, sort: sortBy } = filters;
    const hasFilters = Boolean(search || category || artForm || inStock);

    const setFilter = (name, value) => setFilters({ ...filters, [name]: value });
    const resetFilters = () => setFilters({ ...NO_FILTERS, sort: sortBy });

    const term = search.trim().toLowerCase();
    const visible = products
        .filter(
            (product) =>
                (!term || matchesSearch(product, term)) &&
                (!category || sameText(product.category, category)) &&
                (!artForm || sameText(product.artForm, artForm)) &&
                (!inStock || product.stock > 0)
        )
        .sort(SORTERS[sortBy]);

    return (
        <Page title="Marketplace" bar="gold" hero={<Hero />}>
            {/* SEARCH & FILTERS */}
            <section
                aria-label="Search and filters"
                className="flex flex-col gap-3 lg:flex-row lg:items-center"
            >
                <div className="relative flex-1">
                    <Search size={18} className="absolute left-5 top-1/2 -translate-y-1/2 text-ink" />
                    <input
                        type="search"
                        value={search}
                        onChange={(e) => setFilter("q", e.target.value)}
                        aria-label="Search creations"
                        placeholder="Search a craft, artisan or material"
                        className="h-14 w-full rounded-full border-[1.5px] border-ink bg-white pl-13 pr-5 outline-none placeholder:text-stone focus:ring-2 focus:ring-clay/40"
                    />
                </div>

                <div className="grid grid-cols-2 gap-3 lg:flex">
                    <FilterSelect
                        label="Filter by category"
                        value={category}
                        onChange={(value) => setFilter("category", value)}
                        className="lg:w-[180px]"
                    >
                        <option value="">All Categories</option>
                        {filterOptions(products, "category", category).map((item) => <option key={item}>{item}</option>)}
                    </FilterSelect>

                    <FilterSelect
                        label="Filter by art form"
                        value={artForm}
                        onChange={(value) => setFilter("artForm", value)}
                        className="lg:w-[180px]"
                    >
                        <option value="">All Art Forms</option>
                        {filterOptions(products, "artForm", artForm).map((item) => <option key={item}>{item}</option>)}
                    </FilterSelect>

                    <FilterSelect
                        label="Sort creations"
                        value={sortBy}
                        onChange={(value) => setFilter("sort", value)}
                        className="lg:w-[190px]"
                    >
                        <option value="latest">Latest</option>
                        <option value="price-low">Price: Low to High</option>
                        <option value="price-high">Price: High to Low</option>
                    </FilterSelect>

                    <label className="flex h-14 cursor-pointer items-center gap-2.5 rounded-full border-[1.5px] border-ink px-5 font-mono text-[13px] uppercase has-checked:bg-gold">
                        <input
                            type="checkbox"
                            checked={Boolean(inStock)}
                            onChange={(e) => setFilter("inStock", e.target.checked ? "1" : "")}
                            className="h-4 w-4 accent-ink"
                        />
                        In stock
                    </label>
                </div>
            </section>

            {/* PRODUCT GRID */}
            <section className="pt-12">
                <PageHeader eyebrow="Curated Collection" title="Handcrafted Artworks" as="h2">
                    <span className="flex items-center gap-4">
                        {hasFilters && (
                            <button
                                onClick={resetFilters}
                                className="inline-flex items-center gap-1 font-medium text-clay hover:text-clay-dark"
                            >
                                <X size={14} /> Clear filters
                            </button>
                        )}
                        {data && <span aria-live="polite">{pluralize(visible.length, "creation")}</span>}
                    </span>
                </PageHeader>

                {error && <ErrorState message={error} onRetry={reload} />}

                {loading && (
                    <ProductGrid>
                        {Array.from({ length: 8 }, (_, index) => <ProductCardSkeleton key={index} />)}
                    </ProductGrid>
                )}

                {data && visible.length === 0 && (
                    <EmptyState
                        icon={Sparkles}
                        title={hasFilters ? "No matching creations." : "Nothing here yet."}
                        action={
                            hasFilters && (
                                <button onClick={resetFilters} className="btn btn-ink">Reset Filters</button>
                            )
                        }
                    >
                        {hasFilters
                            ? "No artworks matched your current filters. Try searching for something else or reset your criteria."
                            : "Our artisans are preparing their first pieces. Please check back soon."}
                    </EmptyState>
                )}

                {visible.length > 0 && (
                    <ProductGrid>
                        {visible.map((product) => <ProductCard key={product._id} product={product} />)}
                    </ProductGrid>
                )}
            </section>
        </Page>
    );
};

export default Marketplace;

import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, MotionConfig, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { Minus, Plus } from "lucide-react";
import Pot from "../components/Pot";
import ProductCard, { ProductGrid } from "../components/ProductCard";
import { GlazeDrips, SlipRise } from "../components/Slip";
import { useAuth } from "../context/AuthContext";
import { useApi } from "../hooks/useApi";
import { usePageTitle } from "../hooks/usePageTitle";
import artisanArt from "../assets/artisan-cutout.webp";
import buyerArt from "../assets/buyer-cutout.webp";
import ajrakh from "../assets/prints/ajrakh.svg";
import bandhani from "../assets/prints/bandhani.svg";
import kalamkari from "../assets/prints/kalamkari.svg";
import warli from "../assets/prints/warli.svg";

const EASE = [0.16, 1, 0.3, 1];

/** Lines of a poster headline that slide up from behind a mask, one by one. */
const PosterLines = ({ lines, delay = 0, onLoad = false }) =>
    lines.map((line, index) => (
        // The padding keeps the mask from shaving the tops of the letters
        <motion.span
            key={line}
            className="-my-[0.06em] block overflow-hidden py-[0.06em]"
            initial="hidden"
            // The mask is what must be in view: the line itself starts outside it
            {...(onLoad ? { animate: "shown" } : { whileInView: "shown", viewport: { once: true } })}
        >
            <motion.span
                className="block"
                variants={{ hidden: { y: "115%" }, shown: { y: 0 } }}
                transition={{ duration: 0.9, delay: delay + index * 0.1, ease: EASE }}
            >
                {line}
            </motion.span>
        </motion.span>
    ));

/** Brush lettering that is "painted" from left to right. */
const Brush = ({ className = "", delay = 0.4, onLoad = false, children }) => {
    const shown = { clipPath: "inset(-30% -10% -40% -10%)" };
    return (
        <motion.span
            className={`block font-brush ${className}`}
            initial={{ clipPath: "inset(-30% 110% -40% -10%)" }}
            {...(onLoad ? { animate: shown } : { whileInView: shown, viewport: { once: true } })}
            transition={{ duration: 0.8, delay, ease: [0.6, 0, 0.3, 1] }}
        >
            {children}
        </motion.span>
    );
};

/* ---------------------------------------------------------------- HERO */

const Hero = ({ user, isArtisan, sellLink }) => {
    const ref = useRef(null);
    const reduced = useReducedMotion();
    const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
    const artY = useTransform(scrollYProgress, [0, 1], ["0%", reduced ? "0%" : "16%"]);
    const textY = useTransform(scrollYProgress, [0, 1], ["0%", reduced ? "0%" : "38%"]);

    return (
        <section
            ref={ref}
            className="relative flex min-h-[calc(100svh-76px)] flex-col overflow-hidden bg-gold lg:h-[calc(100svh-76px)] lg:min-h-[620px] lg:flex-row"
        >
            <motion.div
                style={{ y: textY }}
                className="relative px-5 pt-8 lg:flex lg:w-[52%] lg:flex-col lg:justify-center lg:pb-[9vw] lg:pl-16 lg:pt-0 xl:pl-24"
            >
                <h1 className="font-display text-[clamp(4.4rem,min(9vw,13.6svh),11rem)] leading-[1.04]">
                    <PosterLines onLoad lines={["Where art", "finds its", "people"]} />
                    <Brush
                        onLoad
                        delay={0.7}
                        className="relative -mt-[0.32em] ml-[0.9em] w-fit -rotate-6 text-[0.52em] text-clay-dark"
                    >
                        made by hand
                    </Brush>
                </h1>
                <p className="mt-6 max-w-md text-lg leading-snug">
                    Handmade pieces from Indian artisans, sold by the people who make them.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                    <Link to="/marketplace" className="btn btn-ink">Explore the marketplace</Link>
                    {(!user || isArtisan) && (
                        <Link {...sellLink} className="btn btn-ghost-light">
                            {isArtisan ? "Open your studio" : "Join as artisan"}
                        </Link>
                    )}
                </div>
            </motion.div>

            <motion.div
                style={{ y: artY }}
                className="relative mt-6 flex flex-1 items-end justify-center lg:mt-0 lg:w-[48%] lg:justify-start"
            >
                <motion.img
                    src={artisanArt}
                    alt="A potter in a red headscarf shaping a clay vase on a wheel"
                    width="934"
                    height="1024"
                    fetchPriority="high"
                    initial={{ y: 80, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ duration: 1, delay: 0.15, ease: EASE }}
                    className="mb-8 w-[min(88vw,480px)] lg:mb-[3svh] lg:h-[min(88svh,58vw)] lg:w-auto lg:max-w-none"
                />
            </motion.div>

            <SlipRise className="h-[clamp(70px,10.5vw,190px)]! text-paper" />
        </section>
    );
};

/* ---------------------------------------------- WHAT EVERY PIECE CARRIES */

const LABEL = ["Maker — named", "Art form — stated", "Price — set by the artisan"];

// [text, rotation, is it a material (round, brush-lettered)?]
const CRAFTS = [
    ["Blue pottery", -14], ["clay", 8, true], ["Madhubani", 9], ["Kalamkari", -6], ["silk", -10, true],
    ["Dhokra", 16], ["Pashmina", -9], ["brass", 6, true], ["Warli", 12], ["Block print", -12],
    ["Bidri", 7], ["wood", -8, true], ["Pattachitra", 5], ["Zardozi", -15], ["Terracotta", 4],
    ["wool", 12, true], ["Channapatna", -4], ["Chikankari", 8],
];

const EveryPiece = () => (
    <section className="mx-auto max-w-6xl px-5 pb-24 pt-16 md:pb-32 md:pt-24">
        <div className="flex flex-col gap-10 md:flex-row md:items-center md:justify-between">
            <h2 className="font-display text-[clamp(3.8rem,8.5vw,7.5rem)] leading-[1.04]">
                <PosterLines lines={["Every piece"]} />
                <span className="flex flex-wrap items-baseline gap-x-[0.2em] text-clay">
                    <PosterLines lines={["comes"]} delay={0.1} />
                    <Brush className="-rotate-6 whitespace-nowrap text-[0.72em] text-ink">with a name</Brush>
                </span>
            </h2>
            <ul className="w-full divide-y-[1.5px] divide-ink border-[1.5px] border-ink font-mono text-sm uppercase md:w-[340px]">
                {LABEL.map((row) => <li key={row} className="px-5 py-3.5">{row}</li>)}
            </ul>
        </div>

        <ul
            aria-label="Some of India's craft traditions and materials"
            className="mx-auto mt-16 flex max-w-5xl flex-wrap items-center justify-center gap-x-2 gap-y-3 md:mt-24 md:gap-x-4 md:gap-y-5"
        >
            {CRAFTS.map(([name, rotate, material], index) => (
                <motion.li
                    key={name}
                    initial={{ y: -140, rotate: rotate * -4, opacity: 0 }}
                    whileInView={{ y: 0, rotate, opacity: 1 }}
                    viewport={{ once: true, margin: "0px 0px 60px 0px" }}
                    whileHover={{ rotate: 0, scale: 1.08 }}
                    transition={{ type: "spring", stiffness: 130, damping: 12, delay: (index % 6) * 0.05 }}
                    className={`flex cursor-default select-none items-center justify-center border-2 border-gold transition-colors hover:bg-gold ${
                        material
                            ? "size-16 rounded-full font-brush text-2xl md:size-24 md:text-4xl"
                            : "h-16 rounded-full px-6 font-display text-3xl md:h-24 md:px-9 md:text-5xl"
                    }`}
                >
                    {name}
                </motion.li>
            ))}
        </ul>
    </section>
);

/* ---------------------------------------------------- BLOCK-PRINT WORDS */

const CATEGORY_WORDS = [
    ["Pottery", ajrakh], ["Textiles", bandhani], ["Woodwork", warli],
    ["Painting", kalamkari], ["Jewelry", bandhani], ["Metalwork", ajrakh],
];

const CategoryWords = () => (
    <section className="mx-auto max-w-6xl px-5 pb-24 md:pb-36">
        <h2 className="relative z-10 ml-1 w-fit text-[clamp(3rem,7vw,6rem)] text-ink">
            <Brush className="-mb-[0.28em] -rotate-6">pick your craft</Brush>
        </h2>
        <ul className="flex flex-wrap items-center gap-x-[0.18em] font-display text-[clamp(4.6rem,14.5vw,12.5rem)] leading-[1.04]">
            {CATEGORY_WORDS.map(([category, print]) => (
                <li key={category} className="flex items-center gap-[0.18em]">
                    <Link
                        to={`/marketplace?category=${category}`}
                        className="print-text py-[0.03em] transition-[background-position] duration-1000 ease-out hover:bg-[position:1.24em_0.62em]"
                        style={{ backgroundImage: `url("${print}")` }}
                    >
                        {category}
                    </Link>
                    <span aria-hidden="true" className="size-[0.11em] rounded-full bg-clay" />
                </li>
            ))}
        </ul>
        <div className="mt-10 flex flex-col gap-6 md:flex-row md:items-center md:gap-14">
            <p className="max-w-md leading-relaxed">
                From wheel-thrown vases to hand-printed cloth. Choose a craft to see what is on the shelf, or
                wander through all of it.
            </p>
            <Link to="/marketplace" className="btn btn-ink self-start md:self-auto">See everything</Link>
        </div>
    </section>
);

/* ------------------------------------------------------- NEWEST PRODUCTS */

const FreshPieces = () => {
    const { data } = useApi("/products");
    const products = (data?.products || []).filter((product) => product.stock > 0).slice(0, 4);
    // A bonus section: if there is nothing to show, the page works without it
    if (products.length === 0) return null;

    return (
        <section className="mx-auto max-w-[1400px] px-5 pb-36 md:px-8 md:pb-72">
            <h2 className="mb-10 font-display text-[clamp(3.6rem,8vw,7rem)] leading-[1.04]">Newest Creations</h2>
            {/* One or two pieces would look lost in a four-column grid */}
            {products.length < 3 ? (
                <div className="grid gap-6 sm:grid-cols-2 lg:max-w-4xl">
                    {products.map((product) => <ProductCard key={product._id} product={product} />)}
                </div>
            ) : (
                <ProductGrid>
                    {products.map((product) => <ProductCard key={product._id} product={product} />)}
                </ProductGrid>
            )}
        </section>
    );
};

/* --------------------------------------------------------- HOW IT WORKS */

const PATHS = {
    buyer: {
        tab: "I'm buying",
        brush: "bring it home",
        art: buyerArt,
        size: [1250, 944],
        alt: "A shopper smiling at a painted vase, surrounded by pottery and paper bags",
        steps: [
            ["Discover", "Browse by craft, or start with an artisan's story and see what they make."],
            ["Order", "Add your favourites to the cart, create an account and place your order."],
            ["Follow", "Watch your order move from the workshop to your doorstep."],
        ],
    },
    artisan: {
        tab: "I'm making",
        brush: "show your work",
        art: artisanArt,
        size: [934, 1024],
        alt: "A potter shaping a vase on the wheel",
        steps: [
            ["Join", "Register as an artisan and tell people who you are and what you make."],
            ["List", "Add your pieces with photos, a price you choose and how many you have."],
            ["Sell", "Buyers order straight from your studio, and you manage every order yourself."],
        ],
    },
};

const Step = ({ title, open, onToggle, children }) => (
    <li className={`rounded-[28px] border-2 transition-colors ${open ? "border-ink bg-paper" : "border-ink"}`}>
        <h3>
            <button
                onClick={onToggle}
                aria-expanded={open}
                className="flex w-full items-center justify-between px-6 py-3.5 text-left font-display text-4xl"
            >
                {title}
                {open ? <Minus size={26} strokeWidth={1.75} /> : <Plus size={26} strokeWidth={1.75} />}
            </button>
        </h3>
        <AnimatePresence initial={false}>
            {open && (
                <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: "auto" }}
                    exit={{ height: 0 }}
                    transition={{ duration: 0.35, ease: EASE }}
                    className="overflow-hidden"
                >
                    <p className="px-6 pb-6 leading-relaxed">{children}</p>
                </motion.div>
            )}
        </AnimatePresence>
    </li>
);

const HowItWorks = ({ isArtisan, sellLink }) => {
    const [side, setSide] = useState("buyer");
    const [openStep, setOpenStep] = useState(0);
    const path = PATHS[side];

    return (
        <section className="relative bg-terracotta text-ink">
            <SlipRise className="bottom-full! -mb-px text-terracotta" flip />
            <div className="mx-auto grid max-w-[1400px] items-center gap-6 px-5 pb-36 pt-14 md:px-10 md:pb-44 lg:grid-cols-[380px_1fr] lg:gap-16">
                <div className="relative z-10 order-2 lg:order-1">
                    <div role="group" aria-label="How it works for" className="mb-8 flex gap-7 font-mono text-sm uppercase">
                        {Object.entries(PATHS).map(([key, { tab }]) => (
                            <button
                                key={key}
                                aria-pressed={side === key}
                                onClick={() => {
                                    setSide(key);
                                    setOpenStep(0);
                                }}
                                className={`py-2 uppercase underline decoration-2 underline-offset-8 transition ${
                                    side === key ? "decoration-ink" : "decoration-transparent hover:decoration-ink/50"
                                }`}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>
                    <ol className="space-y-3">
                        {path.steps.map(([title, text], index) => (
                            <Step
                                key={title}
                                title={title}
                                open={openStep === index}
                                onToggle={() => setOpenStep(openStep === index ? -1 : index)}
                            >
                                {text}
                            </Step>
                        ))}
                    </ol>
                    <Link {...(side === "buyer" ? { to: "/marketplace" } : sellLink)} className="btn btn-ink mt-8">
                        {side === "buyer" ? "Start shopping" : isArtisan ? "Open your studio" : "Start selling"}
                    </Link>
                </div>

                <motion.div
                    key={side}
                    initial={{ opacity: 0, x: 60, rotate: 3 }}
                    whileInView={{ opacity: 1, x: 0, rotate: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.7, ease: EASE }}
                    className="order-1 lg:order-2"
                >
                    <h2 className="ml-[4%] text-[clamp(3.6rem,8vw,7rem)] text-ink">
                        <Brush className="-rotate-6">{path.brush}</Brush>
                    </h2>
                    <img
                        src={path.art}
                        alt={path.alt}
                        width={path.size[0]}
                        height={path.size[1]}
                        loading="lazy"
                        className="mx-auto -mt-[3%] h-auto max-h-[640px] w-full object-contain"
                    />
                </motion.div>
            </div>
        </section>
    );
};

/* ------------------------------------------------- PINNED SCENE OF POTS */

// Position in % of the screen, size in vmin (larger on tall phones), and when (0-1) each one arrives
const POTS = [
    { shape: "matka", glaze: "terracotta", x: 3, y: 62, size: 34, at: 0 },
    { shape: "surahi", glaze: "indigo", x: 82, y: 52, size: 36, at: 0.05 },
    { shape: "vase", glaze: "cream", x: 21, y: 72, size: 30, at: 0.14 },
    { shape: "bowl", glaze: "forest", x: 66, y: 70, size: 30, at: 0.2 },
    { shape: "matka", glaze: "madder", x: 44, y: 77, size: 26, at: 0.28 },
    { shape: "vase", glaze: "indigo", x: -4, y: 24, size: 24, at: 0.34, side: true },
    { shape: "matka", glaze: "cream", x: 90, y: 14, size: 24, at: 0.4, side: true },
    { shape: "surahi", glaze: "madder", x: 12, y: 40, size: 22, at: 0.46, side: true },
    { shape: "bowl", glaze: "terracotta", x: 80, y: 34, size: 20, at: 0.5, side: true },
];

const RollingPot = ({ progress, still, x, y, size, at, side, ...pot }) => {
    const range = [at, at + 0.35];
    const top = useTransform(progress, range, still ? ["0vh", "0vh"] : ["110vh", "0vh"]);
    const rotate = useTransform(progress, range, still ? [0, 0] : [x < 45 ? -110 : 110, 0]);
    return (
        <motion.div
            style={{ left: `${x}%`, top: `${y}%`, width: `max(${size}vmin, ${size * 0.55}svh)`, y: top, rotate, zIndex: Math.round(y / 10) }}
            className={`absolute ${side ? "hidden md:block" : ""}`}
        >
            <Pot {...pot} className="w-full" />
        </motion.div>
    );
};

const PotScene = () => {
    const ref = useRef(null);
    const reduced = useReducedMotion();
    const { scrollYProgress } = useScroll({ target: ref, offset: ["start 70%", "end end"] });

    return (
        <section ref={ref} className={`relative bg-slip ${reduced ? "" : "h-[240vh]"}`}>
            <GlazeDrips className="z-20 text-terracotta" />
            <div className="sticky top-0 h-svh min-h-[560px] overflow-hidden">
                {POTS.map((pot) => (
                    <RollingPot key={`${pot.shape}${pot.glaze}`} progress={scrollYProgress} still={reduced} {...pot} />
                ))}
                <div className="relative z-10 mx-auto flex max-w-3xl flex-col items-center px-5 pt-[max(150px,22svh)] text-center">
                    <h2 className="font-display text-[clamp(4rem,min(10.5vw,15.5svh),9.5rem)] leading-[1.04]">
                        <PosterLines lines={["Every pot", "has a person"]} />
                        <Brush className="-mt-[0.3em] ml-[30%] w-fit -rotate-6 text-[0.6em] text-clay-dark">behind it</Brush>
                    </h2>
                    <p className="mt-5 max-w-md text-balance font-medium leading-snug">
                        Read how they learned, what they make and why they keep at it.
                    </p>
                    <Link to="/stories" className="btn btn-ink mt-6">Meet the artisans</Link>
                </div>
            </div>
        </section>
    );
};

export default function LandingPage() {
    const { user } = useAuth();
    usePageTitle();

    const isArtisan = user?.role === "artisan";
    const sellLink = isArtisan
        ? { to: "/artisan/dashboard" }
        : { to: "/auth", state: { preferredRole: "artisan" } };

    return (
        <MotionConfig reducedMotion="user">
            <main
                id="main"
                tabIndex={-1}
                data-tone="gold"
                className="tone-light flex-1 overflow-x-clip bg-paper text-ink outline-none"
            >
                <Hero user={user} isArtisan={isArtisan} sellLink={sellLink} />
                <EveryPiece />
                <CategoryWords />
                <FreshPieces />
                <HowItWorks isArtisan={isArtisan} sellLink={sellLink} />
                <PotScene />
            </main>
        </MotionConfig>
    );
}

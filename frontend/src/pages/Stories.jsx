import { Link } from "react-router-dom";
import { BookOpen } from "lucide-react";
import Page from "../components/Page";
import Pot from "../components/Pot";
import SafeImage from "../components/SafeImage";
import { GlazeDrips } from "../components/Slip";
import { EmptyState, ErrorState, Loader } from "../components/Feedback";
import { useApi } from "../hooks/useApi";

// [shape, glaze, width]
const POT_ROW = [
  ["matka", "terracotta", "w-[28%]"],
  ["surahi", "indigo", "w-[25%]"],
  ["bowl", "forest", "w-[23%]"],
  ["vase", "cream", "w-[25%]"],
];

const Hero = () => (
  <section className="bg-terracotta text-ink">
    <div className="mx-auto flex max-w-[1400px] flex-col justify-between gap-10 px-5 pb-16 pt-10 md:flex-row md:items-end md:px-8 md:pb-24">
      <div>
        <h1 className="font-display text-[clamp(4.2rem,9vw,9rem)] leading-[1.04]">
          The hands
          <span className="relative -mt-[0.2em] ml-[0.6em] block w-fit -rotate-6 font-brush text-[0.66em] text-cream">
            behind it
          </span>
        </h1>
        <p className="mt-8 max-w-md text-lg leading-snug">
          Meet the craftspeople keeping India's centuries-old traditions alive, one piece at a time.
        </p>
      </div>
      <div className="flex w-full max-w-[560px] items-end -space-x-[2%] md:w-1/2">
        {POT_ROW.map(([shape, glaze, width]) => (
          <Pot key={shape} shape={shape} glaze={glaze} className={`${width} shrink-0`} />
        ))}
      </div>
    </div>
  </section>
);

const StoryCard = ({ artisan }) => (
  <Link
    to={`/artisans/${artisan._id}`}
    className="group flex flex-col overflow-hidden rounded-[28px] bg-paper text-ink transition duration-300 hover:-translate-y-2 hover:-rotate-1 hover:bg-gold"
  >
    <div className="relative aspect-[4/3] w-full overflow-hidden bg-slip">
      <SafeImage
        src={artisan.profileImage}
        alt={artisan.name}
        fallback={<Pot shape="matka" glaze="terracotta" className="h-[70%]" />}
        className="transition duration-700 group-hover:scale-105"
      />
      {artisan.experience && (
        <span className="absolute bottom-4 left-4 -rotate-6 rounded-full bg-gold px-4 py-1.5 font-display text-xl text-ink">
          {artisan.experience} years of mastery
        </span>
      )}
    </div>

    <div className="flex flex-1 flex-col p-6 md:p-7">
      <p className="font-mono text-xs uppercase text-clay group-hover:text-ink">
        {[...new Set([artisan.craft, artisan.artForm, artisan.location])].filter(Boolean).join(" / ") || "Artisan"}
      </p>
      <h2 className="mt-2 font-display text-5xl">{artisan.name}</h2>
      {/* Only quote words the artisan actually wrote */}
      {artisan.bio || artisan.story ? (
        <p className="mt-4 line-clamp-3 leading-relaxed">"{artisan.bio || artisan.story}"</p>
      ) : (
        <p className="mt-4 leading-relaxed text-stone group-hover:text-ink">
          Discover the pieces and traditions of this KalaSetu artisan.
        </p>
      )}
      <p className="mt-auto pt-6 font-mono text-[13px] uppercase underline underline-offset-4">Read story</p>
    </div>
  </Link>
);

const Stories = () => {
  const { data, loading, error, reload } = useApi("/auth/artisans", "Failed to load artisan stories.");
  const artisans = data?.artisans || [];

  return (
    <Page title="Artisan Stories" tone="dark" hero={<Hero />}>
      <GlazeDrips className="text-terracotta" />
      <div aria-hidden="true" className="h-20 md:h-32" />
      {loading && <Loader tone="dark">Gathering artisan voices...</Loader>}
      {error && <ErrorState tone="dark" message={error} onRetry={reload} />}

      {data && artisans.length === 0 && (
        <EmptyState
          icon={BookOpen}
          tone="dark"
          title="Stories are coming soon."
          action={<Link to="/marketplace" className="btn btn-gold">Explore Marketplace</Link>}
        >
          Our artisan community is growing. Check back soon or explore the marketplace.
        </EmptyState>
      )}

      <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
        {artisans.map((artisan) => <StoryCard key={artisan._id} artisan={artisan} />)}
      </div>
    </Page>
  );
};

export default Stories;

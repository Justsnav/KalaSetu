import { useParams } from "react-router-dom";
import { MapPin, Award, Package } from "lucide-react";
import Page, { BackLink, PageHeader } from "../components/Page";
import ProductCard, { ProductGrid } from "../components/ProductCard";
import Pot from "../components/Pot";
import SafeImage from "../components/SafeImage";
import { EmptyState, ErrorState, Loader } from "../components/Feedback";
import { useApi } from "../hooks/useApi";
import { pluralize } from "../lib/format";

const ProfileView = ({ artisan, products }) => (
  <>
    {/* HERO */}
    <section className="relative overflow-hidden rounded-[28px] bg-terracotta p-7 text-ink md:p-12 lg:p-16">
      <div className="relative flex flex-col items-center gap-8 text-center md:flex-row md:gap-12 md:text-left">
        <div className="h-48 w-48 shrink-0 overflow-hidden rounded-full border-2 border-ink bg-slip sm:h-56 sm:w-56">
          <SafeImage
            src={artisan.profileImage}
            alt={artisan.name}
            loading="eager"
            fallback={<Pot shape="matka" glaze="indigo" className="h-[68%]" />}
          />
        </div>

        <div className="min-w-0">
          <p className="eyebrow -rotate-3 text-cream md:ml-2 md:w-fit">
            master craftsperson
          </p>
          <h1 className="mt-4 font-display text-6xl md:text-5xl">{artisan.name}</h1>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-3 text-sm md:justify-start">
            {artisan.location && (
              <span className="flex items-center gap-1.5">
                <MapPin size={15} /> {artisan.location}
              </span>
            )}
            {artisan.craft && (
              <span className="rounded-full border-[1.5px] border-ink px-4 py-1 font-mono text-xs uppercase">{artisan.craft}</span>
            )}
            {artisan.artForm && artisan.artForm !== artisan.craft && (
              <span className="rounded-full border-[1.5px] border-ink px-4 py-1 font-mono text-xs uppercase">{artisan.artForm}</span>
            )}
            {artisan.experience && (
              <span className="flex items-center gap-1.5 text-sm">
                <Award size={14} /> {artisan.experience} Years of Heritage Experience
              </span>
            )}
          </div>

          {artisan.bio && (
            <p className="mt-5 max-w-2xl text-lg leading-relaxed">"{artisan.bio}"</p>
          )}
        </div>
      </div>
    </section>

    {/* STORY */}
    <section className="px-2 py-16 md:py-24">
      <div className="mx-auto max-w-3xl">
        <p className="eyebrow -rotate-3 text-gold">
          the journey
        </p>
        <h2 className="mt-3 font-display text-5xl">Preserving Tradition with Every Stroke</h2>
        <p className="mt-6 whitespace-pre-line leading-relaxed text-sand">
          {artisan.story ||
            `${artisan.name} is dedicated to handcrafting heirloom treasures using traditional methods passed down through generations. When you acquire a piece from their studio, you are directly supporting their family and community.`}
        </p>
        <p className="mt-8 text-gold">
          You are not just buying a product. You are honoring the person, dedication, and cultural heritage behind it.
        </p>
      </div>
    </section>

    {/* CREATIONS */}
    <section>
      <PageHeader eyebrow="Master Collection" title={`Creations by ${artisan.name}`} tone="dark" as="h2">
        {pluralize(products.length, "creation")}
      </PageHeader>

      {products.length === 0 ? (
        <EmptyState icon={Package} tone="dark" as="h3" title="No creations listed yet">
          This artisan is currently crafting new pieces in their workshop. Check back soon.
        </EmptyState>
      ) : (
        <ProductGrid>
          {products.map((product) => (
            <ProductCard key={product._id} product={{ ...product, artistId: artisan }} />
          ))}
        </ProductGrid>
      )}
    </section>
  </>
);

const ArtisanProfile = () => {
  const { id } = useParams();
  const { data, loading, error, reload } = useApi(
    `/auth/artisans/${id}`,
    "This artisan profile could not be found."
  );

  return (
    <Page title={data?.artisan.name || "Artisan"} tone="dark">
      <BackLink to="/stories" tone="dark">Back to Artisan Stories</BackLink>
      {loading && <Loader tone="dark">Connecting to artisan workshop...</Loader>}
      {error && <ErrorState tone="dark" message={error} onRetry={reload} />}
      {data && <ProfileView artisan={data.artisan} products={data.products || []} />}
    </Page>
  );
};

export default ArtisanProfile;

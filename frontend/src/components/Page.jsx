import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { usePageTitle } from "../hooks/usePageTitle";

/** Page body: sets the tab title, the light/dark surface (and header colour, if `bar` differs) and the content width. */
const Page = ({ title, tone = "light", bar, width = "max-w-[1400px]", hero, children }) => {
  usePageTitle(title);

  return (
    <main
      id="main"
      tabIndex={-1}
      data-tone={bar || tone}
      className={`flex-1 animate-page-in overflow-x-clip outline-none ${
        tone === "dark" ? "bg-ink text-cream" : "tone-light bg-paper text-bark"
      }`}
    >
      {hero}
      <div className={`relative mx-auto px-5 py-8 md:px-8 lg:py-12 ${width}`}>{children}</div>
    </main>
  );
};

export const BackLink = ({ to, tone = "light", children }) => (
  <Link
    to={to}
    className={`group mb-8 inline-flex items-center gap-2 font-mono text-[13px] uppercase transition ${
      tone === "dark" ? "text-ash hover:text-gold" : "text-stone hover:text-clay"
    }`}
  >
    <ArrowLeft size={16} className="transition group-hover:-translate-x-1" />
    {children}
  </Link>
);

export const PageHeader = ({ eyebrow, title, tone = "light", as: Heading = "h1", children }) => {
  const dark = tone === "dark";
  return (
    <div
      className={`mb-10 flex flex-wrap items-end justify-between gap-4 border-b-[1.5px] pb-6 ${
        dark ? "border-white/20" : "border-ink"
      }`}
    >
      <div>
        <p className={`eyebrow ${dark ? "text-gold" : "text-clay"}`}>{eyebrow}</p>
        <Heading
          className={`mt-1 font-display ${Heading === "h1" ? "text-5xl md:text-7xl" : "text-4xl md:text-6xl"} ${
            dark ? "text-cream" : "text-bark-deep"
          }`}
        >
          {title}
        </Heading>
      </div>
      <div className={`font-mono text-[13px] ${dark ? "text-ash" : "text-stone"}`}>{children}</div>
    </div>
  );
};

export default Page;

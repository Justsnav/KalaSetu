import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Logo from "./Logo";

const Column = ({ title, links }) => (
  <div>
    <h3 className="text-sm font-bold">{title}</h3>
    <ul className="mt-4 space-y-3 font-mono text-[13px] uppercase">
      {links.map(({ label, ...link }) => (
        <li key={label}>
          <Link
            {...link}
            className="text-gold underline decoration-transparent underline-offset-4 transition hover:decoration-current"
          >
            {label}
          </Link>
        </li>
      ))}
    </ul>
  </div>
);

const Footer = () => {
  const { user } = useAuth();
  const isArtisan = user?.role === "artisan";

  const explore = [
    { to: "/marketplace", label: "Marketplace" },
    { to: "/stories", label: "Artisan Stories" },
  ];
  const account = isArtisan
    ? [
        { to: "/artisan/dashboard", label: "Your Studio" },
        { to: "/artisan/orders", label: "Customer Orders" },
      ]
    : user
      ? [
          { to: "/orders", label: "My Orders" },
          { to: "/profile", label: "Your Profile" },
        ]
      : [
          { to: "/auth", label: "Login", state: { mode: "login" } },
          { to: "/auth", label: "Sell Your Craft", state: { preferredRole: "artisan" } },
        ];

  return (
    <footer className="border-t border-white/10 bg-ink text-cream">
      <div className="mx-auto max-w-[1600px] px-5 pb-10 pt-20 md:px-10 md:pt-28">
        <div className="flex flex-col justify-between gap-14 lg:flex-row">
          <div>
            <h2 className="font-display text-[clamp(3.6rem,9vw,8.5rem)] leading-[1.04]">
              Bring something
              <br />
              handmade home
            </h2>
            <Link to="/marketplace" className="btn btn-gold mt-10">Find your piece</Link>
          </div>
          <div className="grid grid-cols-2 gap-10 sm:gap-20 lg:pt-4">
            <Column title="Look around" links={explore} />
            <Column title={isArtisan ? "Your studio" : "Your account"} links={account} />
          </div>
        </div>
        <div className="mt-20 flex flex-wrap items-end justify-between gap-6 border-t border-cream/25 pt-8">
          <Logo className="text-5xl" accent="text-gold" />
          <div className="text-sm text-dust">
            <p>Where art finds its people.</p>
            <p className="mt-1 font-brush text-2xl text-gold">by Abhinav Kumar</p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

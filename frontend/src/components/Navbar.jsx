import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useLogout } from "../hooks/useLogout";
import Logo from "./Logo";
import { LogOut, ShoppingBag, User } from "lucide-react";

const ARTISAN_LINKS = [
  { to: "/artisan/dashboard", label: "Dashboard", note: "your studio" },
  { to: "/add-product", label: "Add Product", note: "something new" },
  { to: "/artisan/orders", label: "Orders", note: "on their way" },
  { to: "/stories", label: "Stories", note: "fellow makers" },
  { to: "/marketplace", label: "Marketplace", note: "look around" },
];

const GUEST_LINKS = [
  { to: "/marketplace", label: "Explore", note: "the marketplace" },
  { to: "/stories", label: "Stories", note: "meet the makers" },
];

const BUYER_LINKS = [...GUEST_LINKS, { to: "/orders", label: "My Orders", note: "on their way" }];

const Navbar = () => {
  const { user, loading } = useAuth();
  const { totalItems } = useCart();
  const logout = useLogout();
  const { pathname } = useLocation();

  // Remember which page the menu was opened on, so navigating closes it
  const [menuPath, setMenuPath] = useState(null);
  const menuOpen = menuPath === pathname;
  const closeMenu = () => setMenuPath(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e) => e.key === "Escape" && setMenuPath(null);
    window.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const isArtisan = user?.role === "artisan";
  const links = isArtisan ? ARTISAN_LINKS : user ? BUYER_LINKS : GUEST_LINKS;
  const menuLinks = [
    ...(isArtisan ? [] : [{ to: "/", label: "Home", note: "start here" }]),
    ...links,
    ...(user ? [{ to: "/profile", label: "Profile", note: "that's you" }] : []),
  ];
  // Artisans rarely shop, so their cart only appears once it holds something
  const showCart = !isArtisan || totalItems > 0;

  const handleLogout = () => {
    closeMenu();
    logout();
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-(--bar) text-(--bar-text) transition-colors duration-300">
      <div className="mx-auto grid h-[76px] max-w-[1600px] grid-cols-[1fr_auto_1fr] items-center gap-3 px-4 md:px-8">
        <div className="flex items-center gap-8">
          {/* MENU TOGGLE: three uneven strokes that cross into an X */}
          <button
            onClick={() => setMenuPath(menuOpen ? null : pathname)}
            aria-expanded={menuOpen}
            aria-controls="site-menu"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            className="group -ml-2 flex h-11 w-12 shrink-0 flex-col justify-center gap-[7px] px-2"
          >
            {["w-8", "w-5 group-hover:w-8", "w-6 group-hover:w-8"].map((width, index) => (
              <span
                key={width}
                className={`h-[2.5px] origin-center rounded-full bg-current transition-all duration-300 ${
                  menuOpen ? ["w-8 translate-y-[9.5px] rotate-45", "w-0 opacity-0", "w-8 -translate-y-[9.5px] -rotate-45"][index] : width
                }`}
              />
            ))}
          </button>

          {/* DESKTOP LINKS */}
          <nav aria-label="Main" className="hidden items-center gap-7 font-mono text-[13px] uppercase xl:flex">
            {links.slice(0, 3).map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `whitespace-nowrap underline decoration-2 underline-offset-8 transition ${
                    isActive ? "decoration-current" : "decoration-transparent hover:decoration-current"
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>
        </div>

        {/* LOGO */}
        <Link to={isArtisan ? "/artisan/dashboard" : "/"} className="relative transition hover:-rotate-2">
          <Logo className="text-4xl md:text-[42px]" />
          {isArtisan && (
            <span className="absolute -bottom-2 -right-7 hidden -rotate-6 font-brush text-lg text-(--bar-accent) sm:block">
              studio
            </span>
          )}
        </Link>

        <div className="flex items-center justify-end gap-2 md:gap-3">
          {/* ACCOUNT (hidden until we know who is signed in, to avoid a flash) */}
          {!loading && (
            <div className="hidden items-center gap-3 font-mono text-[13px] uppercase xl:flex">
              {user ? (
                <>
                  <NavLink
                    to="/profile"
                    className="flex h-11 items-center gap-2 rounded-full border-[1.5px] border-current/30 px-4 transition hover:border-current aria-[current=page]:border-current"
                  >
                    <User size={16} />
                    <span className="max-w-[110px] truncate">{user.name}</span>
                  </NavLink>
                  <button
                    onClick={handleLogout}
                    title="Logout"
                    aria-label="Logout"
                    className="flex h-11 w-11 items-center justify-center rounded-full border-[1.5px] border-current/30 transition hover:border-current"
                  >
                    <LogOut size={15} />
                  </button>
                </>
              ) : (
                <Link
                  to="/auth"
                  state={{ mode: "login" }}
                  className="underline decoration-transparent decoration-2 underline-offset-8 transition hover:decoration-current"
                >
                  Login / Join
                </Link>
              )}
            </div>
          )}

          {/* CART */}
          {showCart && (
            <Link
              to="/cart"
              aria-label={`Cart, ${totalItems} ${totalItems === 1 ? "item" : "items"}`}
              className="flex h-11 min-w-11 items-center justify-center gap-2 rounded-full bg-(--bar-text) px-3.5 font-mono text-[13px] text-(--bar) transition hover:opacity-85"
            >
              <ShoppingBag size={17} />
              {totalItems > 0 && <span>{totalItems}</span>}
            </Link>
          )}
        </div>
      </div>

      {/* FULL-SCREEN MENU */}
      {menuOpen && (
        <nav
          id="site-menu"
          aria-label="Menu"
          className="absolute inset-x-0 top-full flex h-[calc(100dvh-76px)] animate-menu-in flex-col justify-between gap-8 overflow-y-auto bg-(--bar) px-5 pb-8 pt-4 md:px-10"
        >
          <ul>
            {menuLinks.map(({ to, label, note }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  onClick={closeMenu}
                  className="group flex w-fit items-baseline gap-4 font-display text-[clamp(2.6rem,min(9.5vw,10.5dvh),6.5rem)] leading-[1.12] transition-transform duration-300 hover:translate-x-3 aria-[current=page]:text-(--bar-accent)"
                >
                  {label}
                  <span className="hidden -rotate-6 font-brush text-3xl opacity-0 transition group-hover:opacity-100 md:inline">
                    {note}
                  </span>
                </NavLink>
              </li>
            ))}
          </ul>

          {!loading &&
            (user ? (
              <button onClick={handleLogout} className="btn w-full border-[1.5px] border-current sm:w-fit">
                <LogOut size={16} /> Logout
              </button>
            ) : (
              <Link to="/auth" state={{ mode: "login" }} className="btn w-full bg-(--bar-text) text-(--bar) sm:w-fit">
                Login / Join KalaSetu
              </Link>
            ))}
        </nav>
      )}
    </header>
  );
};

export default Navbar;

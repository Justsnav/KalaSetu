import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";

const Layout = () => (
  <div className="flex min-h-screen flex-col bg-ink">
    <a
      href="#main"
      className="sr-only z-50 rounded-lg bg-gold px-4 py-2 text-sm font-semibold text-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
    >
      Skip to content
    </a>
    <Navbar />
    <Outlet />
    <Footer />
  </div>
);

export default Layout;

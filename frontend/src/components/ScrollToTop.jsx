import { useEffect } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

/** Start new pages at the top, but leave Back/Forward to the browser. */
const ScrollToTop = () => {
  const { pathname } = useLocation();
  const navigationType = useNavigationType();

  useEffect(() => {
    if (navigationType !== "POP") window.scrollTo(0, 0);
  }, [pathname, navigationType]);

  return null;
};

export default ScrollToTop;

import { useEffect } from "react";

export function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | KalaSetu` : "KalaSetu | Where Art Finds Its People";
  }, [title]);
}

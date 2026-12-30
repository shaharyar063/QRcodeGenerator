import { useEffect } from "react";
import { useLocation } from "wouter";

let isBackOrForward = false;
if (typeof window !== "undefined") {
  window.addEventListener("popstate", () => {
    isBackOrForward = true;
  });
}

const isGeneratorPage = (path: string) => path.startsWith("/qr-code-generator/");
let previousPath: string | null = null;

/** Start new pages at the top. Back and forward keep the browser's own position. */
export function useScrollToTop(): void {
  const [path] = useLocation();

  useEffect(() => {
    const from = previousPath;
    previousPath = path;
    if (from === null || from === path) return;
    if (isBackOrForward) {
      isBackOrForward = false;
      return;
    }
    if (window.location.hash) return;
    // Switching type inside the generator should not make it jump.
    if (isGeneratorPage(from) && isGeneratorPage(path) && window.scrollY < 600) return;
    window.scrollTo(0, 0);
  }, [path]);
}

/** Scroll to the section named in the address, e.g. /#handwritten-qr. */
export function scrollToHash(): void {
  const id = window.location.hash.slice(1);
  if (id) document.getElementById(id)?.scrollIntoView();
}

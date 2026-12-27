import { useCallback } from "react";
import { flushSync } from "react-dom";
import { useSmoothScroll } from "@/components/studio/SmoothScroll";

/** Farthest place, in screens, that the page still scrolls to. */
const NEAR = 1.5;

/** Place on the page, leaving out the slide of the page that is entering. */
export function restingTop(element: HTMLElement) {
  let top = 0;
  for (
    let node: HTMLElement | null = element;
    node;
    node = node.offsetParent as HTMLElement | null
  )
    top += node.offsetTop;
  const { scrollPaddingTop } = getComputedStyle(document.documentElement);
  return top - (parseFloat(scrollPaddingTop) || 0);
}

/**
 * Goes to a place on the current page. Scrolling past ten screens of 3D scenes
 * takes long and drops frames, so a far place is cut to instead: the browser
 * blends pictures of the two places, see `::view-transition` in `brand.css`.
 */
export function useTravel() {
  const scroll = useSmoothScroll();
  return useCallback(
    (place: number, { instant = false } = {}) => {
      const lenis = scroll?.current;
      lenis?.resize();
      const root = document.documentElement;
      const top = Math.max(
        0,
        Math.min(place, root.scrollHeight - window.innerHeight),
      );
      const distance = top - window.scrollY;
      const cut = () => {
        if (lenis) lenis.scrollTo(top, { immediate: true, force: true });
        else window.scrollTo({ top, behavior: "instant" });
      };
      if (
        instant ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      )
        return cut();
      if (Math.abs(distance) < window.innerHeight * NEAR) {
        if (lenis)
          lenis.scrollTo(top, {
            force: true,
            duration: 0.9,
            easing: (t) => 1 - Math.pow(1 - t, 4),
          });
        else window.scrollTo({ top, behavior: "smooth" });
        return;
      }
      if (!document.startViewTransition) return cut();
      root.style.setProperty("--travel", distance > 0 ? "1" : "-1");
      document.startViewTransition(() => flushSync(cut));
    },
    [scroll],
  );
}

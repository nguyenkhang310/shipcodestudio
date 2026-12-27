import type { MouseEvent } from "react";
import { useLocation } from "react-router-dom";
import { restingTop, useTravel } from "./useTravel";

/** Clicking the link of an already selected section still returns to it. */
export function useFollowAnchor() {
  const { pathname, hash } = useLocation();
  const travel = useTravel();
  return (event: MouseEvent<HTMLAnchorElement>, to: string) => {
    if (
      pathname !== "/" ||
      !to.includes("#") ||
      hash !== "#" + to.split("#")[1] ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    const target = document.getElementById(to.split("#")[1]);
    if (!target) return;
    event.preventDefault();
    requestAnimationFrame(() => travel(restingTop(target)));
  };
}

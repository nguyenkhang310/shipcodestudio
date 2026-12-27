/**
 * Scroll positions of the opening show, in screens scrolled since its start.
 * The 3D stage and the text on top of it both read this file.
 */
export const HERO = 1.1;
export const STEP = 0.75;
export const STEPS = 4;
export const PRODUCT = 1.25;
export const PRODUCTS = 4;

export const VOYAGE_END = HERO + STEP * STEPS;
export const LENGTH = VOYAGE_END + PRODUCT * PRODUCTS;

/** Where a product has fully arrived; navigation lands here. */
export const productAt = (index: number) =>
  VOYAGE_END + PRODUCT * (index + 0.42);

export type Beat =
  | { kind: "hero" }
  | { kind: "step"; index: number }
  /** The edge between two worlds is crossing the screen; no text. */
  | { kind: "cut" }
  | { kind: "product"; index: number };

/** Which text is on screen at a scroll position. */
export function beatAt(position: number): Beat {
  if (position < HERO * 0.5) return { kind: "hero" };
  const step = (position - VOYAGE_END) / PRODUCT;
  if (step < -0.13) {
    const index = Math.floor((position - HERO) / STEP);
    return { kind: "step", index: Math.min(STEPS - 1, Math.max(0, index)) };
  }
  const edge = Math.round(step);
  if (edge < PRODUCTS && step > edge - 0.1 && step < edge + 0.02)
    return { kind: "cut" };
  const index = Math.floor(step);
  if (index < 0) return { kind: "cut" };
  return { kind: "product", index: Math.min(PRODUCTS - 1, index) };
}

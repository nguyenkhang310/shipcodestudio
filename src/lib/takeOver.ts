/**
 * index.html already shows the first screen, with its entrance running, when
 * React replaces it. The new elements continue that entrance from the same
 * moment: `--seen` moves their animations back by the time already shown.
 */
let startedAt: number | null = null;

const picture = () =>
  document.querySelector<HTMLElement>(".opening .show-logo img");

/** Call right before React's first render. */
export function noteOpening() {
  const [entrance] = picture()?.getAnimations?.() ?? [];
  if (entrance)
    startedAt = performance.now() - Number(entrance.currentTime ?? 0);
}

/** Call when the new first screen has just been placed in the page. */
export function continueOpening() {
  const root = document.documentElement.style;
  if (startedAt === null) root.removeProperty("--seen");
  else
    root.setProperty(
      "--seen",
      `${Math.round(startedAt - performance.now())}ms`,
    );
  startedAt = null;
}

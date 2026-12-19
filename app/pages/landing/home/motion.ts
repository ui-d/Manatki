/** Minimum horizontal travel, in pixels, for a drag to count as a swipe. */
const SWIPE_DISTANCE = 42;
/** How long after a swipe the follow-up click is swallowed, in ms. */
const CLICK_GUARD_MS = 300;

/**
 * Call `onSwipe` with +1 (swiped left, go forward) or -1 (swiped right) when
 * a pointer is dragged mostly sideways across `surface`. Listeners are
 * removed when `signal` aborts.
 */
export function swipe(
  surface: HTMLElement,
  onSwipe: (direction: number) => void,
  signal: AbortSignal,
): void {
  let start: [number, number] | null = null;
  const reset = (): void => {
    start = null;
  };
  surface.addEventListener(
    "pointerdown",
    (e) => {
      start = [e.clientX, e.clientY];
    },
    { signal },
  );
  surface.addEventListener("pointercancel", reset, { signal });
  surface.addEventListener("pointerleave", reset, { signal });
  surface.addEventListener(
    "pointerup",
    (e) => {
      if (!start) return;
      const delta = e.clientX - start[0];
      const vertical = e.clientY - start[1];
      start = null;
      if (Math.abs(delta) <= SWIPE_DISTANCE) return;
      if (Math.abs(delta) <= Math.abs(vertical)) return;
      onSwipe(-Math.sign(delta));
      // Swallow the click that follows a swipe so it does not also select.
      const guard = new AbortController();
      surface.addEventListener(
        "click",
        (click) => {
          click.preventDefault();
          click.stopPropagation();
        },
        {
          once: true,
          capture: true,
          signal: AbortSignal.any([signal, guard.signal]),
        },
      );
      setTimeout(() => guard.abort(), CLICK_GUARD_MS);
    },
    { signal },
  );
}

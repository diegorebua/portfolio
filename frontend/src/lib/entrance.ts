// The opening and the page transitions cover the screen for a moment. They say
// here when it will be clear again, on the performance.now() clock, so the
// entrance animations of the page underneath start as it comes into view.
let clearAt = 0;

export function holdEntrancesUntil(time: number) {
  clearAt = time;
}

/** Seconds left until the screen is clear. */
export function entranceDelay(): number {
  return Math.max(0, (clearAt - performance.now()) / 1000);
}

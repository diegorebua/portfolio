// The page transition covers the screen for a moment. It says here when it will
// be clear again, on the performance.now() clock, so the entrance animations of
// the page underneath start as it comes into view.
let clearAt = 0;

export function holdEntrancesUntil(time: number) {
  clearAt = time;
}

/** Seconds left until the screen is clear. */
export function entranceDelay(): number {
  return Math.max(0, (clearAt - performance.now()) / 1000);
}

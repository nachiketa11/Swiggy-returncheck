import type { HostelSettings, Meal, ReturnEstimate } from "../types/index.ts";

export const DAY = 1440;
/** A cutoff that passed within this window still counts as tonight's, not tomorrow's. */
const RECENTLY_PASSED = 6 * 60;

const mod = (value: number, by: number) => ((value % by) + by) % by;
const valid = (n: number | null): n is number => n !== null && Number.isFinite(n) && n >= 0;

/** Signed minutes from `now` to the relevant cutoff, handling midnight in both directions. */
export function minutesUntilCutoff(now: number, cutoff: number): number {
  return mod(cutoff - now + RECENTLY_PASSED, DAY) - RECENTLY_PASSED;
}

/** Return = now + delivery ETA + pickup and walk + delay buffer. Never guesses a missing input. */
export function estimateReturn(
  now: number,
  etaMinutes: number | null,
  settings: Pick<HostelSettings, "cutoff" | "pickupWalkMinutes" | "bufferMinutes">,
): ReturnEstimate {
  const { cutoff, pickupWalkMinutes, bufferMinutes } = settings;
  const gateArrival = valid(etaMinutes) ? now + etaMinutes : null;
  if (gateArrival === null || !valid(pickupWalkMinutes) || !valid(bufferMinutes) || !valid(cutoff)) {
    return { status: "unknown", gateArrival };
  }
  const estimatedReturn = gateArrival + pickupWalkMinutes + bufferMinutes;
  const minutesToCutoff = now + minutesUntilCutoff(now, cutoff) - estimatedReturn;
  return {
    status: minutesToCutoff >= 0 ? "on-time" : "too-late",
    gateArrival,
    estimatedReturn,
    minutesToCutoff,
  };
}

/**
 * Faster meals that return strictly before last entry, closest match first.
 * Vegetarian choices are only ever swapped for vegetarian ones.
 */
export function findFasterMeals(selected: Meal, meals: Meal[], now: number, settings: HostelSettings): Meal[] {
  const score = (m: Meal) =>
    (m.price === null || selected.price === null ? 0 : Math.abs(m.price - selected.price)) + (m.category === selected.category ? 0 : 25) + (m.etaMinutes ?? 0) / 5;
  return meals
    .filter((m) => {
      if (m.id === selected.id || m.etaMinutes === null || m.unavailable || (selected.veg && !m.veg)) return false;
      if (selected.etaMinutes !== null && m.etaMinutes >= selected.etaMinutes) return false;
      const e = estimateReturn(now, m.etaMinutes, settings);
      return e.status === "on-time" && e.minutesToCutoff > 0;
    })
    .sort((a, b) => score(a) - score(b));
}

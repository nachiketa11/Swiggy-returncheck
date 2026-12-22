import assert from "node:assert/strict";
import { test } from "node:test";
import { estimateReturn, findFasterMeals } from "../src/lib/calculator.ts";
import { DEFAULT_SETTINGS as S, MEALS, START_TIME } from "../src/lib/mock-data.ts";
import { formatTime } from "../src/lib/utils.ts";

const meal = (id: string) => MEALS.find((m) => m.id === id)!;
function check(now: number, id: string, settings = S) {
  const e = estimateReturn(now, meal(id).etaMinutes, settings);
  if (e.status === "unknown") return [e.status];
  return [e.status, formatTime(e.gateArrival), formatTime(e.estimatedReturn), e.minutesToCutoff];
}

test("1: biryani at 08:15 is 17 minutes late", () =>
  assert.deepEqual(check(START_TIME, "chicken-biryani"), ["too-late", "09:00 PM", "09:17 PM", -17]));
test("2: veg rice bowl at 08:15 has 3 minutes to spare", () =>
  assert.deepEqual(check(START_TIME, "veg-rice-bowl"), ["on-time", "08:40 PM", "08:57 PM", 3]));
test("3: the same bowl at 08:19 is 1 minute late", () =>
  assert.deepEqual(check(START_TIME + 4, "veg-rice-bowl"), ["too-late", "08:44 PM", "09:01 PM", -1]));
test("4: a 09:30 cutoff makes biryani on time", () =>
  assert.deepEqual(check(START_TIME, "chicken-biryani", { ...S, cutoff: 1290 }), ["on-time", "09:00 PM", "09:17 PM", 13]));
test("5: walk and buffer changes flow through", () =>
  assert.deepEqual(check(START_TIME, "veg-rice-bowl", { ...S, pickupWalkMinutes: 20, bufferMinutes: 10 }), ["too-late", "08:40 PM", "09:10 PM", -10]));
test("missing ETA, walk, buffer or cutoff is unknown, never guessed", () => {
  assert.deepEqual(check(START_TIME, "paneer-pulao"), ["unknown"]);
  for (const key of ["pickupWalkMinutes", "bufferMinutes", "cutoff"])
    assert.deepEqual(check(START_TIME, "veg-rice-bowl", { ...S, [key]: null }), ["unknown"]);
});
test("midnight rollover", () => {
  assert.deepEqual(check(23 * 60 + 50, "veg-rice-bowl", { ...S, cutoff: 45 }), ["on-time", "12:15 AM (next day)", "12:32 AM (next day)", 13]);
  assert.deepEqual(check(23 * 60 + 50, "veg-rice-bowl", { ...S, cutoff: 23 * 60 + 59 }).slice(0, 1), ["too-late"]);
  assert.equal(check(5, "veg-rice-bowl")[0], "too-late"); // 12:05 AM, 9 PM already gone
});
test("alternatives: rice bowl leads for biryani; veg stays veg; empty when none fit", () => {
  assert.deepEqual(findFasterMeals(meal("chicken-biryani"), MEALS, START_TIME, S).map((m) => m.id), ["veg-rice-bowl", "chicken-wrap", "veg-meals"]);
  assert.deepEqual(findFasterMeals(meal("veg-rice-bowl"), MEALS, START_TIME + 4, S).map((m) => m.id), ["veg-meals"]);
  assert.deepEqual(findFasterMeals(meal("chicken-biryani"), MEALS, 20 * 60 + 40, S), []);
});

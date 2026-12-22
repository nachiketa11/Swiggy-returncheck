import assert from "node:assert/strict";
import { test } from "node:test";
import { estimateReturn, findFasterMeals } from "../src/lib/calculator.ts";
import { DEFAULT_SETTINGS } from "../src/lib/mock-data.ts";
import { mapSearch, pickRestaurant } from "../src/lib/swiggy-map.ts";

// Shapes follow the output schema Swiggy documents for search_restaurants.
const payload = {
  restaurants: [
    { id: "r1", name: "Open Place", cuisines: ["Biryani"], avgRating: 4.2, distanceKm: 1.4, deliveryTimeMinutes: 31, availabilityStatus: "OPEN" },
    { id: "r2", name: "Shut Place", cuisines: [], deliveryTimeMinutes: 20, availabilityStatus: "CLOSED", nextOpenTime: "opens 11 AM" },
    { id: "r3", name: "Far Place", cuisines: [], availabilityStatus: "UNAVAILABLE" },
  ],
  dishes: [
    { id: "d1", name: "Biryani", price: 240, isVeg: false, inStock: true, restaurantId: "r1", restaurantName: "Open Place", deliveryTimeMinutes: 28 },
    { id: "d2", name: "No ETA dish", restaurantId: "r9", restaurantName: "Elsewhere" },
    { id: "d3", name: "Gone", inStock: false, restaurantId: "r1", deliveryTimeMinutes: 28 },
  ],
  query: "biryani",
};
const by = (name: string) => mapSearch(payload).find((m) => m.name === name)!;

test("maps real fields through unchanged", () => {
  const m = by("Biryani");
  assert.deepEqual([m.price, m.etaMinutes, m.veg, m.distanceKm, m.rating, m.unavailable], [240, 28, false, 1.4, 4.2, null]);
});
test("missing fields stay null and give no return estimate", () => {
  const m = by("No ETA dish");
  assert.deepEqual([m.price, m.etaMinutes, m.veg, m.rating, m.photo], [null, null, null, null, null]);
  assert.equal(estimateReturn(1215, m.etaMinutes, DEFAULT_SETTINGS).status, "unknown");
});
test("closed, unserviceable and out-of-stock results are blocked and listed last", () => {
  assert.equal(by("Shut Place").unavailable, "Closed, opens 11 AM");
  assert.equal(by("Far Place").unavailable, "Not delivering here");
  assert.equal(by("Gone").unavailable, "Out of stock");
  assert.deepEqual(mapSearch(payload).slice(0, 2).map((m) => m.unavailable), [null, null]);
  const slow = { ...by("Biryani"), etaMinutes: 60 };
  assert.ok(findFasterMeals(slow, mapSearch(payload), 1200, DEFAULT_SETTINGS).every((m) => !m.unavailable));
});
test("reads the {data} envelope and survives junk", () => {
  assert.equal(mapSearch({ data: payload }).length, mapSearch(payload).length);
  for (const junk of [null, "x", {}, { dishes: [null, 3, {}] }]) assert.deepEqual(mapSearch(junk), []);
});
test("the single live restaurant is the first one Swiggy marks open with an estimate", () => {
  assert.deepEqual(pickRestaurant(payload), { name: "Open Place", etaMinutes: 31, cuisine: "Biryani", rating: 4.2, distanceKm: 1.4 });
  assert.equal(pickRestaurant({ restaurants: [{ name: "No ETA", availabilityStatus: "OPEN" }, { name: "Shut", availabilityStatus: "CLOSED", deliveryTimeMinutes: 9 }, { name: "No status", deliveryTimeMinutes: 9 }] }), null);
});

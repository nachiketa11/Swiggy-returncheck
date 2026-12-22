import type { LiveRestaurant, Meal } from "../types/index.ts";

type Json = Record<string, unknown>;
const obj = (v: unknown): Json => (v && typeof v === "object" && !Array.isArray(v) ? (v as Json) : {});
const list = (v: unknown): Json[] => (Array.isArray(v) ? v.map(obj) : []);
const text = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : null);
const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) && v >= 0 ? v : null);
const positive = (v: unknown) => num(v) || null;
const flag = (v: unknown) => (typeof v === "boolean" ? v : null);
const image = (v: unknown) => (text(v)?.startsWith("https://") ? text(v) : null);

function closedReason(restaurant: Json, inStock: unknown): string | null {
  const status = text(restaurant.availabilityStatus)?.toUpperCase();
  if (status === "CLOSED") return text(restaurant.nextOpenTime) ? `Closed, ${restaurant.nextOpenTime}` : "Closed";
  if (status && status !== "OPEN") return "Not delivering here";
  return inStock === false ? "Out of stock" : null;
}

const unwrap = (payload: unknown) => {
  const root = obj(payload);
  return root.restaurants || root.dishes ? root : obj(root.data);
};

/** Only a restaurant Swiggy explicitly marks OPEN, with Swiggy's own estimate, qualifies. */
export function pickRestaurant(payload: unknown): LiveRestaurant | null {
  for (const r of list(unwrap(payload).restaurants)) {
    const name = text(r.name);
    const etaMinutes = positive(r.deliveryTimeMinutes);
    if (name && etaMinutes && text(r.availabilityStatus)?.toUpperCase() === "OPEN") {
      return { name, etaMinutes, cuisine: list0(r.cuisines), rating: positive(r.avgRating), distanceKm: num(r.distanceKm) };
    }
  }
  return null;
}

/** Maps the documented search_restaurants payload to cards. A field Swiggy did not return stays null. */
export function mapSearch(payload: unknown): Meal[] {
  const data = unwrap(payload);
  const restaurants = list(data.restaurants);
  const byId = new Map(restaurants.filter((r) => text(r.id)).map((r) => [text(r.id)!, r]));
  const covered = new Set<string>();

  const dishes = list(data.dishes).flatMap((d, i): Meal[] => {
    const name = text(d.name);
    if (!name) return [];
    const rid = text(d.restaurantId);
    const r = (rid && byId.get(rid)) || {};
    if (rid) covered.add(rid);
    return [{
      id: `dish-${text(d.id) ?? i}-${rid ?? ""}`,
      name,
      restaurant: text(d.restaurantName) ?? text(r.name) ?? "Restaurant not given",
      cuisine: list0(r.cuisines) ?? text(d.category) ?? text(d.restaurantAreaName) ?? "",
      category: text(d.category) ?? "dish",
      price: positive(d.price),
      rating: positive(d.restaurantRating) ?? positive(r.avgRating),
      etaMinutes: positive(d.deliveryTimeMinutes) ?? positive(r.deliveryTimeMinutes),
      veg: flag(d.isVeg),
      photo: image(d.imageUrl),
      distanceKm: num(r.distanceKm),
      unavailable: closedReason(r, d.inStock),
    }];
  });

  const places = restaurants.flatMap((r, i): Meal[] => {
    const name = text(r.name);
    if (!name || (text(r.id) && covered.has(text(r.id)!))) return [];
    return [{
      id: `restaurant-${text(r.id) ?? i}`,
      name,
      restaurant: text(r.areaName) ?? "",
      cuisine: list0(r.cuisines) ?? "",
      category: "restaurant",
      price: null,
      priceNote: text(r.costForTwo),
      rating: positive(r.avgRating),
      etaMinutes: positive(r.deliveryTimeMinutes),
      veg: r.veg === true ? true : null, // false only means the restaurant also serves meat
      photo: image(r.imageUrl),
      distanceKm: num(r.distanceKm),
      unavailable: closedReason(r, undefined),
    }];
  });
  // Orderable first; Swiggy's own ranking is kept within each group.
  return [...dishes, ...places].sort((a, b) => Number(!!a.unavailable) - Number(!!b.unavailable));
}

function list0(v: unknown): string | null {
  const items = Array.isArray(v) ? v.filter((x): x is string => typeof x === "string").slice(0, 3) : [];
  return items.length ? items.join(", ") : null;
}

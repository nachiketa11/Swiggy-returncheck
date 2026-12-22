export interface Meal {
  id: string;
  name: string;
  restaurant: string;
  cuisine: string;
  category: string;
  /** null = the source did not provide it. Never filled in with a guess. */
  price: number | null;
  priceNote?: string | null;
  rating: number | null;
  /** Minutes until the rider reaches the gate. null = no estimate available. */
  etaMinutes: number | null;
  veg: boolean | null;
  photo: string | null;
  distanceKm?: number | null;
  /** Why this can't be ordered right now, if it can't. */
  unavailable?: string | null;
}

export interface HostelSettings {
  hostel: string;
  gate: string;
  /** Minutes after midnight. */
  cutoff: number | null;
  pickupWalkMinutes: number | null;
  bufferMinutes: number | null;
}

/** Times are minutes after midnight of the current day; 1440 and above is the next day. */
export type ReturnEstimate =
  | {
      status: "on-time" | "too-late";
      gateArrival: number;
      estimatedReturn: number;
      /** Positive = minutes to spare, negative = minutes after last entry. */
      minutesToCutoff: number;
    }
  | { status: "unknown"; gateArrival: number | null };

export interface Order {
  id: string;
  meal: Meal;
  /** null when a live result came without a price. */
  total: number | null;
  live: boolean;
  settings: HostelSettings;
  estimate: ReturnEstimate;
}

export type LiveErrorCode = "BAD_REQUEST" | "GATE_NOT_SET" | "NEEDS_AUTH" | "RATE_LIMITED" | "TOOL_CHANGED" | "TOOL_FAILED" | "UPSTREAM";

/** Name and estimate exactly as Swiggy returned them. */
export interface LiveRestaurant {
  name: string;
  etaMinutes: number;
  cuisine: string | null;
  rating: number | null;
  distanceKm: number | null;
}

export interface LiveResults {
  ok: true;
  /** "live" only when the data came from Swiggy's production server. */
  source: "live" | "staging" | "test";
  access: "guest" | "signed-in";
  query: string;
  gate: string;
  fetchedAt: string;
  meals: Meal[];
  /** First open restaurant with a delivery estimate, in Swiggy's own order. */
  topRestaurant: LiveRestaurant | null;
  tool: { name: string; inputSchema: unknown };
}
export interface LiveFailure {
  ok: false;
  code: LiveErrorCode;
  message: string;
  retryAfter?: number;
  canConnect?: boolean;
}
export type LiveSearchResponse = LiveResults | LiveFailure;

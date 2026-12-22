export interface Meal {
  id: string;
  name: string;
  restaurant: string;
  cuisine: string;
  category: "rice" | "meals" | "wraps";
  price: number;
  rating: number;
  /** Minutes until the rider reaches the gate. null = no estimate available. */
  etaMinutes: number | null;
  veg: boolean;
  photo: string;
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
  total: number;
  settings: HostelSettings;
  estimate: ReturnEstimate;
}

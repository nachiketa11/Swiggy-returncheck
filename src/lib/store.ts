import type { HostelSettings, LiveResults, Order } from "../types/index.ts";
import { DAY } from "./calculator.ts";
import { DEFAULT_SETTINGS, INITIAL_MEAL_ID, START_TIME } from "./mock-data.ts";

export type View = "food" | "checkout" | "confirmed" | "orders";

export type Mode = "demo" | "live";

export interface State {
  mode: Mode;
  /** Results of the last live search. Demo meals are never stored here. */
  live: LiveResults | null;
  now: number;
  settings: HostelSettings;
  mealId: string | null;
  view: View;
  /** Whether the meal was on time when checkout opened, so a later slip can be called out. */
  wasOnTime: boolean;
  /** Key of the late or unknown estimate the student chose to accept. */
  accepted: string | null;
  orders: Order[];
}

export const initialState: State = {
  mode: "demo",
  live: null,
  now: START_TIME,
  settings: DEFAULT_SETTINGS,
  mealId: INITIAL_MEAL_ID,
  view: "food",
  wasOnTime: false,
  accepted: null,
  orders: [],
};

export type Action =
  | { type: "advance"; minutes: number }
  | { type: "setTime"; now: number }
  | { type: "settings"; patch: Partial<HostelSettings> }
  | { type: "select"; mealId: string; onTime: boolean }
  | { type: "view"; view: View }
  | { type: "checkout"; onTime: boolean }
  | { type: "accept"; key: string }
  | { type: "ordered"; order: Order }
  | { type: "mode"; mode: Mode; now: number }
  | { type: "liveResults"; results: LiveResults; mealId: string | null }
  | { type: "clearLive" }
  | { type: "reset" };

export function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "advance": return { ...state, now: (state.now + action.minutes) % DAY };
    case "setTime": return { ...state, now: action.now };
    case "settings": {
      const settings = { ...state.settings, ...action.patch };
      // Live results belong to one gate, so a new gate needs a new search.
      if (state.mode === "live" && settings.gate !== state.settings.gate) return { ...state, settings, live: null, mealId: null, accepted: null };
      return { ...state, settings };
    }
    case "mode": return { ...state, mode: action.mode, now: action.now, live: null, view: "food", accepted: null, mealId: action.mode === "demo" ? INITIAL_MEAL_ID : null };
    case "clearLive": return state.mode === "live" ? { ...state, live: null, mealId: null, accepted: null } : state;
    case "liveResults":
      // A slow reply for a gate or mode the student has since left is dropped.
      if (state.mode !== "live" || action.results.gate !== state.settings.gate) return state;
      return { ...state, live: action.results, mealId: action.mealId, accepted: null };
    case "select": return { ...state, mealId: action.mealId, wasOnTime: action.onTime, accepted: null };
    case "view": return { ...state, view: action.view };
    case "checkout": return { ...state, view: "checkout", wasOnTime: action.onTime, accepted: null };
    case "accept": return { ...state, accepted: action.key };
    case "ordered": return { ...state, view: "confirmed", accepted: null, orders: [action.order, ...state.orders] };
    case "reset": return initialState;
  }
}

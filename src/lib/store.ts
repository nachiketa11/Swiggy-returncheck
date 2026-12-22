import type { HostelSettings, Order } from "../types/index.ts";
import { DAY } from "./calculator.ts";
import { DEFAULT_SETTINGS, INITIAL_MEAL_ID, START_TIME } from "./mock-data.ts";

export type View = "food" | "checkout" | "confirmed" | "orders";

export interface State {
  now: number;
  settings: HostelSettings;
  mealId: string;
  view: View;
  /** Whether the meal was on time when checkout opened, so a later slip can be called out. */
  wasOnTime: boolean;
  /** Key of the late or unknown estimate the student chose to accept. */
  accepted: string | null;
  orders: Order[];
}

export const initialState: State = {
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
  | { type: "reset" };

export function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "advance": return { ...state, now: (state.now + action.minutes) % DAY };
    case "setTime": return { ...state, now: action.now };
    case "settings": return { ...state, settings: { ...state.settings, ...action.patch } };
    case "select": return { ...state, mealId: action.mealId, wasOnTime: action.onTime, accepted: null };
    case "view": return { ...state, view: action.view };
    case "checkout": return { ...state, view: "checkout", wasOnTime: action.onTime, accepted: null };
    case "accept": return { ...state, accepted: action.key };
    case "ordered": return { ...state, view: "confirmed", accepted: null, orders: [action.order, ...state.orders] };
    case "reset": return initialState;
  }
}

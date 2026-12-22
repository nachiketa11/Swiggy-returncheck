import { DAY } from "./calculator.ts";

const pad = (n: number) => String(n).padStart(2, "0");
const wrap = (m: number) => ((m % DAY) + DAY) % DAY;

export function clockParts(minutes: number) {
  const m = wrap(minutes);
  const h = Math.floor(m / 60);
  return { digits: `${pad(h % 12 || 12)}:${pad(m % 60)}`, period: h < 12 ? "AM" : "PM" };
}

export function formatTime(minutes: number) {
  const { digits, period } = clockParts(minutes);
  return `${digits} ${period}${minutes >= DAY ? " (next day)" : ""}`;
}

export const toInputTime = (m: number) => `${pad(Math.floor(wrap(m) / 60))}:${pad(wrap(m) % 60)}`;

export function fromInputTime(value: string): number | null {
  const match = /^(\d{2}):(\d{2})/.exec(value);
  return match ? Number(match[1]) * 60 + Number(match[2]) : null;
}

export const minutesLabel = (n: number) => `${n} ${n === 1 ? "minute" : "minutes"}`;
export const rupees = (n: number | null) => (n === null ? "Price not given" : `₹${n}`);

/** Real time in India as minutes after midnight, wherever the browser is. */
export const istMinutes = (at = new Date()) => (at.getUTCHours() * 60 + at.getUTCMinutes() + 330) % DAY;
export const istClock = (iso: string) =>
  new Date(iso).toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: true }).toUpperCase();

"use client";
import { AnimatePresence, motion } from "framer-motion";
import { CircleCheck, CircleHelp, TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";
import type { HostelSettings, Meal, ReturnEstimate } from "@/types";
import { formatTime, minutesLabel } from "@/lib/utils";
import { DotTime } from "./DotTime";

export const STATUS = {
  "on-time": { label: "ON TIME", hex: "#1fc07e", chip: "bg-[#e3f4ec] text-good-ink", Icon: CircleCheck },
  "too-late": { label: "TOO LATE", hex: "#ff7448", chip: "bg-[#fdebe5] text-warn-ink", Icon: TriangleAlert },
  unknown: { label: "TIME UNKNOWN", hex: "#b5b5b5", chip: "bg-[#ececec] text-[#555]", Icon: CircleHelp },
} as const;

export function spareText(e: ReturnEstimate) {
  if (e.status === "unknown") return "Return time unavailable.";
  if (e.minutesToCutoff === 0) return "Right at last entry, 0 minutes to spare";
  return e.minutesToCutoff > 0 ? `${minutesLabel(e.minutesToCutoff)} to spare` : `${minutesLabel(-e.minutesToCutoff)} after cutoff`;
}

function Timeline({ meal, settings, estimate }: { meal: Meal; settings: HostelSettings; estimate: ReturnEstimate }) {
  if (estimate.status === "unknown") return null;
  const parts = [
    { name: "Delivery", minutes: meal.etaMinutes ?? 0, colour: "#ffffff" },
    { name: "Pickup + walk", minutes: settings.pickupWalkMinutes ?? 0, colour: "#929292" },
    { name: "Buffer", minutes: settings.bufferMinutes ?? 0, colour: "#4d4d4d" },
  ];
  const total = parts.reduce((sum, p) => sum + p.minutes, 0);
  const cutoffAt = Math.max(0, total + estimate.minutesToCutoff);
  const scale = Math.max(total, Math.min(cutoffAt, total * 1.6), 1) * 1.02;
  const marker = Math.min(cutoffAt / scale, 1) * 100;
  return (
    <div aria-hidden className="pt-7">
      <div className="relative h-3">
        <div className="absolute inset-0 flex gap-[3px] overflow-hidden rounded-[3px] bg-white/5">
          {parts.map((p) => p.minutes > 0 && (
            <motion.div key={p.name} initial={false} animate={{ width: `${(p.minutes / scale) * 100}%` }} transition={{ duration: 0.4 }} style={{ background: p.colour }} />
          ))}
        </div>
        <motion.div initial={false} animate={{ left: `${marker}%` }} transition={{ duration: 0.4 }} className="absolute -bottom-1.5 -top-5 w-0">
          <div className="absolute inset-y-0 -left-px w-0.5 bg-brand" />
          <span className={`label absolute -top-0.5 whitespace-nowrap text-brand ${marker > 50 ? "right-2" : "left-2"}`}>Last entry</span>
        </motion.div>
      </div>
    </div>
  );
}

/** The dark timing readout shared by the ReturnCheck panel and checkout. */
export function Timing({ meal, now, settings, estimate, children }: { meal: Meal; now: number; settings: HostelSettings; estimate: ReturnEstimate; children?: ReactNode }) {
  const { label, hex, Icon } = STATUS[estimate.status];
  const time = (m: number | null) => (m === null ? "Unavailable" : formatTime(m));
  const mins = (m: number | null) => (m === null ? "Not set" : `${m} min`);
  const rows: [string, string, string?][] = [
    ["Current time", formatTime(now)],
    ["Delivery ETA", meal.etaMinutes === null ? "Unavailable" : mins(meal.etaMinutes), "bg-white"],
    ["Estimated gate arrival", time(estimate.gateArrival)],
    ["Pickup + walk", mins(settings.pickupWalkMinutes), "bg-mute"],
    ["Delay buffer", mins(settings.bufferMinutes), "bg-[#4d4d4d]"],
    ["Hostel last entry", settings.cutoff === null ? "Not set" : formatTime(settings.cutoff), "bg-brand"],
  ];
  return (
    <div data-testid="timing" data-status={estimate.status}>
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm text-white/75">Estimated hostel return</span>
        <span className="label flex items-center gap-1.5 font-semibold" style={{ color: hex }}><Icon size={14} />{label}</span>
      </div>
      <div className="mt-4"><DotTime minutes={estimate.status === "unknown" ? null : estimate.estimatedReturn} colour={hex} /></div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.p key={spareText(estimate)} data-testid="spare" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.16 }} className="mt-4 font-mono text-sm font-medium" style={{ color: hex }}>
          {spareText(estimate)}
        </motion.p>
      </AnimatePresence>
      <Timeline meal={meal} settings={settings} estimate={estimate} />
      {children}
      <dl className="mt-4 divide-y divide-white/10 text-sm">
        {rows.map(([name, value, swatch]) => (
          <div key={name} className="flex items-center justify-between gap-4 py-2">
            <dt className="flex items-center gap-2 text-white/70"><span className={`h-3 w-1 rounded-full ${swatch ?? ""}`} />{name}</dt>
            <dd className="whitespace-nowrap text-right font-mono text-[13px] tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

"use client";
import { ChevronDown } from "lucide-react";
import type { HostelSettings } from "@/types";
import { GATES, HOSTELS } from "@/lib/mock-data";
import { formatTime, fromInputTime, toInputTime } from "@/lib/utils";

const field = "mt-1 h-11 w-full rounded-lg border border-line bg-white px-3 text-sm font-medium hover:border-ink/40";

function Minutes({ label, value, onChange }: { label: string; value: number | null; onChange: (v: number | null) => void }) {
  return (
    <label className="text-xs text-soft">{label}
      <span className="relative block">
        <input type="number" inputMode="numeric" min={0} max={180} value={value ?? ""} placeholder="Not set" className={`${field} pr-10 font-mono text-ink`}
          onChange={(e) => onChange(e.target.value === "" ? null : Math.min(180, Math.max(0, Math.round(Number(e.target.value)))))} />
        <span className="pointer-events-none absolute right-3 top-1 leading-11">min</span>
      </span>
    </label>
  );
}

export function HostelConfig({ settings, open, onToggle, onChange }: { settings: HostelSettings; open: boolean; onToggle: () => void; onChange: (p: Partial<HostelSettings>) => void }) {
  const { hostel, gate, cutoff, pickupWalkMinutes: walk, bufferMinutes: buffer } = settings;
  const extra = walk === null || buffer === null ? null : walk + buffer;
  return (
    <section id="hostel" aria-labelledby="hostel-title" className="scroll-mt-16 border-b border-line bg-white">
      <div className="mx-auto max-w-6xl px-4 py-4 md:py-5">
        <button type="button" onClick={onToggle} aria-expanded={open} className="flex w-full items-center justify-between gap-3 text-left md:hidden">
          <span>
            <span className="block text-sm font-bold">WHERE ARE YOU HEADING BACK?</span>
            <span className="mt-0.5 block text-sm text-soft">{hostel}, <span className="whitespace-nowrap">by {cutoff === null ? "not set" : formatTime(cutoff)}</span></span>
          </span>
          <ChevronDown size={20} className={`shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
        </button>
        <h2 id="hostel-title" className="hidden text-base font-bold md:block">WHERE ARE YOU HEADING BACK?</h2>
        <div className={`${open ? "grid" : "hidden"} mt-3 grid-cols-2 gap-3 md:grid md:grid-cols-[1.6fr_1.1fr_1fr_1fr_1fr]`}>
          <label className="col-span-2 text-xs text-soft md:col-span-1">Hostel
            <select className={`${field} text-ink`} value={hostel} onChange={(e) => onChange({ hostel: e.target.value })}>{HOSTELS.map((h) => <option key={h}>{h}</option>)}</select>
          </label>
          <label className="text-xs text-soft">Pickup gate
            <select className={`${field} text-ink`} value={gate} onChange={(e) => onChange({ gate: e.target.value })}>{GATES.map((g) => <option key={g}>{g}</option>)}</select>
          </label>
          <label className="text-xs text-soft">Last entry
            <input type="time" className={`${field} font-mono text-ink`} value={cutoff === null ? "" : toInputTime(cutoff)} onChange={(e) => onChange({ cutoff: fromInputTime(e.target.value) })} />
          </label>
          <Minutes label="Pickup + walk" value={walk} onChange={(v) => onChange({ pickupWalkMinutes: v })} />
          <Minutes label="Delay buffer" value={buffer} onChange={(v) => onChange({ bufferMinutes: v })} />
        </div>
        <p className={`${open ? "block" : "hidden"} mt-3 text-sm text-soft md:block`}>
          <strong className="mr-2 font-mono text-[13px] font-semibold text-ink">{extra === null ? "ADDITIONAL TIME NOT SET" : `${extra} ${extra === 1 ? "MINUTE" : "MINUTES"} ADDITIONAL TIME`}</strong>
          We include collection, walking and a small delay buffer in your estimated return time.
        </p>
      </div>
    </section>
  );
}

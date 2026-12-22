"use client";
import { RotateCcw } from "lucide-react";
import { formatTime, fromInputTime, toInputTime } from "@/lib/utils";

const button = "h-8 rounded-md border border-white/25 px-2.5 font-mono text-xs font-medium hover:bg-white/15 active:scale-95 transition";

/** Presenter controls. Stays above every screen and sheet so timing can change at any moment. */
export function DemoClock({ now, live, onAdvance, onSet, onReset }: { now: number; live: boolean; onAdvance: (m: number) => void; onSet: (m: number) => void; onReset: () => void }) {
  if (live) {
    return (
      <div className="sticky top-0 z-50 h-12 bg-night text-white">
        <div className="mx-auto flex h-full max-w-6xl items-center gap-3 px-4">
          <span data-testid="clock" className="font-mono text-base font-semibold tabular-nums text-brand">{formatTime(now)}</span>
          <span className="text-xs text-white/70">Real time in India</span>
          <button type="button" className={`${button} ml-auto flex items-center gap-1.5`} onClick={onReset} aria-label="Reset scenario"><RotateCcw size={13} />Back to demo</button>
        </div>
      </div>
    );
  }
  return (
    <div className="sticky top-0 z-50 h-12 bg-night text-white">
      <div className="mx-auto flex h-full max-w-6xl items-center gap-2 px-4">
        <span className="hidden text-xs text-white/70 sm:inline">Demo clock</span>
        <label className="relative mr-auto flex h-8 items-center rounded-md px-1 hover:bg-white/10">
          <span data-testid="clock" className="font-mono text-base font-semibold tabular-nums text-brand">{formatTime(now)}</span>
          <input type="time" aria-label="Set demo time" value={toInputTime(now)} className="absolute inset-0 w-full opacity-0"
            onClick={(e) => { try { e.currentTarget.showPicker(); } catch { /* typing still works */ } }}
            onChange={(e) => { const t = fromInputTime(e.target.value); if (t !== null) onSet(t); }} />
        </label>
        <button type="button" className={button} onClick={() => onAdvance(1)} aria-label="Advance 1 minute">+1 min</button>
        <button type="button" className={button} onClick={() => onAdvance(4)} aria-label="Advance 4 minutes">+4 min</button>
        <button type="button" className={`${button} flex items-center gap-1.5`} onClick={onReset} aria-label="Reset scenario">
          <RotateCcw size={13} /><span className="hidden sm:inline">Reset</span>
        </button>
      </div>
    </div>
  );
}

"use client";
import type { HostelSettings, Meal, ReturnEstimate } from "@/types";
import { estimateReturn } from "@/lib/calculator";
import { formatTime, minutesLabel, rupees } from "@/lib/utils";
import { MealPhoto } from "./MealPhoto";
import { spareText } from "./Timing";
import { Button, Sheet, VegMark } from "./ui";

const priceNote = (a: number | null, b: number | null) => (a === null || b === null ? "" : `, ${priceDiff(a - b)}`);
const priceDiff = (diff: number) => (diff === 0 ? "Same price" : `${rupees(Math.abs(diff))} ${diff > 0 ? "more" : "less"}`);

export function FasterAlternatives({ selected, estimate, options, now, settings, onPick, onClose }: { selected: Meal; estimate: ReturnEstimate; options: Meal[]; now: number; settings: HostelSettings; onPick: (m: Meal) => void; onClose: () => void }) {
  const has = options.length > 0;
  return (
    <Sheet title="Faster meals" onClose={onClose}>
      <div className="p-5 sm:p-6">
        <h2 className="pr-10 text-xl font-bold leading-tight sm:text-2xl">{has ? "YOUR DINNER CAN STILL MAKE IT." : "NO SUITABLE MEAL RIGHT NOW."}</h2>
        <p className="mt-1 text-soft">{has ? "Here are faster meals that could get you back on time." : `No faster ${selected.veg ? "vegetarian " : ""}meal in this list gets you back before last entry at the current time.`}</p>
        <p className="mt-4 flex flex-wrap justify-between gap-x-4 rounded-xl bg-paper px-4 py-3 text-sm">
          <span>Your pick: <strong>{selected.name}</strong>, {rupees(selected.price)}</span>
          <span className="font-mono text-[13px] font-medium text-warn-ink">{estimate.status === "unknown" ? "Return time unavailable" : `Back ${formatTime(estimate.estimatedReturn)}`}</span>
        </p>
        <ul className="divide-y divide-line">
          {options.map((meal, i) => {
            const e = estimateReturn(now, meal.etaMinutes, settings);
            if (e.status === "unknown") return null;
            return (
              <li key={meal.id} data-option={meal.id} className="group grid grid-cols-[84px_1fr] gap-x-4 gap-y-3 py-4 sm:grid-cols-[104px_1fr_auto] sm:items-center">
                <MealPhoto meal={meal} className="aspect-square rounded-xl" />
                <div>
                  {i === 0 && <p className="text-xs font-semibold text-warn-ink">Closest match</p>}
                  <h3 className="flex items-center gap-2 font-semibold"><VegMark veg={meal.veg} />{meal.name}</h3>
                  {meal.restaurant && <p className="text-sm text-soft">{meal.restaurant}</p>}
                  <p className="text-sm text-soft">{rupees(meal.price)}{priceNote(meal.price, selected.price)}</p>
                  <p className="mt-1.5 font-mono text-[13px] leading-relaxed">{minutesLabel(meal.etaMinutes ?? 0)} delivery<br />Gate {formatTime(e.gateArrival)}<br /><span className="font-semibold text-good-ink">Back {formatTime(e.estimatedReturn)}, {spareText(e)}</span></p>
                </div>
                <Button className="col-span-2 sm:col-span-1" tone={i === 0 ? "primary" : "light"} onClick={() => onPick(meal)} aria-label={`Switch to ${meal.name}`}>Switch to this</Button>
              </li>
            );
          })}
        </ul>
        <Button tone="light" className="mt-2 w-full" onClick={onClose}>{has ? `Keep ${selected.name}` : "Back"}</Button>
      </div>
    </Sheet>
  );
}

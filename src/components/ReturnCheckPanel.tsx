"use client";
import { ArrowRight, Zap } from "lucide-react";
import type { HostelSettings, Meal, ReturnEstimate } from "@/types";
import { rupees } from "@/lib/utils";
import { Timing } from "./Timing";
import { Button } from "./ui";

const MESSAGE = {
  "on-time": "YOU'RE ON TIME.",
  "too-late": "THIS MEAL MIGHT MAKE YOU MISS LAST ENTRY.",
  unknown: "WE CAN'T ESTIMATE THIS ONE.",
};

export function ReturnCheckPanel({ meal, now, settings, estimate, onFaster, onCheckout }: { meal: Meal; now: number; settings: HostelSettings; estimate: ReturnEstimate; onFaster: () => void; onCheckout: () => void }) {
  const onTime = estimate.status === "on-time";
  return (
    <section aria-label="ReturnCheck" className="dots p-5 text-white sm:p-6">
      <p className="pr-10 text-sm text-white/70">Selected meal</p>
      <h2 className="flex items-baseline justify-between gap-3 pr-10 text-xl font-bold lg:pr-0">{meal.name}<span className="font-mono text-base font-medium">{meal.price === null ? "" : rupees(meal.price)}</span></h2>
      {meal.category === "restaurant" && <p className="mt-1 text-sm text-white/70">Restaurant timing. Pick a dish card for a price.</p>}
      <div className="my-4 h-px bg-white/15" />
      <Timing meal={meal} now={now} settings={settings} estimate={estimate}>
        <p className="mt-5 text-[17px] font-bold leading-snug" aria-live="polite">{MESSAGE[estimate.status]}</p>
        {estimate.status === "unknown" && <p className="mt-1 text-sm text-white/75">A delivery time or part of your route is missing, so we won't guess when you'd be back.</p>}
        <div className="mt-4 grid gap-2.5">
          {onTime
            ? <Button onClick={onCheckout}>REVIEW AND CHECK OUT <ArrowRight size={17} /></Button>
            : <><Button onClick={onFaster}><Zap size={17} />FIND A FASTER MEAL</Button><Button tone="dark" onClick={onCheckout}>Review this meal anyway</Button></>}
        </div>
      </Timing>
    </section>
  );
}

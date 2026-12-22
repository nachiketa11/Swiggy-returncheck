"use client";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, LoaderCircle, TriangleAlert, Zap } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { HostelSettings, Meal, Order, ReturnEstimate } from "@/types";
import { estimateReturn } from "@/lib/calculator";
import { DELIVERY_FEE } from "@/lib/mock-data";
import { formatTime, minutesLabel, rupees } from "@/lib/utils";
import { MealPhoto } from "./MealPhoto";
import { Timing } from "./Timing";
import { Button, VegMark } from "./ui";

interface Props {
  meal: Meal; now: number; settings: HostelSettings; estimate: ReturnEstimate;
  live: boolean; wasOnTime: boolean; accepted: boolean;
  onAccept: () => void; onFaster: () => void; onBack: () => void; onOrdered: (o: Order) => void;
}

export function Checkout({ meal, now, settings, estimate, live, wasOnTime, accepted, onAccept, onFaster, onBack, onOrdered }: Props) {
  const [placing, setPlacing] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  // The sample delivery fee is never added to a real Swiggy price.
  const total = live ? meal.price : (meal.price ?? 0) + DELIVERY_FEE;
  const warn = estimate.status !== "on-time";
  const changed = estimate.status === "too-late" && wasOnTime;

  function place() {
    // Final recalculation from live inputs at the moment of ordering.
    const final = estimateReturn(now, meal.etaMinutes, settings);
    if (final.status !== "on-time" && !accepted) return;
    setPlacing(true);
    const id = `RC-${Math.floor(100000 + Math.random() * 900000)}`;
    timer.current = setTimeout(() => onOrdered({ id, meal, total, live, settings, estimate: final }), 1600);
  }

  const late = estimate.status === "too-late" ? -estimate.minutesToCutoff : 0;
  const rows: [string, string][] = [
    ["Pickup gate", settings.gate], ["Hostel", settings.hostel],
    ["Last entry", settings.cutoff === null ? "Not set" : formatTime(settings.cutoff)],
  ];
  return (
    <div className="mx-auto max-w-5xl px-4 py-5 md:py-8">
      <button type="button" onClick={onBack} disabled={placing} className="mb-2 flex min-h-11 items-center gap-2 text-sm font-medium text-soft hover:text-ink"><ArrowLeft size={17} />Back to food</button>
      <h1 className="text-2xl font-bold tracking-tight md:text-3xl">Review your order</h1>
      <div className="mt-5 grid items-start gap-5 lg:grid-cols-[1fr_26rem]">
        <div className="overflow-hidden rounded-3xl bg-ink lg:order-2">
          <AnimatePresence initial={false}>
            {warn && (
              <motion.div key="warning" role="alert" data-testid="warning" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3 }} className="overflow-hidden bg-brand text-night">
                <div className="p-5 sm:p-6">
                  <p className="flex items-center gap-2 text-xl font-bold"><TriangleAlert size={21} />{changed ? "TIME HAS CHANGED." : estimate.status === "unknown" ? "RETURN TIME UNAVAILABLE." : "THIS MEAL MIGHT MAKE YOU MISS LAST ENTRY."}</p>
                  {estimate.status === "unknown"
                    ? <p className="mt-2 leading-snug">A delivery time or part of your route is missing, so we can't say when you'd be back.</p>
                    : <p className="mt-2 leading-snug">Your estimated return is {changed ? "now " : ""}<strong className="font-mono">{formatTime(estimate.estimatedReturn)}</strong>.<br />That's {minutesLabel(late)} after your hostel's last entry.</p>}
                  {accepted
                    ? <p className="mt-3 text-sm font-semibold">You chose to continue. You can still switch meals.</p>
                    : <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                        <button type="button" onClick={onFaster} className="flex min-h-12 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-night px-2 text-[13px] font-semibold text-white transition hover:bg-[#2a2a2a] active:scale-[0.98]"><Zap size={16} />CHECK FASTER MEALS</button>
                        <button type="button" onClick={onAccept} className="min-h-12 rounded-xl border border-night px-2 text-[13px] font-semibold transition hover:bg-night/10 active:scale-[0.98]">CONTINUE ANYWAY</button>
                      </div>}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          <div className="dots p-5 text-white sm:p-6">
            {!warn && <p className="mb-4 text-xl font-bold">YOU'RE ON TIME.</p>}
            <Timing meal={meal} now={now} settings={settings} estimate={estimate} />
          </div>
        </div>

        <div className="rounded-3xl bg-white p-5 shadow-[0_1px_3px_rgb(0_0_0/0.08)] sm:p-6">
          <div className="flex gap-4">
            <MealPhoto meal={meal} className="size-20 shrink-0 rounded-xl" />
            <div className="min-w-0 flex-1">
              <h2 className="flex items-center gap-2 text-lg font-semibold"><VegMark veg={meal.veg} />{meal.name}</h2>
              <p className="text-sm text-soft">{meal.restaurant}</p>
              <button type="button" onClick={onBack} disabled={placing} className="min-h-10 text-sm font-semibold text-warn-ink">Change meal</button>
            </div>
          </div>
          <dl className="mt-4 divide-y divide-line border-y border-line text-sm">
            {rows.map(([k, v]) => <div key={k} className="flex justify-between gap-4 py-2.5"><dt className="text-soft">{k}</dt><dd className="text-right font-medium">{v}</dd></div>)}
          </dl>
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between"><dt className="text-soft">Item price</dt><dd className="font-mono">{rupees(meal.price)}</dd></div>
            <div className="flex justify-between">{live ? <><dt className="text-soft">Delivery fee and taxes</dt><dd>Set by Swiggy at checkout</dd></> : <><dt className="text-soft">Delivery fee (sample)</dt><dd className="font-mono">{rupees(DELIVERY_FEE)}</dd></>}</div>
            <div className="flex justify-between border-t border-line pt-3 text-base font-bold"><dt>{live ? "Item total" : "Total payable"}</dt><dd className="font-mono" data-testid="total">{rupees(total)}</dd></div>
          </dl>
          <Button className="mt-5 w-full" onClick={place} disabled={placing || (warn && !accepted)}>
            {placing ? <><LoaderCircle size={18} className="animate-spin" />Placing demo order</> : "PLACE DEMO ORDER"}
          </Button>
          <p className="mt-3 text-center text-xs text-soft">{warn && !accepted ? "Choose a faster meal or continue anyway to place this order." : live ? "Live Swiggy details, simulated order. Nothing is ordered or paid for." : "Demo only. No real payment or Swiggy order will be placed."}</p>
        </div>
      </div>
    </div>
  );
}

"use client";
import { motion } from "framer-motion";
import { Ban, Check, Clock, Star } from "lucide-react";
import type { Meal, ReturnEstimate } from "@/types";
import { formatTime, rupees } from "@/lib/utils";
import { MealPhoto } from "./MealPhoto";
import { STATUS } from "./Timing";
import { VegMark } from "./ui";

export function FoodCard({ meal, estimate, selected, onSelect }: { meal: Meal; estimate: ReturnEstimate; selected: boolean; onSelect: () => void }) {
  const { chip, Icon } = meal.unavailable ? { chip: STATUS.unknown.chip, Icon: Ban } : STATUS[estimate.status];
  return (
    <motion.article layout="position" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.22 }} data-meal={meal.id}
      className={`group flex flex-col overflow-hidden rounded-2xl bg-white shadow-[0_1px_3px_rgb(0_0_0/0.08)] ring-2 transition-shadow hover:shadow-[0_10px_28px_rgb(0_0_0/0.12)] ${selected ? "ring-brand" : "ring-transparent"}`}>
      <MealPhoto meal={meal} className={`aspect-[16/10] ${meal.unavailable ? "opacity-50 grayscale" : ""}`} />
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="flex items-center gap-2 text-[17px] font-semibold leading-tight"><VegMark veg={meal.veg} />{meal.name}</h3>
          <span className="shrink-0 text-right font-mono text-[15px] font-semibold">{meal.price === null && meal.category === "restaurant" ? <span className="text-xs font-medium text-soft">{meal.priceNote ?? "Restaurant"}</span> : rupees(meal.price)}</span>
        </div>
        <p className="mt-1.5 text-sm text-soft">{meal.restaurant}{meal.restaurant && meal.cuisine && <br />}{meal.cuisine}</p>
        <p className="mt-2.5 flex items-center gap-4 text-sm font-medium">
          {meal.rating !== null && <span className="flex items-center gap-1"><Star size={14} className="fill-good text-good" />{meal.rating.toFixed(1)}</span>}
          <span className="flex items-center gap-1"><Clock size={14} />{meal.etaMinutes === null ? "ETA unavailable" : `${meal.etaMinutes} min`}</span>
          {typeof meal.distanceKm === "number" && <span className="text-soft">{meal.distanceKm.toFixed(1)} km</span>}
        </p>
        <div className="mt-auto flex items-center justify-between gap-2 pt-4">
          <span className={`flex items-center gap-1.5 rounded-md px-2 py-1.5 text-[13px] font-medium ${chip}`}>
            <Icon size={14} className="shrink-0" />
            {meal.unavailable ?? (estimate.status === "unknown" ? "Return unknown" : `Back ${formatTime(estimate.estimatedReturn)}`)}
          </span>
          <button type="button" onClick={onSelect} disabled={!!meal.unavailable} aria-pressed={selected} aria-label={`Select ${meal.name}`}
            className={`flex min-h-11 items-center gap-1 rounded-xl border px-4 text-sm font-semibold transition active:scale-95 disabled:pointer-events-none disabled:opacity-40 ${selected ? "border-brand bg-brand text-night" : "border-ink/20 text-warn-ink hover:border-brand hover:bg-[#fff4ea]"}`}>
            {selected && <Check size={15} />}{selected ? "Selected" : "Select"}
          </button>
        </div>
      </div>
    </motion.article>
  );
}

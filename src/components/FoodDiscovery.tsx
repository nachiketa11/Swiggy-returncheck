"use client";
import { AnimatePresence } from "framer-motion";
import { Search } from "lucide-react";
import { useState, type ReactNode } from "react";
import type { HostelSettings, Meal } from "@/types";
import { estimateReturn } from "@/lib/calculator";
import { FoodCard } from "./FoodCard";
import { Button } from "./ui";

const FILTERS: Record<string, (m: Meal) => boolean> = {
  All: () => true,
  Veg: (m) => m.veg === true,
  "Non-Veg": (m) => m.veg === false,
  "Under 30 minutes": (m) => m.etaMinutes !== null && m.etaMinutes < 30,
};

export function FoodDiscovery({ meals, now, settings, selectedId, onSelect, live, modeBar }: { meals: Meal[]; now: number; settings: HostelSettings; selectedId: string | null; onSelect: (m: Meal) => void; live: boolean; modeBar: ReactNode }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");
  const term = live ? "" : query.trim().toLowerCase();
  const shown = meals.filter((m) => FILTERS[filter](m) && `${m.name} ${m.restaurant} ${m.cuisine}`.toLowerCase().includes(term));
  return (
    <section aria-labelledby="food-title">
      <h1 id="food-title" className="text-2xl font-bold tracking-tight md:text-3xl">WHAT ARE YOU CRAVING TONIGHT?</h1>
      <p className="mt-1 text-soft">Good food, with enough time to get back.</p>
      {modeBar}
      {!live && <div className="relative mt-4">
        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-soft" />
        <input type="search" aria-label="Search food" placeholder="Search for a dish, cuisine or restaurant" value={query} onChange={(e) => setQuery(e.target.value)}
          className="h-12 w-full rounded-xl border border-line bg-white pl-11 pr-4 text-base placeholder:text-soft" />
      </div>}
      {(!live || meals.length > 0) && <div role="group" aria-label="Filters" className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
        {Object.keys(FILTERS).map((name) => (
          <button key={name} type="button" aria-pressed={filter === name} onClick={() => setFilter(name)}
            className={`min-h-10 shrink-0 rounded-full border px-4 text-sm font-medium transition ${filter === name ? "border-ink bg-ink text-white" : "border-line bg-white hover:border-ink/50"}`}>{name}</button>
        ))}
      </div>}
      <div className="mt-4 grid gap-5 sm:grid-cols-2">
        <AnimatePresence mode="popLayout" initial={false}>
          {shown.map((meal) => (
            <FoodCard key={meal.id} meal={meal} estimate={estimateReturn(now, meal.etaMinutes, settings)} selected={meal.id === selectedId} onSelect={() => onSelect(meal)} />
          ))}
        </AnimatePresence>
      </div>
      {shown.length === 0 && (!live || meals.length > 0) && (
        <div className="rounded-2xl border border-dashed border-ink/20 px-6 py-12 text-center">
          <p className="font-semibold">{live ? "No live results match this filter." : "Nothing matches that search."}</p>
          <p className="mb-4 mt-1 text-sm text-soft">Try another dish, or clear the filters to see every meal.</p>
          <Button tone="light" onClick={() => { setQuery(""); setFilter("All"); }}>Show all meals</Button>
        </div>
      )}
      <p className="mt-8 text-xs leading-relaxed text-soft">{live ? "Restaurants, prices and delivery times come from Swiggy and can change at any moment." : "Sample menu with invented restaurants, ratings and delivery times."} Delivery estimates are not guaranteed. ReturnCheck is a student concept by Team Midnight Cravings and is not affiliated with Swiggy.</p>
    </section>
  );
}

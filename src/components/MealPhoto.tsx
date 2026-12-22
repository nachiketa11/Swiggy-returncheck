"use client";
import { UtensilsCrossed } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Meal } from "@/types";

/** A designed placeholder sits underneath, so a slow or broken photo never leaves a hole. */
export function MealPhoto({ meal, className = "" }: { meal: Meal; className?: string }) {
  const [failed, setFailed] = useState(false);
  const ref = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const img = ref.current;
    if (img?.complete && img.naturalWidth === 0) setFailed(true);
  }, []);
  return (
    <div className={`relative overflow-hidden bg-[#f3e3d3] ${className}`}>
      <UtensilsCrossed aria-hidden className="absolute inset-0 m-auto size-1/4 max-w-12 text-[#c98a52]" strokeWidth={1.25} />
      {!failed && meal.photo && (
        // eslint-disable-next-line @next/next/no-img-element
        <img ref={ref} key={meal.photo} src={meal.photo} alt={meal.name} onError={() => setFailed(true)} className="absolute inset-0 size-full object-cover transition-transform duration-500 group-hover:scale-105" />
      )}
    </div>
  );
}

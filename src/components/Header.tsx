"use client";
import { MapPin, UserRound } from "lucide-react";
import { useState } from "react";
import type { HostelSettings } from "@/types";
import { formatTime } from "@/lib/utils";

export type NavKey = "food" | "returncheck" | "orders";
const NAV: { key: NavKey; label: string }[] = [
  { key: "food", label: "Food" }, { key: "returncheck", label: "ReturnCheck" }, { key: "orders", label: "My Orders" },
];

export function Header({ active, orderCount, settings, onNavigate, onEdit }: { active: NavKey; orderCount: number; settings: HostelSettings; onNavigate: (k: NavKey) => void; onEdit: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <header className="relative z-30 border-b border-line bg-white">
      <div className="mx-auto grid max-w-6xl grid-cols-[1fr_auto] items-center gap-x-4 px-4 md:h-16 md:grid-cols-[1fr_auto_1fr]">
        <button type="button" onClick={() => onNavigate("food")} className="flex min-h-14 items-center gap-2.5 justify-self-start" aria-label="ReturnCheck home">
          <svg viewBox="0 0 32 32" className="size-8" aria-hidden><rect width="32" height="32" rx="9" fill="#FC8019" /><circle cx="16" cy="16" r="9.5" fill="none" stroke="#090909" strokeWidth="2.6"/><path d="M16 10.5V16h4.5" fill="none" stroke="#090909" strokeWidth="2.6"/></svg>
          <span className="text-left leading-none">
            <span className="block text-[15px] font-bold tracking-tight">RETURNCHECK</span>
            <span className="label mt-1 block !text-[10px] text-soft">CONCEPT PROTOTYPE</span>
          </span>
        </button>
        <nav aria-label="Main" className="order-last col-span-2 -mx-4 flex border-t border-line px-2 md:order-none md:col-span-1 md:mx-0 md:h-full md:border-0">
          {NAV.map(({ key, label }) => (
            <button key={key} type="button" onClick={() => onNavigate(key)} aria-current={active === key ? "page" : undefined}
              className={`relative min-h-11 flex-1 whitespace-nowrap px-4 text-sm font-medium transition-colors ${active === key ? "text-ink after:absolute after:inset-x-4 after:bottom-0 after:h-[3px] after:rounded-t after:bg-brand" : "text-soft hover:text-ink"}`}>
              {label}{key === "orders" && orderCount > 0 && <span className="ml-1.5 font-mono text-xs text-warn-ink">{orderCount}</span>}
            </button>
          ))}
        </nav>
        <div className="flex items-center gap-2 justify-self-end">
          <span className="flex items-center gap-1 text-sm font-medium"><MapPin size={15} className="text-brand" />SRMIST KTR</span>
          <button type="button" aria-label="Profile" aria-expanded={open} onClick={() => setOpen(!open)} className="grid size-11 place-items-center rounded-full hover:bg-ink/5"><UserRound size={20} /></button>
        </div>
      </div>
      {open && (
        <div className="absolute right-4 top-14 w-72 rounded-2xl border border-line bg-white p-4 shadow-xl lg:right-[max(1rem,calc((100vw-72rem)/2+1rem))]">
          <p className="font-semibold">Demo student</p>
          <p className="mt-1 text-sm text-soft">{settings.hostel}, collecting at {settings.gate}. Last entry {settings.cutoff === null ? "not set" : formatTime(settings.cutoff)}.</p>
          <button type="button" className="mt-3 min-h-11 text-sm font-semibold text-warn-ink" onClick={() => { setOpen(false); onEdit(); }}>Edit hostel details</button>
        </div>
      )}
    </header>
  );
}
